import { createRegisterHandler } from "@/lib/auth/route-handlers";

/**
 * POST /api/auth/customer/register — MÜŞTERİ kaydı.
 *
 * Bu endpoint'ten oluşturulan her kullanıcı CUSTOMER'dır. Şirket domainli
 * adresler reddedilir (bkz. lib/validations/email.ts → customerEmailSchema).
 */
export const POST = createRegisterHandler("customer");
