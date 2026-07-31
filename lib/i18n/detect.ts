import { DEFAULT_LOCALE, LOCALES, hasLocale, type Locale } from "@/lib/i18n/config";

/** Ziyaretçinin seçtiği dilin saklandığı çerez (Header'daki dil seçici yazar). */
export const LOCALE_COOKIE = "NEXT_LOCALE";

/**
 * `Accept-Language` başlığından en uygun dili seçer.
 *
 * Başlık şu biçimdedir: "de-DE,de;q=0.9,en-US;q=0.8,en;q=0.7"
 * Her girdinin bir kalite değeri (q) vardır; q verilmemişse 1 kabul edilir.
 * Girdileri q'ya göre büyükten küçüğe sıralar ve desteklediğimiz ilk dile
 * düşer. Bölge kodu yok sayılır: "de-AT" bizim için "de"dir.
 *
 * Küçük bir yardımcı için Negotiator/intl-localematcher paketlerini kurmuyoruz;
 * üç dilli bir sitede bu kadarı yeterli ve bağımlılıksız.
 */
export function matchLocaleFromHeader(
  acceptLanguage: string | null,
): Locale | undefined {
  if (!acceptLanguage) return undefined;

  const ranked = acceptLanguage
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const qParam = params.find((p) => p.trim().startsWith("q="));
      const quality = qParam ? Number.parseFloat(qParam.split("=")[1]) : 1;

      return {
        // "de-DE" → "de"; büyük/küçük harf farkını sil.
        language: tag.trim().toLowerCase().split("-")[0],
        quality: Number.isFinite(quality) ? quality : 0,
      };
    })
    // q=0 "bu dili istemiyorum" demektir; elenir.
    .filter((entry) => entry.quality > 0)
    .sort((a, b) => b.quality - a.quality);

  return ranked.find((entry): entry is { language: Locale; quality: number } =>
    (LOCALES as readonly string[]).includes(entry.language),
  )?.language;
}

/**
 * Ziyaretçi için dil seçer. Öncelik sırası:
 *   1. Daha önce dil seçiciyle yaptığı seçim (çerez),
 *   2. Tarayıcı dil tercihi (Accept-Language),
 *   3. Varsayılan dil.
 *
 * Çerezin önce gelmesi önemlidir: ziyaretçi bilinçli olarak Türkçeye geçtiyse
 * tarayıcısı Almanca istese bile bir daha ezilmemelidir.
 */
export function detectLocale({
  cookieValue,
  acceptLanguage,
}: {
  cookieValue: string | undefined;
  acceptLanguage: string | null;
}): Locale {
  if (hasLocale(cookieValue)) return cookieValue;

  return matchLocaleFromHeader(acceptLanguage) ?? DEFAULT_LOCALE;
}
