import { redirect } from "next/navigation";

import { requireRole } from "@/lib/auth/session";

/**
 * /admin/dashboard — rezervasyon listesine yönlendirir.
 *
 * Giriş sonrası yönlendirme adresi bu rotadır (lib/auth/roles.ts →
 * ROLE_HOME_PATH), bu yüzden rota YAŞAMAYA DEVAM ETMELİ. Panelin gerçek
 * başlangıç ekranı ise rezervasyon listesidir; yönetici giriş yapar yapmaz
 * işlem bekleyen talepleri görmeli.
 *
 * `requireRole` yönlendirmeden ÖNCE çağrılır: yetkisiz bir ziyaretçi
 * /admin/bookings adresine hiç uğramadan giriş sayfasına düşer.
 */
export default async function AdminDashboardPage() {
  await requireRole(["SUPER_ADMIN", "ADMIN"]);

  redirect("/admin/bookings");
}
