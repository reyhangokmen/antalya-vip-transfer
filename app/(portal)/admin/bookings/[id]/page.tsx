import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/AdminShell";
import { BookingDetailView } from "@/components/admin/BookingDetailView";
import { requireRole } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Rezervasyon Detayı" };

type PageProps = { params: Promise<{ id: string }> };

/** /admin/bookings/[id] — SUPER_ADMIN ve ADMIN. */
export default async function AdminBookingDetailPage({ params }: PageProps) {
  const session = await requireRole(["SUPER_ADMIN", "ADMIN"]);
  const { id } = await params;

  return (
    <AdminShell
      basePath="/admin"
      email={session.email}
      role={session.role}
      active="bookings"
      title="Rezervasyon Detayı"
    >
      <BookingDetailView bookingId={id} basePath="/admin" />
    </AdminShell>
  );
}
