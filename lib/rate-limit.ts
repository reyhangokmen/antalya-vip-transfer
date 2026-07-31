import "server-only";

import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

/**
 * HIZ SINIRLAMA — İKİ MOTORLU.
 *
 *   1. UPSTASH REDIS (tercih edilen). UPSTASH_REDIS_REST_URL ve
 *      UPSTASH_REDIS_REST_TOKEN tanımlıysa sayaçlar Redis'te tutulur ve
 *      TÜM sunucu kopyaları aynı sayacı paylaşır.
 *   2. BELLEK İÇİ (yedek). Değişkenler yoksa süreç belleğinde sabit pencere
 *      sayacı kullanılır.
 *
 * ⚠️ YEDEK MOTORUN SINIRI: sayaçlar süreç belleğindedir. Tek instance'lı bir
 * kurulumda (klasik VPS, tek container) kaba kuvvet ve mail spam'ini durdurur.
 * YATAY ÖLÇEKLEMEDE (Vercel serverless, birden çok pod) her instance kendi
 * sayacını tutar ve efektif limit instance sayısıyla ÇARPILIR — yani gerçek
 * koruma zayıflar. TODO: production'da Upstash değişkenlerini doldurun.
 *
 * Motor seçimi ilk çağrıda yapılır ve loglanır; hangi modda çalıştığı
 * sunucu açılışında görünür olsun diye.
 *
 * ⚠️ x-forwarded-for GÜVENİ: bu başlık istemci tarafından taklit edilebilir.
 * Uygulama bir reverse proxy arkasındaysa proxy'nin başlığı YENİDEN YAZDIĞINDAN
 * emin olun; aksi hâlde saldırgan her istekte farklı bir IP uydurarak sınırı
 * tamamen atlar. Vercel/Cloudflare bunu kendiliğinden yapar.
 */

export type RateLimitOptions = {
  /** Sayaçları ayıran anahtar (örn. "login:staff:1.2.3.4"). */
  key: string;
  /** Pencere başına izin verilen istek sayısı. */
  limit: number;
  /** Pencere uzunluğu (saniye). */
  windowSeconds: number;
};

export type RateLimitResult = {
  success: boolean;
  /** Pencerede kalan hak. */
  remaining: number;
  /** Tekrar denemek için beklenmesi gereken süre (saniye). */
  retryAfterSeconds: number;
};

/** Limit aşıldığında kullanıcıya gösterilen tek mesaj. */
export const RATE_LIMITED_MESSAGE =
  "Çok fazla deneme yaptınız, lütfen birkaç dakika sonra tekrar deneyin.";

// ---------------------------------------------------------------------------
// Upstash motoru
// ---------------------------------------------------------------------------

/**
 * Upstash istemcisi — LAZY.
 *
 * Modül yüklenirken kurulmaz: değişkenler tanımlı değilse uygulamanın geri
 * kalanı çalışmaya devam etmeli (yerel geliştirme, CI, build).
 */
let redis: Redis | null | undefined;

function getRedis(): Redis | null {
  if (redis !== undefined) return redis;

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    console.warn(
      "[rate-limit] UPSTASH_REDIS_REST_URL/TOKEN tanımlı değil — bellek içi yedek motor kullanılıyor. Birden fazla sunucu kopyası varsa sınır etkisizdir.",
    );
    redis = null;
    return null;
  }

  redis = new Redis({ url, token });
  return redis;
}

/**
 * Her (limit, pencere) çifti için ayrı bir `Ratelimit` örneği gerekir.
 * Örnekler önbelleğe alınır; her istekte yeniden kurmak gereksiz.
 */
const limiters = new Map<string, Ratelimit>();

function getLimiter(limit: number, windowSeconds: number): Ratelimit | null {
  const client = getRedis();
  if (!client) return null;

  const cacheKey = `${limit}:${windowSeconds}`;
  const existing = limiters.get(cacheKey);
  if (existing) return existing;

  const limiter = new Ratelimit({
    redis: client,
    /*
     * Kayan pencere (sliding window): sabit pencerenin sınırındaki ani
     * yığılmayı engeller. Sabit pencerede saldırgan pencerenin son
     * saniyesinde ve yeni pencerenin ilk saniyesinde limitin iki katını
     * gönderebilir.
     */
    limiter: Ratelimit.slidingWindow(limit, `${windowSeconds} s`),
    prefix: "kalypso",
  });

  limiters.set(cacheKey, limiter);
  return limiter;
}

// ---------------------------------------------------------------------------
// Bellek içi yedek motor (sabit pencere)
// ---------------------------------------------------------------------------

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

/** Bellek sızıntısını önlemek için süresi dolmuş kayıtları temizler. */
function pruneExpired(now: number): void {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

function checkInMemory({
  key,
  limit,
  windowSeconds,
}: RateLimitOptions): RateLimitResult {
  const now = Date.now();

  if (buckets.size > 500) pruneExpired(now);

  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowSeconds * 1000 });
    return { success: true, remaining: limit - 1, retryAfterSeconds: 0 };
  }

  existing.count += 1;

  if (existing.count > limit) {
    return {
      success: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  return { success: true, remaining: limit - existing.count, retryAfterSeconds: 0 };
}

// ---------------------------------------------------------------------------
// Ortak giriş noktası
// ---------------------------------------------------------------------------

/**
 * Bir anahtar için hız sınırını kontrol eder ve sayacı artırır.
 *
 * REDIS HATASINDA İSTEK ENGELLENMEZ: Upstash'e ulaşılamıyorsa bellek içi
 * motora düşülür. Aksi hâlde geçici bir Redis kesintisi girişleri tamamen
 * kapatır, yani bir kullanılabilirlik sorununu güvenlik sorunundan daha büyük
 * bir hasara çevirirdi.
 */
export async function checkRateLimit(
  options: RateLimitOptions,
): Promise<RateLimitResult> {
  const limiter = getLimiter(options.limit, options.windowSeconds);

  if (!limiter) return checkInMemory(options);

  try {
    const result = await limiter.limit(options.key);

    return {
      success: result.success,
      remaining: result.remaining,
      retryAfterSeconds: result.success
        ? 0
        : Math.max(1, Math.ceil((result.reset - Date.now()) / 1000)),
    };
  } catch (error) {
    console.error("[rate-limit] Upstash erişilemedi, belleğe düşülüyor:", error);
    return checkInMemory(options);
  }
}

/**
 * İsteği yapan istemcinin IP adresini elde etmeye çalışır.
 *
 * Bulunamazsa "unknown" döner — bu durumda tüm bilinmeyen istemciler aynı
 * kovayı paylaşır, yani limit daha SIKI uygulanır (güvenli taraf).
 */
export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    // "client, proxy1, proxy2" → ilk değer gerçek istemcidir.
    return forwardedFor.split(",")[0]!.trim();
  }

  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

/**
 * Server action'lar için IP okuma.
 *
 * Action'lar `Request` nesnesi almaz; başlıklara `next/headers` üzerinden
 * erişilir. Bu yüzden ayrı bir yardımcı gerekiyor.
 */
export async function getClientIpFromHeaders(): Promise<string> {
  const { headers } = await import("next/headers");
  const headerList = await headers();

  const forwardedFor = headerList.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0]!.trim();

  return headerList.get("x-real-ip")?.trim() || "unknown";
}
