import { BookingFilters } from "@/components/admin/BookingFilters";
import { BookingTable } from "@/components/admin/BookingTable";
import { Pagination } from "@/components/admin/Pagination";
import { prisma } from "@/lib/prisma";
import {
  BOOKING_LIST_ORDER,
  BOOKING_LIST_SELECT,
  PAGE_SIZE,
  buildBookingWhere,
  parseBookingFilters,
} from "@/lib/booking/queries";

/**
 * Rezervasyon listesi — /admin ve /super-admin panellerinin PAYLAŞTIĞI
 * görünüm.
 *
 * SEKRETERLİK MODELİ: ADMIN (sekreter) ve SUPER_ADMIN (patron) TÜM
 * rezervasyonları görür. İşletmenin gerçek yapısı budur — ofiste tüm
 * transferleri takip eden bir sekreter vardır, bölge/otel bazlı bir bölüşme
 * yoktur. Kısıtlama yalnızca ŞOFÖR tarafındadır (bkz. /driver/dashboard):
 * şoför yalnızca kendisine atanmış transferleri görür.
 *
 * `handledBy` sütunu yalnızca "en son kim dokundu" bilgisini taşır; yetkiyle
 * ilgisi yoktur.
 */
export async function BookingListView({
  basePath,
  searchParams,
}: {
  /** "/admin" veya "/super-admin" */
  basePath: string;
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const filters = parseBookingFilters(searchParams);
  const where = buildBookingWhere(filters);

  // Sayım ve sayfa verisi tek turda: iki ayrı bekleme olmasın.
  const [totalCount, rows, pendingCount] = await Promise.all([
    prisma.booking.count({ where }),
    prisma.booking.findMany({
      where,
      select: BOOKING_LIST_SELECT,
      orderBy: BOOKING_LIST_ORDER,
      skip: (filters.page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.booking.count({ where: { status: "PENDING" } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  return (
    <div className="flex flex-col gap-6">
      {pendingCount > 0 ? (
        <p className="rounded-sm border border-gold-600/40 bg-gold-500/10 px-4 py-3 text-sm text-gold-300">
          İşlem bekleyen {pendingCount} yeni rezervasyon var.
        </p>
      ) : null}

      <BookingFilters />

      <div>
        <BookingTable rows={rows} basePath={basePath} />
        <Pagination
          basePath={`${basePath}/bookings`}
          currentPage={filters.page}
          totalPages={totalPages}
          totalCount={totalCount}
          searchParams={searchParams}
        />
      </div>
    </div>
  );
}
