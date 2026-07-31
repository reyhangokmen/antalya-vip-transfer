import { redirect } from "next/navigation";

import { getSession, homePathFor } from "@/lib/auth/session";

/**
 * /dashboard — ESKİ ADRES.
 *
 * Tek panel varken kullanılıyordu; artık her rolün kendi paneli var. Eski
 * yer imleri ve kayıtlı linkler kırılmasın diye adres korunuyor, kullanıcı
 * rolüne ait panele yönlendiriliyor.
 */
export default async function DashboardPage() {
  const session = await getSession();

  redirect(session ? homePathFor(session.role) : "/login");
}
