import { redirect } from "next/navigation";

import { requireRole } from "@/lib/auth/session";

/**
 * /super-admin/dashboard — rezervasyon listesine yönlendirir.
 *
 * Gerekçe app/(portal)/admin/dashboard/page.tsx ile aynıdır: giriş sonrası
 * yönlendirme adresi burasıdır, panelin gerçek başlangıç ekranı ise
 * rezervasyon listesidir. Personel yönetimi üst sekmeden bir tık uzakta.
 */
export default async function SuperAdminDashboardPage() {
  await requireRole(["SUPER_ADMIN"]);

  redirect("/super-admin/bookings");
}
