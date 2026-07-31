import { notFound } from "next/navigation";

import {
  BOOKING_DETAIL_INCLUDE,
  BookingDetailPanel,
} from "@/components/admin/BookingDetailPanel";
import { prisma } from "@/lib/prisma";

/**
 * Rezervasyon detayı — /admin ve /super-admin panellerinin PAYLAŞTIĞI görünüm.
 *
 * SEKRETERLİK MODELİ: ADMIN ve SUPER_ADMIN her kaydı açabilir; kısıtlama
 * yalnızca şoför tarafındadır. Yetki kontrolü çağıran sayfada (requireRole)
 * yapılır.
 */
export async function BookingDetailView({
  bookingId,
  basePath,
}: {
  bookingId: string;
  basePath: string;
}) {
  const [booking, drivers] = await Promise.all([
    prisma.booking.findUnique({
      where: { id: bookingId },
      include: BOOKING_DETAIL_INCLUDE,
    }),
    /*
     * Atanabilecek şoförler: YALNIZCA onaylı DRIVER hesapları. Onaysız bir
     * hesabın listede görünmesi, giriş bile yapamayan birine iş atanması
     * demek olurdu.
     */
    prisma.user.findMany({
      where: { role: "DRIVER", isApproved: true },
      select: { id: true, email: true, firstName: true, lastName: true },
      orderBy: { email: "asc" },
    }),
  ]);

  if (!booking) notFound();

  return (
    <BookingDetailPanel
      booking={booking}
      basePath={basePath}
      drivers={drivers.map((driver) => ({
        id: driver.id,
        label:
          [driver.firstName, driver.lastName].filter(Boolean).join(" ") ||
          driver.email,
      }))}
    />
  );
}
