import bcrypt from "bcryptjs";

/**
 * Şifre hashleme yardımcıları.
 *
 * Düz metin şifre HİÇBİR ZAMAN veritabanına yazılmaz, loglanmaz veya
 * API cevabında geri döndürülmez.
 */

/**
 * bcrypt maliyet faktörü. 12, 2026 donanımında yaklaşık 200-300 ms sürer:
 * kullanıcı için fark edilmez, kaba kuvvet denemesi için pahalıdır.
 */
const BCRYPT_COST = 12;

/** Düz metin şifreyi bcrypt ile hashler (salt otomatik üretilir). */
export function hashPassword(plainPassword: string): Promise<string> {
  return bcrypt.hash(plainPassword, BCRYPT_COST);
}

/** Düz metin şifreyi saklanan hash ile karşılaştırır. */
export function verifyPassword(
  plainPassword: string,
  passwordHash: string,
): Promise<boolean> {
  return bcrypt.compare(plainPassword, passwordHash);
}

/**
 * Zaman saldırılarına karşı sahte hash.
 *
 * Kullanıcı bulunamadığında bile bcrypt karşılaştırması yapıp aynı süreyi
 * harcarız. Aksi halde var olmayan bir e-posta anında, var olan bir e-posta
 * ~250 ms'de cevap döner; bu zaman farkı kullanıcı numaralandırmasına
 * (user enumeration) izin verir.
 *
 * Hash sabit kodlanmak yerine ilk ihtiyaç duyulduğunda bir kez üretilip
 * bellekte tutulur — böylece bcrypt sürümüyle her zaman uyumlu olur.
 */
let dummyHashPromise: Promise<string> | null = null;

export function getDummyPasswordHash(): Promise<string> {
  dummyHashPromise ??= hashPassword("timing-equalizer-not-a-real-password");
  return dummyHashPromise;
}
