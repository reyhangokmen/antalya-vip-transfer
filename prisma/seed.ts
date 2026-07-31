import { PrismaClient } from "@prisma/client";

import { hashPassword } from "@/lib/auth/password";
import { COMPANY_EMAIL_DOMAIN, companyEmailSchema } from "@/lib/validations/email";
import { passwordSchema } from "@/lib/validations/password";

/**
 * ============================================================================
 * İLK SÜPER ADMİN SEED SCRIPT'İ
 * ============================================================================
 *
 * NASIL ÇALIŞTIRILIR?
 *
 *   1) .env dosyanıza iki değişken ekleyin (şablon: .env.example):
 *        SEED_SUPER_ADMIN_EMAIL="ad.soyad@antalyaprivatviptransfer.de"
 *        SEED_SUPER_ADMIN_PASSWORD="Guclu!Bir1Sifre"
 *
 *   2) Komutu çalıştırın:
 *        npx prisma db seed
 *      (kısayolu: npm run db:seed)
 *
 * NEDEN BÖYLE?
 *
 * SUPER_ADMIN rolü hiçbir kayıt formundan verilemez (bkz. lib/auth/scopes.ts).
 * Sistemdeki ilk süper admini oluşturmanın tek yolu budur; sonraki süper
 * adminler mevcut bir SUPER_ADMIN tarafından yükseltilerek atanır.
 *
 * Script IDEMPOTENT'tir: tekrar çalıştırıldığında yeni kayıt oluşturmaz,
 * yalnızca var olan hesabın rolünü SUPER_ADMIN'e sabitler. ŞİFREYİ EZMEZ —
 * aksi halde bu script her deploy'da çalıştırıldığında kullanıcının kendi
 * belirlediği şifre sessizce eskisine dönerdi.
 * ============================================================================
 */

const prisma = new PrismaClient();

/** Bir ortam değişkenini okur; yoksa açıklayıcı bir hata ile durur. */
function requireSeedEnv(name: string): string {
  const value = process.env[name];

  if (!value || value.trim() === "") {
    throw new Error(
      `Ortam değişkeni eksik: ${name}. .env dosyanıza ekleyip tekrar deneyin (şablon: .env.example).`,
    );
  }

  return value.trim();
}

async function seedSuperAdmin(): Promise<void> {
  const rawEmail = requireSeedEnv("SEED_SUPER_ADMIN_EMAIL");
  const rawPassword = requireSeedEnv("SEED_SUPER_ADMIN_PASSWORD");

  /**
   * Uygulamanın KENDİ şemalarıyla doğruluyoruz. Böylece seed ile açılan hesap,
   * kayıt formundan geçen bir hesapla aynı kurallara tabi olur: süper admin
   * de şirket domainli bir adres ve güçlü bir şifre kullanmak zorundadır.
   */
  const email = companyEmailSchema.parse(rawEmail);
  const password = passwordSchema.parse(rawPassword);

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true, role: true },
  });

  if (existing) {
    // Hesap zaten varsa: sadece rolü yükselt, ŞİFREYE DOKUNMA.
    if (existing.role !== "SUPER_ADMIN") {
      await prisma.user.update({
        where: { id: existing.id },
        data: { role: "SUPER_ADMIN" },
      });
      console.log(`✓ Mevcut hesap SUPER_ADMIN olarak yükseltildi: ${email}`);
    } else {
      console.log(`• Hesap zaten SUPER_ADMIN, değişiklik yapılmadı: ${email}`);
    }
  } else {
    await prisma.user.create({
      data: { email, passwordHash: await hashPassword(password), role: "SUPER_ADMIN" },
      select: { id: true },
    });
    console.log(`✓ Süper admin oluşturuldu: ${email}`);
  }

  console.log(`  Giriş: /login  ·  domain: @${COMPANY_EMAIL_DOMAIN}`);
}

seedSuperAdmin()
  .catch((error: unknown) => {
    console.error("Seed başarısız:");
    console.error(error instanceof Error ? error.message : error);
    // Sıfırdan farklı çıkış kodu: CI/deploy adımının sessizce geçmesini önler.
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
