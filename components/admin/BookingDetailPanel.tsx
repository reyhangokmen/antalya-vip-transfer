import Link from "next/link";
import type { Prisma } from "@prisma/client";

import { BookingStatusBadge } from "@/components/admin/BookingStatusBadge";
import {
  DriverAssignment,
  type DriverOption,
} from "@/components/admin/DriverAssignment";
import { InternalNoteForm } from "@/components/admin/InternalNoteForm";
import { ResponseForm } from "@/components/admin/ResponseForm";
import { StatusForm } from "@/components/admin/StatusForm";
import {
  ResponseHistory,
  StatusHistoryLog,
} from "@/components/admin/StatusHistoryLog";
import {
  extrasLabels,
  formatDateTime,
  formatTimestamp,
  locationLabel,
  moneyLabel,
  tripTypeLabel,
  vehicleLabel,
} from "@/lib/booking/format";

/** Detay sayfasının çektiği tam kayıt. */
export const BOOKING_DETAIL_INCLUDE = {
  handledBy: { select: { email: true } },
  responses: {
    orderBy: { sentAt: "desc" },
    include: { sentBy: { select: { email: true } } },
  },
  statusHistory: {
    orderBy: { changedAt: "desc" },
    include: { changedBy: { select: { email: true } } },
  },
} satisfies Prisma.BookingInclude;

export type BookingDetail = Prisma.BookingGetPayload<{
  include: typeof BOOKING_DETAIL_INCLUDE;
}>;

/**
 * Rezervasyon detay görünümü.
 *
 * Ayrı bir SAYFA olarak kuruldu (modal değil): adres paylaşılabilir olsun,
 * tarayıcı geri tuşu çalışsın ve sunucu bileşeni olarak veriyi doğrudan
 * çekebilsin diye. Yalnızca form parçaları client bileşenidir.
 */
export function BookingDetailPanel({
  booking,
  basePath,
  drivers,
}: {
  booking: BookingDetail;
  basePath: string;
  /** Atanabilecek onaylı şoförler; çağıran sunucu bileşeni çeker. */
  drivers: DriverOption[];
}) {
  const extras = extrasLabels(booking.extras);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href={`${basePath}/bookings`}
          className="text-sm text-cream-300 transition-colors hover:text-gold-400"
        >
          ← Rezervasyon listesi
        </Link>

        <BookingStatusBadge status={booking.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* ============ SOL: müşteri ve transfer bilgileri ============== */}
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card title={`Rezervasyon ${booking.bookingCode}`}>
            <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
              <Row label="Ad Soyad" value={booking.fullName} />
              <Row
                label="E-posta"
                value={
                  <a
                    href={`mailto:${booking.email}`}
                    className="text-gold-400 hover:text-gold-300"
                  >
                    {booking.email}
                  </a>
                }
              />
              <Row
                label="Telefon"
                value={
                  <a
                    href={`tel:${booking.phone.replace(/\s/g, "")}`}
                    className="text-gold-400 hover:text-gold-300"
                  >
                    {booking.phone}
                  </a>
                }
              />
              <Row
                label="Oluşturulma"
                value={formatTimestamp(booking.createdAt)}
              />
              <Row
                label="Kayıtlı müşteri"
                value={booking.customerId ? "Evet" : "Misafir rezervasyonu"}
              />
              <Row
                label="Son işlem yapan"
                value={booking.handledBy?.email ?? "—"}
              />
            </dl>
          </Card>

          <Card title="Transfer detayları">
            <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
              <Row
                label="Alış noktası"
                value={locationLabel(booking.pickupLocation)}
              />
              <Row
                label="Varış noktası"
                value={locationLabel(booking.dropoffLocation)}
              />
              <Row
                label="Tarih / saat"
                value={formatDateTime(booking.arrivalDateTime)}
              />
              <Row label="Uçuş no" value={booking.flightNumber || "—"} />
              <Row
                label="Havayolu / açıklama"
                value={booking.airlineOrDescription || "—"}
              />
              <Row
                label="Yolcu"
                value={`${booking.adultCount} yetişkin, ${booking.childCount} çocuk`}
              />
              <Row label="Araç" value={vehicleLabel(booking.vehicleType)} />
              <Row
                label="Transfer türü"
                value={tripTypeLabel(booking.tripType)}
              />
              <Row label="Varış adresi" value={booking.dropoffAddress} />
              <Row
                label="Araç ücreti"
                value={moneyLabel(booking.basePrice, booking.currency)}
              />
              <Row
                label="Toplam"
                value={
                  <span className="font-display text-lg text-gold-400">
                    {moneyLabel(booking.totalPrice, booking.currency)}
                  </span>
                }
              />
            </dl>

            {extras.length > 0 ? (
              <div className="mt-5 border-t border-noir-800 pt-4">
                <p className="text-xs tracking-wider text-cream-500 uppercase">
                  Ekstralar
                </p>
                <ul className="mt-2 flex flex-col gap-1 text-sm text-cream-300">
                  {extras.map((label) => (
                    <li key={label}>{label}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {booking.notes ? (
              <div className="mt-5 border-t border-noir-800 pt-4">
                <p className="text-xs tracking-wider text-cream-500 uppercase">
                  Müşterinin notu
                </p>
                <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap text-cream-300">
                  {booking.notes}
                </p>
              </div>
            ) : null}
          </Card>

          <Card title="Müşteriye yanıt">
            <ResponseForm bookingId={booking.id} />

            <div className="mt-8 border-t border-noir-800 pt-6">
              <p className="mb-4 text-xs tracking-wider text-cream-500 uppercase">
                Yanıt geçmişi
              </p>
              <ResponseHistory entries={booking.responses} />
            </div>
          </Card>
        </div>

        {/* ============ SAĞ: durum, iç not, geçmiş ===================== */}
        <div className="flex flex-col gap-6">
          <Card title="Durum">
            <StatusForm bookingId={booking.id} currentStatus={booking.status} />
          </Card>

          {/* Şoför ataması sekreterliğin asıl işi; durumun hemen altında. */}
          <DriverAssignment
            bookingId={booking.id}
            drivers={drivers}
            currentDriverId={booking.driverId}
            assignedAtLabel={
              booking.driverAssignedAt
                ? formatTimestamp(booking.driverAssignedAt)
                : null
            }
          />

          <Card title="İç not">
            <InternalNoteForm
              bookingId={booking.id}
              initialNote={booking.internalNote ?? ""}
            />
          </Card>

          <Card title="Durum geçmişi">
            <StatusHistoryLog entries={booking.statusHistory} />
          </Card>
        </div>
      </div>
    </div>
  );
}

function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-sm border border-noir-700 bg-noir-900 p-6">
      <h2 className="font-display text-lg text-cream-50">{title}</h2>
      <div className="mt-2 h-px w-12 rule-gold" />
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Row({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs tracking-wider text-cream-500 uppercase">
        {label}
      </dt>
      <dd className="text-sm break-words text-cream-100">{value}</dd>
    </div>
  );
}
