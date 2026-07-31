/**
 * TELEFON ÜLKE KODLARI.
 *
 * NEDEN KÜTÜPHANE DEĞİL?
 * `react-phone-number-input` gibi paketler kendi CSS'lerini ve ~40 KB'lık
 * ülke verisini getiriyor; koyu/altın temamızla uyumlu hâle getirmek için de
 * stillerinin üzerine yazmak gerekiyor. Bu sitenin gerçek trafiği Almanya,
 * Türkiye, Avusturya, İsviçre, Hollanda ve Britanya ağırlıklı — aşağıdaki
 * liste o kitleyi fazlasıyla kapsıyor ve ek bir bağımlılık getirmiyor.
 *
 * TODO: Liste yetersiz kalırsa tam ITU listesine geçilebilir; `CountryCode`
 * tipi ve seçici bileşeni değişmeden kalır.
 *
 * Bayraklar emoji'dir (Regional Indicator karakterleri) — görsel dosyası yok.
 */

export type CountryCode = {
  /** ISO 3166-1 alpha-2 — seçimin kimliği. */
  iso: string;
  /** Bayrak emojisi. */
  flag: string;
  /** Ülkenin kendi dilindeki adı (dilden bağımsız, tanınabilir kalsın diye). */
  name: string;
  /** Uluslararası arama kodu, "+" dahil. */
  dial: string;
};

/** En sık kullanılanlar başta; kalanı alfabetik. */
export const COUNTRY_CODES: readonly CountryCode[] = [
  { iso: "DE", flag: "🇩🇪", name: "Deutschland", dial: "+49" },
  { iso: "TR", flag: "🇹🇷", name: "Türkiye", dial: "+90" },
  { iso: "AT", flag: "🇦🇹", name: "Österreich", dial: "+43" },
  { iso: "CH", flag: "🇨🇭", name: "Schweiz", dial: "+41" },
  { iso: "GB", flag: "🇬🇧", name: "United Kingdom", dial: "+44" },
  { iso: "NL", flag: "🇳🇱", name: "Nederland", dial: "+31" },
  { iso: "BE", flag: "🇧🇪", name: "België", dial: "+32" },
  { iso: "DK", flag: "🇩🇰", name: "Danmark", dial: "+45" },
  { iso: "FI", flag: "🇫🇮", name: "Suomi", dial: "+358" },
  { iso: "FR", flag: "🇫🇷", name: "France", dial: "+33" },
  { iso: "IE", flag: "🇮🇪", name: "Ireland", dial: "+353" },
  { iso: "IT", flag: "🇮🇹", name: "Italia", dial: "+39" },
  { iso: "NO", flag: "🇳🇴", name: "Norge", dial: "+47" },
  { iso: "PL", flag: "🇵🇱", name: "Polska", dial: "+48" },
  { iso: "RU", flag: "🇷🇺", name: "Россия", dial: "+7" },
  { iso: "SE", flag: "🇸🇪", name: "Sverige", dial: "+46" },
  { iso: "ES", flag: "🇪🇸", name: "España", dial: "+34" },
  { iso: "UA", flag: "🇺🇦", name: "Україна", dial: "+380" },
  { iso: "US", flag: "🇺🇸", name: "United States", dial: "+1" },
  { iso: "AE", flag: "🇦🇪", name: "الإمارات", dial: "+971" },
  { iso: "SA", flag: "🇸🇦", name: "السعودية", dial: "+966" },
];

/** Varsayılan seçim — sitenin varsayılan dili Almanca olduğu için. */
export const DEFAULT_COUNTRY_ISO = "DE";

export function findCountry(iso: string): CountryCode | undefined {
  return COUNTRY_CODES.find((country) => country.iso === iso);
}

/** Geçerli bir arama kodu mu? Sunucu tarafı doğrulaması bunu kullanır. */
export function isKnownDialCode(dial: string): boolean {
  return COUNTRY_CODES.some((country) => country.dial === dial);
}
