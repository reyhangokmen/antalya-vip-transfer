import "server-only";

import { notFound } from "next/navigation";

import { requireRole } from "@/lib/auth/requireRole";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

/**
 * MÜŞTERİNİN KENDİ REZERVASYONLARI — IDOR KORUMALI ERİŞİM KATMANI.
 *
 * TEHDİT (IDOR / Insecure Direct Object Reference): rezervasyon kimliği
 * adresten gelir. Sorgu yalnızca `where: { id }` ile yazılırsa, oturumu olan
 * HERHANGİ bir müşteri kimliği değiştirerek BAŞKASININ rezervasyonunu —
 * adını, telefonunu, uçuş numarasını, adresini — okuyabilir.
 *
 * KURAL: müşteri tarafında rezervasyon sorgusu ASLA doğrudan yazılmaz, bu
 * dosyadaki fonksiyonlar üzerinden yapılır. Sahiplik filtresi sorgunun
 * KENDİSİNE gömülüdür; çağıran tarafın kontrol etmeyi unutması mümkün değil.
 *
 * Şu an /customer/dashboard bir yer tutucu ve rezervasyon listelemiyor. Bu
 * katman o sayfa gerçek veriyle doldurulduğunda hazır olsun diye önden
 * yazıldı — sorgu ilk kez yazıldığında filtrenin unutulması en olası hatadır.
 */

/**
 * Müşteri ekranlarında gösterilen alanlar.
 *
 * `internalNote` BİLEREK YOK: o alan yalnızca yöneticiler arasındadır ve
 * hiçbir müşteri ekranına veya e-postasına konmaz (bkz. prisma/schema.prisma).
 * `handledBy` de yok — hangi çalışanın ilgilendiği müşteriyi ilgilendirmez.
 */
export const CUSTOMER_BOOKING_SELECT = {
  id: true,
  bookingCode: true,
  pickupLocation: true,
  dropoffLocation: true,
  dropoffAddress: true,
  arrivalDateTime: true,
  adultCount: true,
  childCount: true,
  vehicleType: true,
  tripType: true,
  flightNumber: true,
  basePrice: true,
  totalPrice: true,
  currency: true,
  status: true,
  createdAt: true,
} satisfies Prisma.BookingSelect;

/** Oturumdaki müşterinin tüm rezervasyonları, yeniden eskiye. */
export async function listMyBookings() {
  const session = await requireRole(["CUSTOMER"]);

  return prisma.booking.findMany({
    // Sahiplik filtresi sorgunun içinde — çağıran taraf atlayamaz.
    where: { customerId: session.sub },
    orderBy: { createdAt: "desc" },
    select: CUSTOMER_BOOKING_SELECT,
  });
}

/**
 * Tek bir rezervasyonun detayı — yalnızca sahibi için.
 *
 * BAŞKASINA AİT KAYIT İLE HİÇ VAR OLMAYAN KAYIT AYNI CEVABI ALIR: ikisi de
 * 404. "Yetkiniz yok" demek, o kimlikte bir rezervasyonun VAR OLDUĞUNU
 * doğrulardı; saldırgan kimlik uzayını tarayarak hangi kayıtların gerçek
 * olduğunu haritalayabilirdi.
 *
 * Sahiplik kontrolü `where` içinde yapılır, kaydı çekip SONRA karşılaştırmak
 * yerine — böylece başkasının verisi bir an bile belleğe alınmaz.
 */
export async function getMyBookingOrNotFound(bookingId: string) {
  const session = await requireRole(["CUSTOMER"]);

  const booking = await prisma.booking.findFirst({
    where: { id: bookingId, customerId: session.sub },
    select: CUSTOMER_BOOKING_SELECT,
  });

  if (!booking) notFound();

  return booking;
}
