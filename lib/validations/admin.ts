import { z } from "zod";

import { BOOKING_STATUSES } from "@/lib/booking/format";

/**
 * YÖNETİCİ PANELİ EYLEMLERİNİN GİRDİ ŞEMALARI.
 *
 * Şemalar action dosyalarının içinde DEĞİL burada durur: aynı şema hem
 * server action'da hem de (gerekirse) client formunda kullanılabilsin ve
 * "sunucu neyi kabul ediyor" sorusunun tek bir cevabı olsun diye.
 *
 * Girdiler `unknown` olarak gelir ve KULLANILMADAN ÖNCE burada doğrulanır.
 * Client tarafındaki hiçbir kontrole güvenilmez: server action herkese açık
 * bir HTTP ucudur ve gövdesi curl ile elle yazılabilir.
 *
 * HATA MESAJLARI: kullanıcıya yalnızca ne yapması gerektiğini söyler. Zod'un
 * ham hata nesnesi, stack trace veya alan yolları ASLA cevaba konmaz —
 * saldırgana iç veri modelini haritalama imkânı verirdi.
 */

/**
 * Kayıt kimliği.
 *
 * Prisma `cuid()` üretiyor; biçimi katı bir regex'e bağlamak yerine uzunluk
 * ve karakter kümesiyle sınırlıyoruz. Amaç kimlik doğrulamak değil (bunu
 * veritabanı sorgusu zaten yapar), aşırı uzun veya kontrol karakteri içeren
 * bir girdinin sorguya kadar ilerlemesini engellemek.
 */
const idSchema = z
  .string()
  .trim()
  .min(1, "Kayıt kimliği eksik.")
  .max(64, "Kayıt kimliği geçersiz.")
  .regex(/^[A-Za-z0-9_-]+$/, "Kayıt kimliği geçersiz.");

/** app/actions/updateBookingStatus.ts */
export const updateBookingStatusSchema = z.object({
  bookingId: idSchema,
  /**
   * Durum, şemadaki enum'un TAM listesinden gelmek zorunda. Serbest metin
   * kabul edilseydi veritabanına geçersiz bir durum yazılabilirdi.
   */
  newStatus: z.enum(BOOKING_STATUSES as unknown as [string, ...string[]], {
    message: "Geçersiz durum değeri.",
  }),
});

/** app/actions/sendBookingResponse.ts */
export const sendBookingResponseSchema = z.object({
  bookingId: idSchema,
  message: z
    .string()
    .trim()
    .min(5, "Mesaj en az 5 karakter olmalıdır.")
    .max(4000, "Mesaj en fazla 4000 karakter olabilir."),
});

/** app/actions/saveInternalNote.ts */
export const saveInternalNoteSchema = z.object({
  bookingId: idSchema,
  note: z.string().trim().max(4000, "Not en fazla 4000 karakter olabilir."),
});

/** app/actions/promoteToSuperAdmin.ts */
export const promoteToSuperAdminSchema = z.object({
  userId: idSchema.describe("Yükseltilecek kullanıcının kimliği"),
});

/**
 * Doğrulama hatasından kullanıcıya gösterilebilir TEK bir cümle üretir.
 *
 * Zod'un `issues` dizisinin tamamını döndürmek, hangi alanların var olduğunu
 * ve hangi kuralların uygulandığını ifşa ederdi. Yalnızca ilk mesaj alınır;
 * o da şemada bizim yazdığımız Türkçe metindir.
 */
export function firstIssueMessage(
  error: z.ZodError,
  fallback: string,
): string {
  return error.issues[0]?.message ?? fallback;
}
