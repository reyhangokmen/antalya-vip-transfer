import { z } from "zod";

import { REQUESTABLE_ROLES } from "@/lib/auth/roles";
import type { AuthScope } from "@/lib/auth/scopes";
import { emailSchemaFor } from "./email";
import { passwordSchema } from "./password";

/**
 * Auth akışlarının form şemaları.
 *
 * BU DOSYA HEM CLIENT HEM SERVER TARAFINDAN IMPORT EDİLİR:
 *  - client: butona basılmadan önce anlık doğrulama ve alan bazlı hata mesajı
 *  - server: route handler'da aynı şemayla tekrar doğrulama
 * Client doğrulaması yalnızca bir kullanıcı deneyimi katmanıdır; güvenlik
 * kararı her zaman sunucudaki parse sonucuna dayanır.
 *
 * ROL/DOMAIN AYRIMI: şemalar "kapı"ya (staff / customer) göre üretilir. Tek
 * fark e-posta kuralıdır — şifre kuralları ve eşleşme kontrolü iki kapıda da
 * BİREBİR AYNIDIR.
 */

/** İki şifre alanının eşleştiğini doğrulayan ortak refine kuralı. */
const passwordsMustMatch = <T extends { password: string; confirmPassword: string }>(
  schema: z.ZodType<T>,
) =>
  schema.refine((data) => data.password === data.confirmPassword, {
    message: "Şifreler eşleşmiyor.",
    path: ["confirmPassword"],
  });

/** Bir kapı için üç e-posta içeren şemayı birden üretir. */
function buildScopedSchemas(scope: AuthScope) {
  const emailSchema = emailSchemaFor(scope);

  return {
    /**
     * Girişte şifre için TAM güvenlik kuralını uygulamıyoruz — sadece boş
     * olmadığını kontrol ediyoruz. Aksi halde kurallar sıkılaştırıldığında eski
     * şifreye sahip kullanıcılar giriş yapamaz hale gelir; ayrıca hata mesajı,
     * girilen şifrenin formatı hakkında saldırgana ipucu vermiş olur.
     */
    login: z.object({
      email: emailSchema,
      password: z.string().min(1, { message: "Şifre zorunludur." }),
    }),

    register: passwordsMustMatch(
      z.object({
        email: emailSchema,
        password: passwordSchema,
        confirmPassword: z
          .string()
          .min(1, { message: "Şifre tekrarı zorunludur." }),
        /**
         * GİZLİLİK ONAYI — SUNUCUDA DA ZORUNLU.
         *
         * Onay kutusunu yalnızca formda tutmak yeterli değildi: kayıt ucu
         * herkese açık bir HTTP endpoint'i ve gövdesi curl ile yazılabilir.
         * `z.literal(true)` sayesinde onaysız bir gövde sunucuda reddedilir,
         * yani "kullanıcı aydınlatma metnini onaylamadan hesap açamaz"
         * kuralı gerçekten uygulanır.
         */
        privacyAccepted: z.literal(true, {
          message: "Devam etmek için gizlilik politikasını onaylamalısınız.",
        }),
        /**
         * POZİSYON TALEBİ.
         *
         * Bu bir YETKİ SEÇİMİ DEĞİL, bir taleptir: sunucu bu değeri role
         * yazmaz, `requestedRole` alanına koyar ve hesabı onaysız açar
         * (bkz. lib/auth/service.ts → registerUser).
         *
         * `REQUESTABLE_ROLES` SUPER_ADMIN İÇERMEZ; gövdeye elle
         * "SUPER_ADMIN" yazan bir istek burada reddedilir.
         *
         * Şemada opsiyoneldir ama çalışan kapısında aşağıdaki `refine` ile
         * ZORUNLU hâle gelir — müşteri kaydında böyle bir alan yok.
         */
        requestedRole: z.enum(REQUESTABLE_ROLES).optional(),
      }),
    ).refine(
      (data) => scope !== "staff" || data.requestedRole !== undefined,
      { message: "Lütfen bir pozisyon seçin.", path: ["requestedRole"] },
    ),

    forgotPassword: z.object({
      email: emailSchema,
    }),
  };
}

/**
 * Şemalar modül yüklenirken BİR KEZ kurulur; her istekte yeniden zod nesnesi
 * üretmenin anlamı yok.
 */
const SCOPED_SCHEMAS = {
  staff: buildScopedSchemas("staff"),
  customer: buildScopedSchemas("customer"),
} as const;

/** Kapıya ait login / register / forgot-password şemaları. */
export function authSchemasFor(scope: AuthScope) {
  return SCOPED_SCHEMAS[scope];
}

// --------------------------------------------------------------------------
// Reset password — e-posta içermez, dolayısıyla kapıdan bağımsızdır
// --------------------------------------------------------------------------

export const resetPasswordSchema = passwordsMustMatch(
  z.object({
    token: z.string().min(1, { message: "Sıfırlama linki geçersiz." }),
    password: passwordSchema,
    confirmPassword: z.string().min(1, { message: "Şifre tekrarı zorunludur." }),
  }),
);

// --------------------------------------------------------------------------
// Tipler — iki kapıda da alan yapısı aynı olduğu için staff varyantından türetilir
// --------------------------------------------------------------------------

export type LoginInput = z.infer<(typeof SCOPED_SCHEMAS)["staff"]["login"]>;
export type RegisterInput = z.infer<(typeof SCOPED_SCHEMAS)["staff"]["register"]>;
export type ForgotPasswordInput = z.infer<
  (typeof SCOPED_SCHEMAS)["staff"]["forgotPassword"]
>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
