import { createLoginHandler } from "@/lib/auth/route-handlers";

/**
 * POST /api/auth/customer/login — MÜŞTERİ girişi (CUSTOMER).
 *
 * Çalışan karşılığı app/api/auth/login/route.ts ile aynı fabrikayı kullanır;
 * tek fark e-posta domain kuralı ve giriş yapabilen roldür.
 */
export const POST = createLoginHandler("customer");
