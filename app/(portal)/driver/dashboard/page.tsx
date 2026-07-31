import type { Metadata } from "next";

import {
  DriverTransferCard,
  type DriverTransfer,
} from "@/components/driver/DriverTransferCard";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import {
  BOOKING_STATUS_LABELS,
  formatDateTime,
  routeLabel,
  vehicleLabel,
} from "@/lib/booking/format";
import { requireRole } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Transferlerim" };

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** Geçmiş sayılan durumlar — ayrı sekmede gösterilir. */
const PAST_STATUSES = ["COMPLETED", "CANCELLED"] as const;

/**
 * /driver/dashboard — YALNIZCA ŞOFÖR.
 *
 * KAPSAM: sorgu `driverId: session.sub` ile başlar. Şoför yalnızca KENDİSİNE
 * ATANMIŞ transferleri görür; atanmamış veya başkasına atanmış hiçbir kayıt
 * bu sayfaya düşmez. Kapsam koşulu sorgunun içindedir, sonradan filtrelenmez.
 *
 * MÜŞTERİ VERİSİ SINIRLI ÇEKİLİR: e-posta, fiyat ve iç not `select` listesinde
 * YOKTUR — şoförün işi için gerekmiyor, dolayısıyla hiç gönderilmez.
 */
export default async function DriverDashboardPage({ searchParams }: PageProps) {
  const session = await requireRole(["DRIVER"]);
  const params = await searchParams;
  const showPast = params.sekme === "gecmis";

  const bookings = await prisma.booking.findMany({
    where: {
      driverId: session.sub,
      status: showPast
        ? { in: [...PAST_STATUSES] }
        : { notIn: [...PAST_STATUSES] },
    },
    select: {
      id: true,
      bookingCode: true,
      status: true,
      fullName: true,
      phone: true,
      pickupLocation: true,
      dropoffLocation: true,
      dropoffAddress: true,
      arrivalDateTime: true,
      flightNumber: true,
      adultCount: true,
      childCount: true,
      vehicleType: true,
      notes: true,
    },
    /*
     * Yaklaşan işler: en yakın tarih ÜSTTE (artan). Geçmişte ise en yeni
     * üstte (azalan) — şoför en son ne yaptığına bakar.
     */
    orderBy: { arrivalDateTime: showPast ? "desc" : "asc" },
  });

  const transfers: DriverTransfer[] = bookings.map((booking) => ({
    id: booking.id,
    bookingCode: booking.bookingCode,
    status: booking.status,
    statusLabel: BOOKING_STATUS_LABELS[booking.status],
    customerName: booking.fullName,
    phone: booking.phone,
    route: routeLabel(booking.pickupLocation, booking.dropoffLocation),
    dateTime: formatDateTime(booking.arrivalDateTime),
    flightNumber: booking.flightNumber,
    passengers: `${booking.adultCount} yetişkin${booking.childCount > 0 ? `, ${booking.childCount} çocuk` : ""}`,
    vehicle: vehicleLabel(booking.vehicleType),
    dropoffAddress: booking.dropoffAddress,
    notes: booking.notes,
  }));

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <DashboardHeader email={session.email} role={session.role} />

      <h1 className="mt-8 font-display text-2xl text-cream-50">Transferlerim</h1>

      <nav className="mt-6 flex gap-2" aria-label="Transfer sekmeleri">
        <Tab href="/driver/dashboard" active={!showPast}>
          Yaklaşan
        </Tab>
        <Tab href="/driver/dashboard?sekme=gecmis" active={showPast}>
          Geçmiş
        </Tab>
      </nav>

      {transfers.length === 0 ? (
        <p className="mt-6 rounded-sm border border-noir-700 bg-noir-850 px-5 py-4 text-sm text-cream-500">
          {showPast
            ? "Tamamlanmış transferiniz yok."
            : "Size atanmış transfer yok. Sekreterlik size iş atadığında burada görünecek."}
        </p>
      ) : (
        <div className="mt-6 flex flex-col gap-4">
          {transfers.map((transfer) => (
            <DriverTransferCard
              key={transfer.id}
              transfer={transfer}
              readOnly={showPast}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function Tab({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      aria-current={active ? "page" : undefined}
      className={`rounded-sm border px-4 py-2 text-sm transition-colors ${
        active
          ? "border-gold-600/60 bg-gold-500/10 text-gold-400"
          : "border-noir-700 text-cream-300 hover:border-noir-600"
      }`}
    >
      {children}
    </a>
  );
}
