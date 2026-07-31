/**
 * BÖLGE LİSTESİ VE REZERVASYON PARAMETRELERİ — ORTAK KATMAN.
 *
 * Hem ana sayfadaki hızlı rezervasyon widget'ı hem de /booking sayfasındaki
 * asıl form bu dosyayı kullanır. Böylece "hangi bölgeler seçilebilir",
 * "para birimi ne olabilir", "query parametreleri nasıl okunur" soruları tek
 * yerde cevaplanır ve iki taraf birbirinden kaymaz.
 *
 * Bölgelerin kaynağı data/prices.ts'tir; buraya bir bölge elle EKLENMEZ.
 * Tek istisna havalimanının kendisidir: fiyat listesinde bir satır değildir
 * ama transferlerin neredeyse tamamının bir ucudur — ve adı, yer adı olmadığı
 * için ÇEVRİLİR ("Antalya Havalimanı" / "Antalya Airport" / "Flughafen
 * Antalya"). Bu yüzden adı bu dosyada sabit değildir, çağıranın verdiği
 * sözlük metniyle gelir.
 */

import { TRANSFER_PRICES } from "@/data/prices";
import { pathFor, type Locale } from "@/lib/i18n/config";

export type Region = {
  /** URL'de taşınan sade kimlik. */
  slug: string;
  /** Arayüzde görünen ad. */
  name: string;
};

/** Havalimanının slug'ı — adı çevrildiği için burada yalnızca kimliği durur. */
export const AIRPORT_SLUG = "antalya-havalimani";

/** Geçerli tüm bölge kimlikleri (havalimanı dahil). */
export const REGION_SLUGS: readonly string[] = [
  AIRPORT_SLUG,
  ...TRANSFER_PRICES.map((price) => price.slug),
];

/**
 * Dropdown'larda kullanılan tam liste.
 *
 * Havalimanı listenin BAŞINA sabitlenmiştir (en sık seçilen değer),
 * kalan bölgeler alfabetiktir — fiyat listesindeki mesafe sırası burada
 * işe yaramaz, kullanıcı kendi bölgesini harfle arar. Sıralama ziyaretçinin
 * diline göre yapılır (Türkçede Ç/Ğ/İ/Ö/Ş/Ü doğru yere düşsün diye).
 */
export function buildRegionOptions(
  locale: Locale,
  airportName: string,
): Region[] {
  const collator = new Intl.Collator(locale);

  return [
    { slug: AIRPORT_SLUG, name: airportName },
    ...TRANSFER_PRICES.map<Region>((price) => ({
      slug: price.slug,
      name: price.region,
    })).sort((a, b) => collator.compare(a.name, b.name)),
  ];
}

/** Slug'a karşılık gelen görünen ad; tanınmayan slug için `undefined`. */
export function regionName(
  slug: string | undefined,
  airportName: string,
): string | undefined {
  if (!slug) return undefined;
  if (slug === AIRPORT_SLUG) return airportName;
  return TRANSFER_PRICES.find((price) => price.slug === slug)?.region;
}

/**
 * OTEL BÖLGESİNİ REZERVE EDİLEBİLİR BİR BÖLGEYE ÇEVİRİR.
 *
 * NEDEN GEREKLİ: sitede İKİ AYRI bölge sözlüğü var ve bunlar aynı değil.
 *   - data/locations.ts → /hotels sayfasının sol sütunu (47 kayıt).
 *     `Hotel.region` bu sözlükten gelir.
 *   - data/prices.ts    → rezervasyon formunda SEÇİLEBİLİR bölgeler (45 kayıt).
 *
 * Otelin bölgesi doğrudan forma verilirse, iki sözlüğün ayrıştığı her yerde
 * seçicide karşılığı olmayan bir değer oluşur: alan BOŞ görünür ama bileşenin
 * durumu doluymuş gibi davranır — yani kullanıcı seçmediği bir varış noktasıyla
 * ilerler. Bu fonksiyon araya girip yalnızca GERÇEKTEN seçilebilir bir kimlik
 * döndürür, aksi halde `undefined`.
 *
 * Çeviri üç aşamalıdır:
 *   1. Zaten geçerliyse olduğu gibi kullan.
 *   2. Adı farklı yazılmış eşler için takma ad tablosu.
 *   3. "yer-ilçe" biçimindeki kayıtlarda ilçe ekini at (`kiris-kemer` → `kiris`).
 *
 * Her aşamanın sonucu REGION_SLUGS'a karşı DOĞRULANIR; uydurma bir kimlik
 * üretmesi mümkün değildir. Eşleşme bulunamazsa ön doldurma yapılmaz —
 * kullanıcı varış noktasını kendisi seçer, ki bu zaten formun normal hâli.
 */
export function bookableRegionSlug(
  slug: string | undefined,
): string | undefined {
  if (!slug) return undefined;
  if (REGION_SLUGS.includes(slug)) return slug;

  const alias = REGION_ALIASES[slug];
  if (alias && REGION_SLUGS.includes(alias)) return alias;

  for (const suffix of DISTRICT_SUFFIXES) {
    if (!slug.endsWith(suffix)) continue;

    const base = slug.slice(0, -suffix.length);
    if (REGION_SLUGS.includes(base)) return base;
  }

  return undefined;
}

/**
 * Aynı yerin iki sözlükteki farklı yazımları.
 *
 * Yalnızca AYNI yeri gösteren çiftler girilir; "yakın bölge" eşlemesi
 * YAPILMAZ — yanlış bir bölge, yanlış bir fiyat demektir.
 */
const REGION_ALIASES: Record<string, string> = {
  // Kaleiçi, fiyat listesinde tarihî merkez adıyla geçiyor.
  kaleici: "eski-sehir",
  "antalya-otogar": "busbahnhof-otogar",
  // Aynı yerin iki yazımı.
  olympos: "olimpos",
};

/**
 * data/locations.ts'te bazı yerler bağlı oldukları ilçeyle birlikte yazılıyor
 * (`beldibi-kemer`), fiyat listesinde ise yalnız (`beldibi`).
 */
const DISTRICT_SUFFIXES = ["-alanya", "-kemer", "-manavgat"] as const;

/** Bölgenin fiyat listesindeki tek yön EUR ücreti (havalimanı için yok). */
export function priceEurFor(slug: string | undefined): number | undefined {
  if (!slug) return undefined;
  return TRANSFER_PRICES.find((price) => price.slug === slug)?.priceEur;
}

// ---------------------------------------------------------------------------
// Para birimi
// ---------------------------------------------------------------------------

export const CURRENCIES = ["EUR", "USD", "TRY", "GBP"] as const;

export type Currency = (typeof CURRENCIES)[number];

export const DEFAULT_CURRENCY: Currency = "EUR";

/** Para birimi etiketleri — kod ve sembol her dilde aynı, çeviri gerekmez. */
export const CURRENCY_LABELS: Record<Currency, string> = {
  EUR: "EUR (€)",
  USD: "USD ($)",
  TRY: "TRY (₺)",
  GBP: "GBP (£)",
};

export function isCurrency(value: unknown): value is Currency {
  return (
    typeof value === "string" && (CURRENCIES as readonly string[]).includes(value)
  );
}

// ---------------------------------------------------------------------------
// Yolcu sayısı sınırları
// ---------------------------------------------------------------------------

/** Filodaki en büyük araç kapasitesi — form sınırlarının üst ucu. */
export const MAX_PASSENGERS = 16;

export const PASSENGER_LIMITS = {
  /** En az bir yetişkin olmadan transfer düzenlenmez. */
  adults: { min: 1, max: MAX_PASSENGERS },
  children: { min: 0, max: MAX_PASSENGERS },
} as const;

/** Bir değeri güvenli bir tam sayıya çevirip verilen aralığa sıkıştırır. */
export function clampCount(
  value: unknown,
  { min, max }: { min: number; max: number },
): number {
  const parsed =
    typeof value === "number" ? value : Number.parseInt(String(value ?? ""), 10);

  if (!Number.isFinite(parsed)) return min;

  return Math.min(max, Math.max(min, Math.trunc(parsed)));
}

// ---------------------------------------------------------------------------
// Rezervasyon sayfasının query parametreleri
// ---------------------------------------------------------------------------

/**
 * Rezervasyon sayfasının ön doldurma verisi.
 *
 * `pickup`/`dropoff` tanınmayan bir slug geldiğinde `undefined` kalır:
 * form o alanı boş açar, HATA VERMEZ. Query string kullanıcı tarafından
 * elle değiştirilebilen bir girdidir; ona güvenilmez, doğrulanır.
 */
export type BookingPrefill = {
  pickup?: string;
  dropoff?: string;
  adults: number;
  children: number;
  currency: Currency;
};

/** Next.js'in `searchParams` nesnesiyle aynı şekil. */
type SearchParams = Record<string, string | string[] | undefined>;

/** Aynı parametre birden çok kez verilmişse ilkini alır. */
function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Yalnızca bilinen bir bölge kimliğiyse döndürür. */
function safeSlug(value: string | undefined): string | undefined {
  return value && REGION_SLUGS.includes(value) ? value : undefined;
}

/**
 * Rezervasyon adresindeki query parametrelerini güvenli bir ön doldurma
 * nesnesine çevirir. Eksik veya geçersiz her değer sessizce varsayılana düşer.
 *
 * `destination` geriye dönük uyumluluk içindir: ana sayfadaki fiyat kartları
 * (components/home/PricingSection.tsx) hâlâ tek parametreli
 * `?destination=<slug>` biçimini kullanıyor ve o link varış noktası anlamına
 * geliyor.
 */
export function parseBookingSearchParams(
  searchParams: SearchParams,
): BookingPrefill {
  const currency = firstValue(searchParams.currency);

  return {
    pickup: safeSlug(firstValue(searchParams.pickup)),
    dropoff: safeSlug(
      firstValue(searchParams.dropoff) ?? firstValue(searchParams.destination),
    ),
    adults: clampCount(
      firstValue(searchParams.adults) ?? PASSENGER_LIMITS.adults.min,
      PASSENGER_LIMITS.adults,
    ),
    children: clampCount(
      firstValue(searchParams.children) ?? PASSENGER_LIMITS.children.min,
      PASSENGER_LIMITS.children,
    ),
    currency: isCurrency(currency) ? currency : DEFAULT_CURRENCY,
  };
}

/**
 * Ön doldurma değerlerinden rezervasyon adresini üretir (dile göre).
 * `parseBookingSearchParams` ile simetriktir: biri yazar, diğeri okur.
 */
export function buildBookingHref({
  locale,
  pickup,
  dropoff,
  adults,
  children,
  currency,
}: {
  locale: Locale;
  pickup: string;
  dropoff: string;
  adults: number;
  children: number;
  currency: Currency;
}): string {
  const params = new URLSearchParams({
    pickup,
    dropoff,
    adults: String(adults),
    children: String(children),
    currency,
  });

  return `${pathFor("booking", locale)}?${params.toString()}`;
}
