/**
 * ANTALYA HAVALİMANI TRANSFER FİYATLARI — TEK KAYNAK.
 *
 * Fiyatlar bileşenlere gömülü DEĞİLDİR: burada tek bir dizide durur, böylece
 * sezon başında tek dosya güncellenerek tüm site (ana sayfa fiyat listesi,
 * rezervasyon formu, ileride bölge detay sayfaları) aynı anda güncellenir.
 *
 * NOT: Fiyatlar TEK YÖN, araç başına ve EURO cinsindendir.
 *
 * Bölge ADLARI çevrilmez: hepsi yer adıdır ve üç dilde de aynı yazılır.
 * ("Altstadt / Eski Şehir" ve "Busbahnhof / Otogar" zaten iki dilli.)
 */

import { pathFor, type Locale } from "@/lib/i18n/config";

export type TransferPrice = {
  /**
   * URL'de kullanılan sade kimlik (Türkçe karakterler sadeleştirilmiş).
   * Rezervasyon sayfasına `?destination=<slug>` olarak taşınır.
   */
  slug: string;
  /** Ekranda görünen bölge adı. */
  region: string;
  /** Tek yön, araç başına ücret (EUR). */
  priceEur: number;
  /**
   * Antalya Havalimanı ile bölge arasındaki karayolu mesafesi (km).
   *
   * ⚠️ ŞU AN PLACEHOLDER — GERÇEK ÖLÇÜM DEĞİL.
   * Değerler `priceEur × 0,8` formülüyle otomatik üretildi. Havalimanına
   * yakın bölgelerde gerçeğe yakın (Konyaaltı 22 km ≈ doğru), UZAK
   * BÖLGELERDE BELİRGİN ŞEKİLDE DÜŞÜK: fiyat mesafeyle doğru orantılı
   * artmıyor (Alanya burada 53 km görünüyor, gerçekte ~125 km).
   *
   * Bu sayı bölge sayfasında ziyaretçiye METİN İÇİNDE gösterilir; gerçek
   * değerlerle değiştirilene kadar yanlış bilgi yayınlanmış olur.
   */
  distanceKm: number;
  /**
   * Ortalama sürüş süresi (dakika).
   *
   * ⚠️ ŞU AN PLACEHOLDER — `distanceKm`'den türetildi (≈70 km/sa + 10 dk
   * karşılama payı, 5 dakikaya yuvarlanmış). `distanceKm` gerçek değerlerle
   * güncellenirken bu alan da birlikte güncellenmelidir.
   */
  durationMinutes: number;
};

/**
 * Sıra bilinçlidir: havalimanına yakın bölgelerden uzak bölgelere doğru.
 * Ana sayfadaki grid bu sırayı korur, ziyaretçi kendi bölgesini mesafe
 * hissiyle tarayabilir.
 */
export const TRANSFER_PRICES: readonly TransferPrice[] = [
  {
    slug: "kundu",
    region: "Kundu",
    priceEur: 27,
    distanceKm: 22,
    durationMinutes: 30,
  },
  {
    slug: "lara",
    region: "Lara",
    priceEur: 27,
    distanceKm: 22,
    durationMinutes: 30,
  },
  {
    slug: "konyaalti",
    region: "Konyaaltı",
    priceEur: 27,
    distanceKm: 22,
    durationMinutes: 30,
  },
  {
    slug: "eski-sehir",
    region: "Altstadt / Eski Şehir",
    priceEur: 30,
    distanceKm: 24,
    durationMinutes: 30,
  },
  {
    slug: "busbahnhof-otogar",
    region: "Busbahnhof / Otogar",
    priceEur: 30,
    distanceKm: 24,
    durationMinutes: 30,
  },
  {
    slug: "belek",
    region: "Belek",
    priceEur: 33,
    distanceKm: 26,
    durationMinutes: 30,
  },
  {
    slug: "bogazkent",
    region: "Boğazkent",
    priceEur: 37,
    distanceKm: 30,
    durationMinutes: 35,
  },
  {
    slug: "beldibi",
    region: "Beldibi",
    priceEur: 43,
    distanceKm: 34,
    durationMinutes: 40,
  },
  {
    slug: "gundogdu",
    region: "Gündoğdu",
    priceEur: 43,
    distanceKm: 34,
    durationMinutes: 40,
  },
  {
    slug: "colakli",
    region: "Çolaklı",
    priceEur: 46,
    distanceKm: 37,
    durationMinutes: 40,
  },
  {
    slug: "goynuk",
    region: "Göynük",
    priceEur: 47,
    distanceKm: 38,
    durationMinutes: 45,
  },
  {
    slug: "evrenseki",
    region: "Evrenseki",
    priceEur: 47,
    distanceKm: 38,
    durationMinutes: 45,
  },
  {
    slug: "kumkoy",
    region: "Kumköy",
    priceEur: 48,
    distanceKm: 38,
    durationMinutes: 45,
  },
  {
    slug: "side",
    region: "Side",
    priceEur: 48,
    distanceKm: 38,
    durationMinutes: 45,
  },
  {
    slug: "kemer",
    region: "Kemer",
    priceEur: 49,
    distanceKm: 39,
    durationMinutes: 45,
  },
  {
    slug: "kiris",
    region: "Kiriş",
    priceEur: 49,
    distanceKm: 39,
    durationMinutes: 45,
  },
  {
    slug: "sorgun",
    region: "Sorgun",
    priceEur: 49,
    distanceKm: 39,
    durationMinutes: 45,
  },
  {
    slug: "titreyengol",
    region: "Titreyengöl",
    priceEur: 49,
    distanceKm: 39,
    durationMinutes: 45,
  },
  {
    slug: "camyuva",
    region: "Çamyuva",
    priceEur: 53,
    distanceKm: 42,
    durationMinutes: 45,
  },
  {
    slug: "manavgat",
    region: "Manavgat",
    priceEur: 53,
    distanceKm: 42,
    durationMinutes: 45,
  },
  {
    slug: "kizilagac",
    region: "Kızılağaç",
    priceEur: 57,
    distanceKm: 46,
    durationMinutes: 50,
  },
  {
    slug: "tekirova",
    region: "Tekirova",
    priceEur: 57,
    distanceKm: 46,
    durationMinutes: 50,
  },
  {
    slug: "cenger",
    region: "Cenger",
    priceEur: 59,
    distanceKm: 47,
    durationMinutes: 50,
  },
  {
    slug: "okurcalar",
    region: "Okurcalar",
    priceEur: 59,
    distanceKm: 47,
    durationMinutes: 50,
  },
  {
    slug: "avsallar",
    region: "Avsallar",
    priceEur: 59,
    distanceKm: 47,
    durationMinutes: 50,
  },
  {
    slug: "incekum",
    region: "İncekum",
    priceEur: 59,
    distanceKm: 47,
    durationMinutes: 50,
  },
  {
    slug: "kizilot",
    region: "Kızılot",
    priceEur: 60,
    distanceKm: 48,
    durationMinutes: 50,
  },
  {
    slug: "turkler",
    region: "Türkler",
    priceEur: 63,
    distanceKm: 50,
    durationMinutes: 55,
  },
  {
    slug: "payallar",
    region: "Payallar",
    priceEur: 63,
    distanceKm: 50,
    durationMinutes: 55,
  },
  {
    slug: "konakli",
    region: "Konaklı",
    priceEur: 63,
    distanceKm: 50,
    durationMinutes: 55,
  },
  {
    slug: "alanya",
    region: "Alanya",
    priceEur: 66,
    distanceKm: 53,
    durationMinutes: 55,
  },
  {
    slug: "cirali",
    region: "Çıralı",
    priceEur: 68,
    distanceKm: 54,
    durationMinutes: 55,
  },
  {
    slug: "olimpos",
    region: "Olimpos",
    priceEur: 68,
    distanceKm: 54,
    durationMinutes: 55,
  },
  {
    slug: "mahmutlar",
    region: "Mahmutlar",
    priceEur: 69,
    distanceKm: 55,
    durationMinutes: 55,
  },
  {
    slug: "kargicak",
    region: "Kargıcak",
    priceEur: 79,
    distanceKm: 63,
    durationMinutes: 65,
  },
  {
    slug: "demirtas",
    region: "Demirtaş",
    priceEur: 79,
    distanceKm: 63,
    durationMinutes: 65,
  },
  {
    slug: "kumluca",
    region: "Kumluca",
    priceEur: 88,
    distanceKm: 70,
    durationMinutes: 70,
  },
  {
    slug: "gazipasa",
    region: "Gazipaşa",
    priceEur: 99,
    distanceKm: 79,
    durationMinutes: 80,
  },
  {
    slug: "demre",
    region: "Demre",
    priceEur: 118,
    distanceKm: 94,
    durationMinutes: 90,
  },
  {
    slug: "kas",
    region: "Kaş",
    priceEur: 175,
    distanceKm: 140,
    durationMinutes: 130,
  },
  {
    slug: "kalkan",
    region: "Kalkan",
    priceEur: 200,
    distanceKm: 160,
    durationMinutes: 145,
  },
  {
    slug: "pamukkale",
    region: "Pamukkale",
    priceEur: 225,
    distanceKm: 180,
    durationMinutes: 165,
  },
  {
    slug: "fethiye",
    region: "Fethiye",
    priceEur: 230,
    distanceKm: 184,
    durationMinutes: 170,
  },
  {
    slug: "konya-mevlana",
    region: "Konya Mevlana",
    priceEur: 325,
    distanceKm: 260,
    durationMinutes: 235,
  },
  {
    slug: "kapadokya",
    region: "Kapadokya",
    priceEur: 430,
    distanceKm: 344,
    durationMinutes: 305,
  },
];

/** Listedeki en düşük ücret — "…€'dan başlayan fiyatlar" metinlerinde kullanılır. */
export const MIN_PRICE_EUR = Math.min(...TRANSFER_PRICES.map((p) => p.priceEur));

/** Listedeki en yüksek ücret — JSON-LD `priceRange` alanını besler. */
export const MAX_PRICE_EUR = Math.max(...TRANSFER_PRICES.map((p) => p.priceEur));

/** Bölgeyi kimliğinden bulur; tanınmayan kimlik için `undefined`. */
export function findTransferPrice(
  slug: string | undefined,
): TransferPrice | undefined {
  if (!slug) return undefined;
  return TRANSFER_PRICES.find((price) => price.slug === slug);
}

// ---------------------------------------------------------------------------
// Bölge transfer sayfaları — /hoteltransfer/antalya-havalimani-<bölge>-vip-transfer
// ---------------------------------------------------------------------------

/**
 * Bölge sayfası adresinin sabit parçaları.
 *
 * Adres bilerek UZUN ve tarifleyicidir: "antalya-havalimani-konyaalti-vip-
 * transfer" adresin kendisiyle de arama sorgusuna eşleşir. Bu iki sabit
 * yalnızca burada durur — hem adres üretimi hem de çözümleme aynı kaynağı
 * kullansın, biri değişince diğeri sessizce kaymasın diye.
 */
const REGION_SLUG_PREFIX = "antalya-havalimani-";
const REGION_SLUG_SUFFIX = "-vip-transfer";

/** Bölgenin kendi sayfasının adres parçası. */
export function regionTransferSlug(price: TransferPrice): string {
  return `${REGION_SLUG_PREFIX}${price.slug}${REGION_SLUG_SUFFIX}`;
}

/**
 * Bir adres parçasının bölge sayfası olup olmadığını çözer.
 *
 * NEDEN GEREKLİ: bölge sayfaları ve otel detay sayfaları AYNI adres alanını
 * (/hoteltransfer/<parça>) paylaşır. Next.js aynı seviyede iki farklı dinamik
 * segment adına izin vermediği için ayrım kod tarafında yapılır — bu fonksiyon
 * o ayrımın tek yeridir.
 *
 * Ön ek ve son ek taşımayan bir parça (örn. "acar-pansiyon") `undefined`
 * döner ve çağıran taraf oteller arasında aramaya devam eder.
 */
export function findRegionByTransferSlug(
  slug: string,
): TransferPrice | undefined {
  if (!slug.startsWith(REGION_SLUG_PREFIX)) return undefined;
  if (!slug.endsWith(REGION_SLUG_SUFFIX)) return undefined;

  const regionSlug = slug.slice(
    REGION_SLUG_PREFIX.length,
    -REGION_SLUG_SUFFIX.length,
  );

  return findTransferPrice(regionSlug);
}

/**
 * Bir bölgenin DETAY SAYFASI adresi (ziyaretçinin bulunduğu dilde).
 *
 * Ana sayfadaki fiyat kartları buraya bağlanır. Önceden doğrudan rezervasyon
 * formuna `?destination=` ile gidiyordu; artık araya gerçek içerikli bölge
 * sayfası giriyor — ziyaretçi mesafe, süre ve hizmet kapsamını görüp oradaki
 * çağrı butonuyla forma iniyor.
 */
export function regionTransferHref(
  price: TransferPrice,
  locale: Locale,
): string {
  return `${pathFor("hotelTransfer", locale)}/${regionTransferSlug(price)}`;
}

/** Fiyatı "27 €" biçiminde, ziyaretçinin diline uygun sayı biçimiyle yazar. */
export function formatEuro(amount: number, locale: Locale): string {
  return `${new Intl.NumberFormat(locale).format(amount)} €`;
}
