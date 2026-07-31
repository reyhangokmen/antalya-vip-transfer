import { z } from "zod";

/**
 * /hotels SAYFASININ QUERY PARAMETRELERİ.
 *
 * TEHDİT DEĞERLENDİRMESİ (dürüst olmak gerekirse düşük): bu parametreler
 * veritabanına GİTMEZ. Filtreleme, data/hotels.ts içindeki sabit dizi
 * üzerinde bellekte yapılır — dolayısıyla SQL enjeksiyonu yüzeyi yok ve
 * çıktı React tarafından kaçışlandığı için XSS yüzeyi de yok.
 *
 * Yine de şema ile doğruluyoruz çünkü:
 *   • Aşırı uzun bir arama metni her otel için gereksiz normalizasyon
 *     çalıştırır (liste 100+'a çıkacak) — uzunluk sınırı bunu keser.
 *   • Devasa bir `page` değeri anlamsız hesaplara yol açar.
 *   • Liste ileride veritabanına taşınırsa doğrulama ZATEN yerinde olur;
 *     o taşımanın yapıldığı gün eklenmeyi bekleyen bir kontrol kalmaz.
 *
 * Geçersiz her değer sessizce varsayılana düşer — arama kutusuna ne yazılırsa
 * yazılsın sayfa 500 vermez.
 */

/** Aramada kabul edilen en uzun metin. */
const MAX_SEARCH_LENGTH = 80;

/** Sayfa numarasının üst sınırı; ötesi anlamsız. */
const MAX_PAGE = 10_000;

export const hotelQuerySchema = z.object({
  /**
   * Bölge kimliği. Biçimi sadeleştirilmiş slug'dır; buna uymayan bir değer
   * hiçbir otelle eşleşmeyeceği için `null`'a düşürülür.
   */
  region: z
    .string()
    .trim()
    .max(64)
    .regex(/^[a-z0-9-]+$/)
    .nullable()
    .catch(null),

  search: z.string().trim().max(MAX_SEARCH_LENGTH).catch("").default(""),

  page: z.coerce
    .number()
    .int()
    .min(1)
    .max(MAX_PAGE)
    .catch(1)
    .default(1),
});

export type HotelQueryInput = z.infer<typeof hotelQuerySchema>;
