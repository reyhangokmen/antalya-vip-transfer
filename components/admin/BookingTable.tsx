import Link from "next/link";
import type { Prisma } from "@prisma/client";

import { BookingStatusBadge } from "@/components/admin/BookingStatusBadge";
import {
  formatDateTime,
  formatTimestamp,
  moneyLabel,
  routeLabel,
  vehicleLabel,
} from "@/lib/booking/format";
import type { BOOKING_LIST_SELECT } from "@/lib/booking/queries";

export type BookingRow = Prisma.BookingGetPayload<{
  select: typeof BOOKING_LIST_SELECT;
}>;

/**
 * Rezervasyon listesi tablosu.
 *
 * PENDING satırları hafif altın bir zeminle vurgulanır — panelde ilk
 * bakılacak yer "kimse dokunmamış talepler" olmalı.
 *
 * Dar ekranlarda tablo yatay kaydırılır (`overflow-x-auto`): sütunları
 * gizlemek yerine kaydırmak, operasyonun tüm bilgiyi görebilmesini sağlıyor.
 */
export function BookingTable({
  rows,
  basePath,
}: {
  rows: readonly BookingRow[];
  /** "/admin" veya "/super-admin" */
  basePath: string;
}) {
  if (rows.length === 0) {
    return (
      <p className="rounded-sm border border-noir-700 bg-noir-900 px-6 py-12 text-center text-sm text-cream-500">
        Bu filtrelerle eşleşen rezervasyon yok.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-sm border border-noir-700">
      <table className="w-full min-w-5xl border-collapse text-sm">
        <thead>
          <tr className="bg-noir-800 text-left text-xs tracking-wider text-cream-500 uppercase">
            <Th>Kod</Th>
            <Th>Müşteri</Th>
            <Th>İletişim</Th>
            <Th>Rota</Th>
            <Th>Transfer</Th>
            <Th>Araç</Th>
            <Th>Tutar</Th>
            <Th>Durum</Th>
            <Th>Şoför</Th>
            <Th>İşleyen</Th>
            <Th>Oluşturulma</Th>
            <Th> </Th>
          </tr>
        </thead>

        <tbody>
          {rows.map((row) => (
            <tr
              key={row.id}
              className={`border-t border-noir-800 transition-colors hover:bg-noir-850 ${
                row.status === "PENDING" ? "bg-gold-500/[0.06]" : "bg-noir-900"
              }`}
            >
              <Td>
                <Link
                  href={`${basePath}/bookings/${row.id}`}
                  className="font-medium text-gold-400 hover:text-gold-300"
                >
                  {row.bookingCode}
                </Link>
              </Td>
              <Td className="text-cream-100">{row.fullName}</Td>
              <Td>
                <span className="flex flex-col gap-0.5">
                  <a
                    href={`mailto:${row.email}`}
                    className="text-cream-300 hover:text-gold-400"
                  >
                    {row.email}
                  </a>
                  <a
                    href={`tel:${row.phone.replace(/\s/g, "")}`}
                    className="text-cream-500 hover:text-gold-400"
                  >
                    {row.phone}
                  </a>
                </span>
              </Td>
              <Td className="text-cream-300">
                {routeLabel(row.pickupLocation, row.dropoffLocation)}
              </Td>
              <Td className="whitespace-nowrap text-cream-300">
                {formatDateTime(row.arrivalDateTime)}
              </Td>
              <Td className="text-cream-300">{vehicleLabel(row.vehicleType)}</Td>
              <Td className="whitespace-nowrap text-cream-100">
                {moneyLabel(row.totalPrice, row.currency)}
              </Td>
              <Td>
                <BookingStatusBadge status={row.status} />
              </Td>
              {/* Atanmamış transferler göze batsın: sekreterliğin yapması
                  gereken iş budur. */}
              <Td className="text-xs whitespace-nowrap">
                {row.driver ? (
                  <span className="text-cream-200">
                    {[row.driver.firstName, row.driver.lastName]
                      .filter(Boolean)
                      .join(" ") || row.driver.email}
                  </span>
                ) : (
                  <span className="text-gold-500">atanmadı</span>
                )}
              </Td>

              <Td className="text-xs text-cream-500">
                {row.handledBy?.email ?? "—"}
              </Td>
              <Td className="whitespace-nowrap text-xs text-cream-500">
                {formatTimestamp(row.createdAt)}
              </Td>
              <Td>
                <Link
                  href={`${basePath}/bookings/${row.id}`}
                  className="inline-block rounded-sm border border-noir-600 px-3 py-1.5 text-xs text-cream-300 transition-colors hover:border-gold-600 hover:text-gold-400"
                >
                  Detay
                </Link>
              </Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="px-4 py-3 font-medium whitespace-nowrap">{children}</th>;
}

function Td({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <td className={`px-4 py-3 align-top ${className}`}>{children}</td>;
}
