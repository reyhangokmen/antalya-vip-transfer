import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/AdminShell";
import { BookingListView } from "@/components/admin/BookingListView";
import { requireRole } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Rezervasyonlar" };

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * /admin/bookings — SUPER_ADMIN ve ADMIN.
 *
 * SUPER_ADMIN'in de erişebilmesi bilinçlidir: üst yetki, alt yetkinin gördüğü
 * her yeri görebilmelidir.
 *
 * GÜVENLİK: proxy.ts aynı kuralı uygular ama orası iyimser bir katmandır;
 * asıl yetki kararı buradaki `requireRole` çağrısıdır.
 */
export default async function AdminBookingsPage({ searchParams }: PageProps) {
  const session = await requireRole(["SUPER_ADMIN", "ADMIN"]);

  return (
    <AdminShell
      basePath="/admin"
      email={session.email}
      role={session.role}
      active="bookings"
      title="Rezervasyonlar"
    >
      <BookingListView
        basePath="/admin"
        searchParams={await searchParams}
      />
    </AdminShell>
  );
}
