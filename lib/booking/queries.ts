import type { BookingStatus, Prisma } from "@prisma/client";

import { BOOKING_STATUSES } from "@/lib/booking/format";

/**
 * REZERVASYON LİSTESİ SORGUSU.
 *
 * Filtreler URL'den (search params) okunur; böylece bir filtre kombinasyonu
 * paylaşılabilir ve tarayıcı geri tuşu beklendiği gibi çalışır.
 *
 * NOT: SUPER_ADMIN ve ADMIN AYNI sorguyu kullanır — ikisi de tüm kayıtları
 * görür. Münhasır atama yoktur; `handledById` yalnızca "en son kim dokundu"
 * bilgisidir.
 */

/** Sayfa başına kayıt. */
export const PAGE_SIZE = 20;

export type BookingListFilters = {
  status: BookingStatus | null;
  search: string;
  /** ISO tarih (yyyy-mm-dd) veya null. */
  from: string | null;
  to: string | null;
  page: number;
};

type RawParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Query parametrelerini güvenli filtrelere çevirir; geçersizler yok sayılır. */
export function parseBookingFilters(params: RawParams): BookingListFilters {
  const status = first(params.status);
  const from = first(params.from);
  const to = first(params.to);
  const page = Number.parseInt(first(params.page) ?? "1", 10);

  return {
    status: (BOOKING_STATUSES as readonly string[]).includes(status ?? "")
      ? (status as BookingStatus)
      : null,
    search: (first(params.search) ?? "").trim().slice(0, 120),
    from: from && ISO_DATE.test(from) ? from : null,
    to: to && ISO_DATE.test(to) ? to : null,
    page: Number.isFinite(page) && page > 0 ? page : 1,
  };
}

/**
 * Prisma `where` koşulu.
 *
 * Arama; rezervasyon kodu, müşteri adı ve e-postada büyük/küçük harf
 * duyarsız olarak yapılır — panelde en sık bu üçüyle arama yapılıyor.
 */
export function buildBookingWhere(
  filters: BookingListFilters,
): Prisma.BookingWhereInput {
  const where: Prisma.BookingWhereInput = {};

  if (filters.status) where.status = filters.status;

  if (filters.search) {
    where.OR = [
      { bookingCode: { contains: filters.search, mode: "insensitive" } },
      { fullName: { contains: filters.search, mode: "insensitive" } },
      { email: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  // Tarih aralığı TRANSFER TARİHİNE göre değil, kaydın OLUŞTURULMA tarihine
  // göre süzülür: panelde "bu hafta gelen talepler" sorusu daha sık soruluyor.
  if (filters.from || filters.to) {
    where.createdAt = {
      ...(filters.from ? { gte: new Date(`${filters.from}T00:00:00.000Z`) } : {}),
      // Bitiş günü DAHİL olsun diye günün sonuna kadar alınır.
      ...(filters.to ? { lte: new Date(`${filters.to}T23:59:59.999Z`) } : {}),
    };
  }

  return where;
}

/**
 * Sıralama: önce YENİ (PENDING) kayıtlar, sonra en yeniden eskiye.
 *
 * PENDING'i öne almak için `status` alanına göre sıralamak yetmezdi (enum
 * alfabetik sıralanır); bu yüzden listede iki aşamalı sıralama yapılır:
 * Prisma sorgusu tarihe göre sıralar, PENDING vurgusu ise ayrı bir sorguyla
 * üste alınır (bkz. app/(portal)/admin/bookings/page.tsx).
 */
export const BOOKING_LIST_ORDER: Prisma.BookingOrderByWithRelationInput = {
  createdAt: "desc",
};

/** Listede gösterilen alanlar — gereksiz sütun çekilmez. */
export const BOOKING_LIST_SELECT = {
  id: true,
  bookingCode: true,
  fullName: true,
  email: true,
  phone: true,
  pickupLocation: true,
  dropoffLocation: true,
  arrivalDateTime: true,
  vehicleType: true,
  totalPrice: true,
  currency: true,
  status: true,
  createdAt: true,
  handledBy: { select: { email: true } },
  driver: { select: { email: true, firstName: true, lastName: true } },
} satisfies Prisma.BookingSelect;
