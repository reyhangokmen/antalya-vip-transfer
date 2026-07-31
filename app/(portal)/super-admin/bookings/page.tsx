import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/AdminShell";
import { BookingListView } from "@/components/admin/BookingListView";
import { requireRole } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Tüm Rezervasyonlar" };

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * /super-admin/bookings — yalnızca SUPER_ADMIN.
 *
 * SUPER_ADMIN bölge kısıtlamasına TABİ DEĞİLDİR: burada tüm rezervasyonlar
 * görünür. /admin/bookings ise yöneticinin atanmış bölgeleriyle sınırlıdır,
 * dolayısıyla iki sayfa artık aynı veriyi göstermez.
 */
export default async function SuperAdminBookingsPage({
  searchParams,
}: PageProps) {
  const session = await requireRole(["SUPER_ADMIN"]);

  return (
    <AdminShell
      basePath="/super-admin"
      email={session.email}
      role={session.role}
      active="bookings"
      title="Tüm Rezervasyonlar"
    >
      <BookingListView
        basePath="/super-admin"
        searchParams={await searchParams}
      />
    </AdminShell>
  );
}
