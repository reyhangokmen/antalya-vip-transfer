import type { Locale } from "@/lib/i18n/config";

/**
 * Sözlükteki `{anahtar}` yer tutucularını doldurur.
 *
 * Sözlüklerde fonksiyon yerine yer tutuculu düz metin tutuyoruz; çünkü bu
 * metinlerin bir kısmı client bileşenlere prop olarak geçiyor ve fonksiyonlar
 * sunucu–tarayıcı sınırını geçemez.
 *
 *   t("© {year} …", { year: 2026 })  →  "© 2026 …"
 *
 * Karşılığı verilmeyen yer tutucu OLDUĞU GİBİ bırakılır — sessizce boş metin
 * üretip eksikliği gizlemek yerine hatayı görünür kılar.
 */
export function t(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

/**
 * Dile göre sayı biçimlendirici.
 * Almanca ve Türkçe binlik ayıracı nokta, İngilizce virgül kullanır.
 */
export function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(locale).format(value);
}

/** Dile göre "12 Mayıs 2026" / "12 May 2026" / "12. Mai 2026". */
export function formatDate(isoDate: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(isoDate));
}
