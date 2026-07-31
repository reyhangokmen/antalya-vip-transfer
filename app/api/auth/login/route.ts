import { createLoginHandler } from "@/lib/auth/route-handlers";

/**
 * POST /api/auth/login — ÇALIŞAN girişi (SUPER_ADMIN / ADMIN).
 *
 * Tüm mantık lib/auth/route-handlers.ts içindedir; müşteri karşılığı
 * app/api/auth/customer/login/route.ts aynı fabrikayı "customer" ile çağırır.
 */
export const POST = createLoginHandler("staff");
