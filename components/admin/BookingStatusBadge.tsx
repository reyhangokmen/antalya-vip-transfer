import type { BookingStatus } from "@prisma/client";

import {
  BOOKING_STATUS_LABELS,
  BOOKING_STATUS_STYLES,
} from "@/lib/booking/format";

/**
 * Durum rozeti.
 *
 * Renk TEK BAŞINA anlam taşımaz — her rozette metin de vardır. Renk körü
 * kullanıcılar ve gri ekranlar için bu şart.
 */
export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-3 py-1 text-xs font-medium ${BOOKING_STATUS_STYLES[status]}`}
    >
      {BOOKING_STATUS_LABELS[status]}
    </span>
  );
}
