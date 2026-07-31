import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/AdminShell";
import { BookingDetailView } from "@/components/admin/BookingDetailView";
import { requireRole } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Rezervasyon Detayı" };

type PageProps = { params: Promise<{ id: string }> };

/** /super-admin/bookings/[id] — yalnızca SUPER_ADMIN. */
export default async function SuperAdminBookingDetailPage({
  params,
}: PageProps) {
  const session = await requireRole(["SUPER_ADMIN"]);
  const { id } = await params;

  return (
    <AdminShell
      basePath="/super-admin"
      email={session.email}
      role={session.role}
      active="bookings"
      title="Rezervasyon Detayı"
    >
      <BookingDetailView bookingId={id} basePath="/super-admin" />
    </AdminShell>
  );
}
