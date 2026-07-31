import { createForgotPasswordHandler } from "@/lib/auth/route-handlers";

/** POST /api/auth/forgot-password — ÇALIŞAN şifre sıfırlama linki talebi. */
export const POST = createForgotPasswordHandler("staff");
