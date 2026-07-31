/**
 * TRANSFER BÖLGELERİ — OTEL SAYFASININ SOL SÜTUNU.
 *
 * Yer adları çevrilmez; üç dilde de aynı yazılır. `slug` adres çubuğunda
 * taşınan kimliktir (`/tr/hotels?region=lara`) ve DEĞİŞMEMELİDİR — değişirse
 * paylaşılmış linkler kırılır.
 *
 * Sıra bilinçlidir: Antalya merkezden başlayıp doğuya (Side, Alanya), sonra
 * batıya (Kemer, Kaş) doğru ilerler. Alfabetik değil coğrafi sıralama,
 * ziyaretçinin kendi bölgesini bulmasını kolaylaştırıyor.
 */

export type Location = {
  slug: string;
  name: string;
};

export const LOCATIONS: readonly Location[] = [
  { slug: "antalya-otogar", name: "Antalya Otogar" },
  { slug: "kepez", name: "Kepez" },
  { slug: "antalya-merkez", name: "Antalya Merkez" },
  { slug: "kaleici", name: "Kaleiçi" },
  { slug: "aksu", name: "Aksu" },
  { slug: "lara", name: "Lara" },
  { slug: "kundu", name: "Kundu" },
  { slug: "belek", name: "Belek" },
  { slug: "bogazkent", name: "Boğazkent" },
  { slug: "denizkent", name: "Denizkent" },
  { slug: "gundogdu", name: "Gündoğdu" },
  { slug: "colakli", name: "Çolaklı" },
  { slug: "evrenseki", name: "Evrenseki" },
  { slug: "kumkoy", name: "Kumköy" },
  { slug: "side", name: "Side" },
  { slug: "sorgun", name: "Sorgun" },
  { slug: "titreyengol", name: "Titreyengöl" },
  { slug: "manavgat", name: "Manavgat" },
  { slug: "kizilagac-manavgat", name: "Kızılağaç / Manavgat" },
  { slug: "kizilot-manavgat", name: "Kızılot / Manavgat" },
  { slug: "orensehir", name: "Örenşehir" },
  { slug: "cenger", name: "Cenger" },
  { slug: "boztepe", name: "Boztepe" },
  { slug: "okurcalar-alanya", name: "Okurcalar / Alanya" },
  { slug: "incekum-alanya", name: "İncekum / Alanya" },
  { slug: "avsallar-alanya", name: "Avsallar / Alanya" },
  { slug: "turkler-alanya", name: "Türkler / Alanya" },
  { slug: "konakli-alanya", name: "Konaklı / Alanya" },
  { slug: "alanya", name: "Alanya" },
  { slug: "mahmutlar", name: "Mahmutlar" },
  { slug: "kargicak", name: "Kargıcak" },
  { slug: "geyikbayiri", name: "Geyikbayırı" },
  { slug: "dosemealti", name: "Döşemealtı" },
  { slug: "konyaalti", name: "Konyaaltı" },
  { slug: "beldibi-kemer", name: "Beldibi / Kemer" },
  { slug: "goynuk-kemer", name: "Göynük / Kemer" },
  { slug: "kemer", name: "Kemer" },
  { slug: "kiris-kemer", name: "Kiriş / Kemer" },
  { slug: "camyuva", name: "Çamyuva" },
  { slug: "tekirova", name: "Tekirova" },
  { slug: "cirali", name: "Çıralı" },
  { slug: "olympos", name: "Olympos" },
  { slug: "adrasan", name: "Adrasan" },
  { slug: "kumluca", name: "Kumluca" },
  { slug: "finike", name: "Finike" },
  { slug: "demre", name: "Demre" },
  { slug: "kas", name: "Kaş" },
  { slug: "kalkan", name: "Kalkan" },
];

/** Slug'a karşılık gelen bölge; tanınmayan değer için `undefined`. */
export function findLocation(slug: string | undefined): Location | undefined {
  if (!slug) return undefined;
  return LOCATIONS.find((location) => location.slug === slug);
}
