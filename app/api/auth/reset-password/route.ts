import { createResetPasswordHandler } from "@/lib/auth/route-handlers";

/** POST /api/auth/reset-password — ÇALIŞAN için token ile yeni şifre belirleme. */
export const POST = createResetPasswordHandler("staff");
