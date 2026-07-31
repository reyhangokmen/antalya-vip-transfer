import type { BookingStatus } from "@prisma/client";

import { findVehicle } from "@/data/vehicles";
import { findExtra, type BookedExtra } from "@/data/extras";
import { regionName } from "@/lib/regions";

/**
 * PANEL VE E-POSTALARIN PAYLAŞTIĞI BİÇİMLENDİRME.
 *
 * Panel yalnızca Türkçedir (çalışanlar Türkçe kullanıyor); halka açık sitenin
 * çok dilli yapısı buraya taşınmaz. Bu yüzden etiketler doğrudan Türkçedir.
 */

/** Fiyat listesinde satırı olmayan havalimanının panel/mail adı. */
const AIRPORT_LABEL = "Antalya Havalimanı";

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  PENDING: "Yeni",
  REVIEWING: "İnceleniyor",
  CONFIRMED: "Onaylandı",
  EN_ROUTE: "Yolda",
  COMPLETED: "Tamamlandı",
  CANCELLED: "İptal",
};

/** Durum rozetlerinin renkleri (koyu tema üzerinde okunur tonlar). */
export const BOOKING_STATUS_STYLES: Record<BookingStatus, string> = {
  PENDING: "border-noir-600 bg-noir-800 text-cream-300",
  REVIEWING: "border-sky-500/40 bg-sky-500/10 text-sky-300",
  CONFIRMED: "border-gold-600/50 bg-gold-500/10 text-gold-400",
  EN_ROUTE: "border-sky-400/50 bg-sky-400/15 text-sky-200",
  COMPLETED: "border-success/40 bg-success-bg text-success",
  CANCELLED: "border-danger/40 bg-danger-bg text-danger",
};

/** Dropdown'larda kullanılan sıra. */
export const BOOKING_STATUSES: readonly BookingStatus[] = [
  "PENDING",
  "REVIEWING",
  "CONFIRMED",
  "EN_ROUTE",
  "COMPLETED",
  "CANCELLED",
];

/** Bölge kimliğini okunur ada çevirir; tanınmazsa kimliği olduğu gibi verir. */
export function locationLabel(slug: string): string {
  return regionName(slug, AIRPORT_LABEL) ?? slug;
}

export function routeLabel(pickup: string, dropoff: string): string {
  return `${locationLabel(pickup)} → ${locationLabel(dropoff)}`;
}

export function vehicleLabel(vehicleType: string): string {
  const vehicle = findVehicle(vehicleType);
  return vehicle ? `${vehicle.name} (${vehicle.capacity.tr})` : vehicleType;
}

export function tripTypeLabel(tripType: "ONE_WAY" | "ROUND_TRIP"): string {
  return tripType === "ROUND_TRIP" ? "Gidiş-dönüş" : "Tek yön";
}

/**
 * "14.08.2026 15:30" biçimi.
 *
 * UTC üzerinden okunur: transfer saati kullanıcının girdiği yerel saattir ve
 * veritabanına o hâliyle yazılmıştır (bkz. app/actions/createBooking.ts).
 * Sunucunun saat dilimine göre kaydırmak, gösterilen saati bozardı.
 */
export function formatDateTime(value: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(value.getUTCDate())}.${pad(value.getUTCMonth() + 1)}.${value.getUTCFullYear()} ${pad(value.getUTCHours())}:${pad(value.getUTCMinutes())}`;
}

/** Kayıt/işlem zamanları — sunucu saat dilimiyle, saniyesiz. */
export function formatTimestamp(value: Date): string {
  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(value);
}

/** Prisma `Decimal` alanları string olarak gelir; sayıya çevirip biçimlendirir. */
export function moneyLabel(amount: unknown, currency: string): string {
  const value = Number(amount);
  const formatted = Number.isFinite(value)
    ? new Intl.NumberFormat("tr-TR").format(value)
    : String(amount);
  return `${formatted} ${currency}`;
}

/**
 * `Booking.extras` JSON alanını okunur satırlara çevirir.
 *
 * JSON içeriği veritabanından gelir ve şekli garanti değildir (katalog
 * zamanla değişebilir), bu yüzden savunmacı okunur.
 */
export function extrasLabels(extras: unknown): string[] {
  if (!Array.isArray(extras)) return [];

  return extras.flatMap((raw) => {
    const extra = raw as Partial<BookedExtra>;
    if (!extra || typeof extra.id !== "string") return [];

    const label = findExtra(extra.id)?.label.tr ?? extra.id;
    const quantity = typeof extra.quantity === "number" ? extra.quantity : 1;
    const total = typeof extra.totalPrice === "number" ? extra.totalPrice : null;

    return [`${label} × ${quantity}${total !== null ? ` — ${total} €` : ""}`];
  });
}
