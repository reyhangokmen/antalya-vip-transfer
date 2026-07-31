import { PrismaClient } from "@prisma/client";

/**
 * Prisma Client singleton.
 *
 * Next.js geliştirme modunda hot-reload her değişiklikte modülleri yeniden
 * çalıştırır. Her seferinde yeni bir PrismaClient üretilirse veritabanı
 * bağlantı havuzu kısa sürede tükenir. Bu yüzden development ortamında
 * client'ı globalThis üzerinde saklayıp tekrar kullanıyoruz.
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "warn", "error"]
        : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
