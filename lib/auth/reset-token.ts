import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * Şifre sıfırlama token'ları.
 *
 * TASARIM KARARI — token veritabanına DÜZ olarak değil, SHA-256 özeti olarak
 * yazılır:
 *   • Kullanıcıya mail ile giden link ham token'ı taşır.
 *   • Employee.resetToken sütununda bu token'ın SHA-256 özeti saklanır.
 *   • Link tıklandığında gelen ham token yeniden hashlenip sütunla eşleştirilir.
 *
 * Böylece veritabanı okuma yetkisi ele geçiren biri (yedek dosyası, log,
 * read-only replica) token'ları doğrudan kullanarak hesap ele geçiremez.
 * Şema değişmez: sütun yine benzersiz bir string tutar.
 *
 * Token'lar bcrypt yerine SHA-256 ile hashlenir; çünkü 256 bitlik rastgele bir
 * değerin kaba kuvvetle bulunması zaten imkânsızdır, yavaş hash gerekmez.
 */

/** Token uzunluğu: 32 byte = 256 bit entropi. */
const TOKEN_BYTES = 32;

/** Token geçerlilik süresi: 30 dakika. */
export const RESET_TOKEN_TTL_MINUTES = 30;

export type GeneratedResetToken = {
  /** Kullanıcıya mail ile gönderilen ham token (linkte yer alır). */
  rawToken: string;
  /** Veritabanına yazılan SHA-256 özeti. */
  tokenHash: string;
  /** Token'ın geçerliliğini yitireceği an. */
  expiresAt: Date;
};

/** Kriptografik olarak güvenli, tahmin edilemez bir sıfırlama token'ı üretir. */
export function generateResetToken(): GeneratedResetToken {
  // randomBytes → CSPRNG. Math.random() ASLA kullanılmamalıdır.
  const rawToken = randomBytes(TOKEN_BYTES).toString("base64url");

  return {
    rawToken,
    tokenHash: hashResetToken(rawToken),
    expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MINUTES * 60 * 1000),
  };
}

/** Ham token'ın veritabanında saklanan karşılığını üretir. */
export function hashResetToken(rawToken: string): string {
  return createHash("sha256").update(rawToken).digest("hex");
}

/**
 * İki token özetini sabit sürede karşılaştırır.
 * (Veritabanı sorgusu zaten eşitlik araması yaptığı için bu fonksiyon
 * yalnızca ek doğrulama gerektiğinde kullanılır.)
 */
export function safeCompareTokenHash(a: string, b: string): boolean {
  const bufferA = Buffer.from(a, "utf8");
  const bufferB = Buffer.from(b, "utf8");

  if (bufferA.length !== bufferB.length) return false;
  return timingSafeEqual(bufferA, bufferB);
}
