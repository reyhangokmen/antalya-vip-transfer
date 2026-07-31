import { createResetPasswordHandler } from "@/lib/auth/route-handlers";

/** POST /api/auth/customer/reset-password — MÜŞTERİ için yeni şifre belirleme. */
export const POST = createResetPasswordHandler("customer");
