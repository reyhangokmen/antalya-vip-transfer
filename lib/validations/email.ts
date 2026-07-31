import { z } from "zod";

import type { AuthScope } from "@/lib/auth/scopes";

/**
 * Şirket e-posta domaini.
 *
 * Tek kaynak .env içindeki COMPANY_EMAIL_DOMAIN değişkenidir. next.config.ts
 * bu değeri build sırasında NEXT_PUBLIC_COMPANY_EMAIL_DOMAIN olarak client
 * bundle'ına da gömer; böylece AYNI şema hem tarayıcıda hem sunucuda çalışır.
 *
 * Fallback yalnızca ortam değişkeni hiç tanımlanmadığında devreye girer —
 * domain değişecekse .env güncellenmelidir, burası değil.
 */
export const COMPANY_EMAIL_DOMAIN = (
  process.env.NEXT_PUBLIC_COMPANY_EMAIL_DOMAIN ??
  process.env.COMPANY_EMAIL_DOMAIN ??
  "antalyaprivatviptransfer.de"
)
  .trim()
  .toLowerCase();

/** Çalışan formlarında gösterilen örnek adres. */
export const COMPANY_EMAIL_EXAMPLE = `ad.soyad@${COMPANY_EMAIL_DOMAIN}`;

/** Müşteri formlarında gösterilen örnek adres. */
export const CUSTOMER_EMAIL_EXAMPLE = "ornek@gmail.com";

/**
 * Pratik e-posta formatı kontrolü.
 * RFC 5322'nin tamamını kapsamaz; amacı yazım hatalarını yakalamaktır.
 * Asıl ayrım aşağıdaki domain kurallarıdır.
 */
const EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** İki şemanın da paylaştığı temel: normalize edilmiş, formatı geçerli adres. */
const baseEmailSchema = z
  .string()
  .trim()
  // Normalize: "Ad.Soyad@..." ile "ad.soyad@..." aynı kaydı işaret etsin,
  // veritabanındaki unique kısıtı beklendiği gibi çalışsın.
  .toLowerCase()
  .min(1, { message: "E-posta adresi zorunludur." })
  .refine((value) => EMAIL_FORMAT.test(value), {
    message: "Geçerli bir e-posta adresi giriniz.",
  });

/** Adres şirket domainine mi ait? */
export function isCompanyEmail(value: string): boolean {
  return value.trim().toLowerCase().endsWith(`@${COMPANY_EMAIL_DOMAIN}`);
}

/**
 * ÇALIŞAN e-postası: SADECE şirket domaini.
 * /login, /register ve /forgot-password akışlarının üçünde de kullanılır.
 */
export const companyEmailSchema = baseEmailSchema.refine(isCompanyEmail, {
  message: "Lütfen geçerli bir şirket e-postası giriniz.",
});

/**
 * MÜŞTERİ e-postası: şirket domaini HARİÇ her geçerli adres (gmail, hotmail,
 * outlook, kendi domaini...).
 *
 * Şirket domaini ile müşteri hesabı açılmasını engelliyoruz; aksi halde aynı
 * kişi hem çalışan hem müşteri kaydı oluşturabilir ve rol ayrımı bulanıklaşır.
 */
export const customerEmailSchema = baseEmailSchema.refine(
  (value) => !isCompanyEmail(value),
  {
    message:
      "Bu e-posta adresiyle müşteri hesabı oluşturulamaz. Şirket çalışanıysanız çalışan girişini kullanın.",
  },
);

/** Kapıya (staff / customer) uygun e-posta şemasını döndürür. */
export function emailSchemaFor(scope: AuthScope) {
  return scope === "staff" ? companyEmailSchema : customerEmailSchema;
}

/** Kapıya uygun örnek adres (placeholder). */
export function emailExampleFor(scope: AuthScope): string {
  return scope === "staff" ? COMPANY_EMAIL_EXAMPLE : CUSTOMER_EMAIL_EXAMPLE;
}

export type CompanyEmail = z.infer<typeof companyEmailSchema>;
