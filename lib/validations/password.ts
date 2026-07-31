import { z } from "zod";

/**
 * ŞİFRE GÜVENLİK KURALLARI — TEK KAYNAK.
 *
 * Bu dizi hem sunucu doğrulamasının (passwordSchema) hem de kullanıcı yazarken
 * gösterilen anlık checklist'in (components/auth/PasswordChecklist.tsx)
 * kaynağıdır. Yeni bir kural eklemek için sadece bu diziye satır eklemek
 * yeterlidir; iki yerde birden güncelleme yapmak gerekmez.
 */
export const PASSWORD_RULES = [
  {
    id: "length",
    label: "En az 8 karakter",
    test: (value: string) => value.length >= 8,
  },
  {
    id: "uppercase",
    label: "En az 1 büyük harf (A-Z)",
    test: (value: string) => /[A-Z]/.test(value),
  },
  {
    id: "digit",
    label: "En az 1 rakam (0-9)",
    test: (value: string) => /[0-9]/.test(value),
  },
  {
    id: "special",
    label: "En az 1 özel karakter (!@#$%^&*)",
    test: (value: string) => /[^A-Za-z0-9]/.test(value),
  },
] as const;

export type PasswordRule = (typeof PASSWORD_RULES)[number];

/**
 * bcrypt girdinin yalnızca ilk 72 BYTE'ını dikkate alır; daha uzun şifrelerde
 * sessizce kırpma yapar. Bunu kullanıcıya açık bir hataya çevirmek için üst
 * sınır koyuyoruz. 64 karakter, çok baytlı karakterlerde bile 72 byte sınırının
 * altında kalması için seçildi.
 */
export const PASSWORD_MAX_LENGTH = 64;

/**
 * Şifre şeması. register ve reset-password akışlarının İKİSİ de bunu import eder.
 *
 * superRefine kullanmamızın sebebi: kurallardan birden fazlası aynı anda
 * ihlal edildiğinde hepsini ayrı ayrı raporlayabilmek ve mesajları
 * PASSWORD_RULES etiketleriyle birebir aynı tutmak.
 */
export const passwordSchema = z
  .string()
  .min(1, { message: "Şifre zorunludur." })
  .max(PASSWORD_MAX_LENGTH, {
    message: `Şifre en fazla ${PASSWORD_MAX_LENGTH} karakter olabilir.`,
  })
  .superRefine((value, ctx) => {
    // Boş girdide "Şifre zorunludur." mesajı yeterli; kural listesini tekrarlama.
    if (value.length === 0) return;

    for (const rule of PASSWORD_RULES) {
      if (!rule.test(value)) {
        ctx.addIssue({
          code: "custom",
          message: `Şifre şu kuralı sağlamalı: ${rule.label.toLocaleLowerCase("tr-TR")}`,
        });
      }
    }
  });

/**
 * Bir şifrenin hangi kuralları geçtiğini döndürür.
 * Client tarafında anlık görsel geri bildirim (checklist) için kullanılır.
 */
export function evaluatePassword(value: string) {
  return PASSWORD_RULES.map((rule) => ({
    id: rule.id,
    label: rule.label,
    passed: rule.test(value),
  }));
}
