import { randomInt } from "node:crypto";

/**
 * Müşteriye gösterilen rezervasyon takip kodu.
 *
 * Biçim: KE-XXXXXX (örn. "KE-7F3K9Q")
 *
 * Alfabede benzeyen karakterler YOKTUR (0/O, 1/I/L). Bu kod telefonda
 * okunacak, mailden elle kopyalanacak; "sıfır mı O mu" tartışmasını baştan
 * imkânsız kılıyoruz.
 *
 * `Math.random()` DEĞİL `crypto.randomInt()` kullanılır: kod tahmin
 * edilebilir olmamalı — ileride "kodla rezervasyon sorgula" özelliği
 * eklendiğinde tahmin edilebilir bir kod başkasının kaydını açığa çıkarırdı.
 */
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const CODE_LENGTH = 6;

export function generateBookingCode(): string {
  let code = "";

  for (let i = 0; i < CODE_LENGTH; i += 1) {
    code += ALPHABET[randomInt(ALPHABET.length)];
  }

  return `KE-${code}`;
}
