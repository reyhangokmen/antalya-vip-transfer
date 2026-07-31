-- ============================================================================
-- 001 · employees -> users + Role enum
-- ============================================================================
--
-- NE ZAMAN ÇALIŞTIRILIR?
--   Yalnızca ELİNİZDE VERİSİ OLAN bir veritabanını 3 rollü yapıya taşırken.
--   Boş / yeni bir veritabanında bu dosyaya gerek yoktur; doğrudan
--   `npm run db:push` şemayı sıfırdan kurar.
--
-- NEDEN ELLE SQL?
--   Proje `prisma migrate` yerine `prisma db push` kullanıyor (prisma/migrations
--   klasörü yok). `db push` bir tablo yeniden adlandırmasını "eski tabloyu sil,
--   yenisini oluştur" olarak yorumlar — yani mevcut çalışan kayıtları silinir.
--   Aşağıdaki üç adım tabloyu VERİYİ KORUYARAK dönüştürür; ardından çalıştırılan
--   `db push` yapacak bir şey bulamaz.
--
-- NASIL ÇALIŞTIRILIR?
--   psql "$DATABASE_URL" -f prisma/manual-migrations/001-employees-to-users-with-roles.sql
--   (veya Neon konsolundaki SQL Editor'e yapıştırın)
--   Sonrasında:  npm run db:push  &&  npm run db:generate
--
-- Script tekrar çalıştırılabilir (idempotent): ikinci çalıştırmada hiçbir şey
-- yapmaz, hata vermez.
-- ============================================================================

BEGIN;

-- --- 1) Tabloyu yeniden adlandır (veri yerinde kalır) -----------------------
ALTER TABLE IF EXISTS "employees" RENAME TO "users";

-- Postgres tablo adı değişince kısıt/indeks adlarını KENDİLİĞİNDEN
-- güncellemez. Prisma'nın beklediği adlara çekiyoruz ki `db push` sonradan
-- gereksiz bir fark görmesin.
ALTER INDEX IF EXISTS "employees_pkey" RENAME TO "users_pkey";
ALTER INDEX IF EXISTS "employees_email_key" RENAME TO "users_email_key";
ALTER INDEX IF EXISTS "employees_resetToken_key" RENAME TO "users_resetToken_key";

-- --- 2) Role enum tipini oluştur -------------------------------------------
-- Postgres'te `CREATE TYPE ... IF NOT EXISTS` yoktur; DO bloğu ile kontrol edilir.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'Role') THEN
    CREATE TYPE "Role" AS ENUM ('SUPER_ADMIN', 'ADMIN', 'CUSTOMER');
  END IF;
END
$$;

-- --- 3) role sütununu ekle ve mevcut kayıtları ADMIN yap -------------------
-- ÖNEMLİ SIRA: sütun önce ADMIN varsayılanıyla eklenir, böylece tablodaki TÜM
-- mevcut satırlar (hepsi eski çalışan kayıtlarıdır) ADMIN olur. Hemen ardından
-- varsayılan, şemadaki değere (CUSTOMER) çekilir; bundan SONRA eklenecek
-- satırlar rolünü uygulama katmanından alır.
ALTER TABLE "users"
  ADD COLUMN IF NOT EXISTS "role" "Role" NOT NULL DEFAULT 'ADMIN';

ALTER TABLE "users"
  ALTER COLUMN "role" SET DEFAULT 'CUSTOMER';

COMMIT;

-- --- Doğrulama (isteğe bağlı) ----------------------------------------------
-- SELECT "role", COUNT(*) FROM "users" GROUP BY "role";
--   Beklenen: tüm eski çalışan kayıtları ADMIN.
--
-- İlk SUPER_ADMIN'i oluşturmak için: npm run db:seed  (bkz. prisma/seed.ts)
-- Var olan bir ADMIN'i elle yükseltmek için:
--   UPDATE "users" SET "role" = 'SUPER_ADMIN' WHERE "email" = 'ad.soyad@antalyaprivatviptransfer.de';
