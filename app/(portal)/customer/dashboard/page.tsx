import type { Metadata } from "next";

import { DashboardPlaceholder } from "@/components/dashboard/DashboardPlaceholder";
import { authScope } from "@/lib/auth/scopes";
import { requireRole } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Rezervasyonlarım",
};

/**
 * /customer/dashboard — yalnızca CUSTOMER.
 *
 * Oturumsuz ziyaretçi çalışan giriş formuna değil, MÜŞTERİ giriş sayfasına
 * yönlendirilir.
 */
export default async function CustomerDashboardPage() {
  const session = await requireRole(
    ["CUSTOMER"],
    authScope("customer").loginPath,
  );

  return (
    <DashboardPlaceholder
      title="Rezervasyonlarım"
      subtitle="Geçmiş ve yaklaşan transferlerinizi buradan görüntüleyeceksiniz."
      email={session.email}
      role={session.role}
    />
  );
}
