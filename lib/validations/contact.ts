import { z } from "zod";

/**
 * İLETİŞİM FORMU ŞEMASI — CLIENT VE SERVER AYNI DOSYAYI KULLANIR.
 *
 * Rezervasyon formundaki disiplinin aynısı: client tarafında anlık geri
 * bildirim için, server action içinde ise GÜVENLİK KARARI olarak çalıştırılır.
 * Server action herkese açık bir HTTP ucudur; tarayıcıdaki doğrulama devre
 * dışı bırakılabilir, gövde curl ile elle yazılabilir.
 *
 * ÜST SINIRLAR keyfi değil: alanlar doğrudan bir e-postanın gövdesine giriyor.
 * Sınırsız uzunluktaki bir mesaj, formu mail bombardımanı aracına çevirirdi.
 */

export const contactSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Lütfen adınızı ve soyadınızı girin.")
    .max(120, "Ad soyad en fazla 120 karakter olabilir."),

  email: z
    .email("Geçerli bir e-posta adresi girin.")
    .trim()
    .max(160, "E-posta adresi en fazla 160 karakter olabilir."),

  /**
   * Telefon OPSİYONELDİR ama boş dize de kabul edilir: kontrollü bir form
   * alanı hiçbir zaman `undefined` göndermez, dokunulmamış alan `""` gelir.
   */
  phone: z
    .string()
    .trim()
    .max(32, "Telefon numarası en fazla 32 karakter olabilir.")
    .optional()
    .or(z.literal("")),

  message: z
    .string()
    .trim()
    .min(10, "Mesajınız en az 10 karakter olmalıdır.")
    .max(4000, "Mesajınız en fazla 4000 karakter olabilir."),

  /**
   * KVKK onayı. `z.literal(true)` — işaretlenmemiş kutu `false` gönderir ve
   * burada reddedilir, yani onay yalnızca arayüzde değil sunucuda da zorunlu.
   */
  privacyAccepted: z.literal(true, {
    message: "Devam etmek için gizlilik politikasını onaylamalısınız.",
  }),
});

export type ContactInput = z.infer<typeof contactSchema>;

/** Server action'ın döndürdüğü sonuç. */
export type ContactActionResult =
  | { ok: true }
  | {
      ok: false;
      message: string;
      /** Alan bazlı hatalar — form ilgili alanın altında gösterir. */
      fieldErrors?: Partial<Record<keyof ContactInput, string>>;
    };
