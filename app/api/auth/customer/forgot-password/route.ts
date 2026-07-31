import { createForgotPasswordHandler } from "@/lib/auth/route-handlers";

/** POST /api/auth/customer/forgot-password — MÜŞTERİ şifre sıfırlama talebi. */
export const POST = createForgotPasswordHandler("customer");
