"use server";

import { Prisma } from "@prisma/client";

import { buildBookedExtras, findExtra } from "@/data/extras";
import { findVehicle } from "@/data/vehicles";
import { getSession } from "@/lib/auth/session";
import { generateBookingCode } from "@/lib/booking/code";
import { sendBookingEmails } from "@/lib/booking/email";
import { calculatePrice } from "@/lib/booking/pricing";
import { prisma } from "@/lib/prisma";
import {
  RATE_LIMITED_MESSAGE,
  checkRateLimit,
  getClientIpFromHeaders,
} from "@/lib/rate-limit";
import { regionName } from "@/lib/regions";
import {
  bookingRefinements,
  type BookingActionResult,
} from "@/lib/validations/booking";

/**
 * REZERVASYON OLUŞTURMA — SERVER ACTION.
 *
 * GÜVENLİK NOTU: Bir server action herkese açık bir HTTP ucudur. Tarayıcıdaki
 * sihirbaz atlanarak doğrudan çağrılabilir. Bu yüzden burada:
 *   • gövde AYNI zod şemasıyla baştan doğrulanır (client doğrulamasına
 *     güvenilmez),
 *   • FİYAT CLIENT'TAN ALINMAZ, sunucuda yeniden hesaplanır. Aksi hâlde
 *     isteyen "totalPrice: 1" gönderip 1 €'ya transfer ayırtabilirdi.
 *
 * Rezervasyon kaydı tek bir transaction içinde oluşturulur; benzersiz kod
 * çakışırsa (ihtimal düşük ama sıfır değil) sınırlı sayıda yeniden denenir.
 */

/** Aynı kodun ikinci kez üretilmesi hâlinde kaç kez yeniden denenecek. */
const MAX_CODE_ATTEMPTS = 5;

export async function createBooking(
  input: unknown,
): Promise<BookingActionResult> {
  /*
   * --- 0. Hız sınırı --------------------------------------------------------
   *
   * BU ACTION BİLEREK OTURUM İSTEMEZ: misafir rezervasyonu ürünün temel
   * akışıdır, buraya `requireRole` koymak işleyen bir işi kapatırdı. Kimlik
   * doğrulaması olmayan bir yazma ucu olduğu için koruma hız sınırıdır:
   * aynı IP'den dakikada en fazla 3 rezervasyon.
   *
   * Sınır DOĞRULAMADAN ÖNCE uygulanır — aksi hâlde saldırgan geçersiz
   * gövdelerle zod'u ve veritabanı sorgularını bedavaya çalıştırabilirdi.
   */
  const rateLimit = await checkRateLimit({
    key: `create-booking:${await getClientIpFromHeaders()}`,
    limit: 3,
    windowSeconds: 60,
  });

  if (!rateLimit.success) {
    return { ok: false, message: RATE_LIMITED_MESSAGE };
  }

  // --- 1. Doğrulama ---------------------------------------------------------
  const parsed = bookingRefinements.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Lütfen işaretli alanları kontrol edin.",
    };
  }

  const data = parsed.data;

  // --- 2. Fiyat (sunucuda hesaplanır) --------------------------------------
  const price = calculatePrice({
    pickupLocation: data.pickupLocation,
    dropoffLocation: data.dropoffLocation,
    vehicleType: data.vehicleType,
    tripType: data.tripType,
    extras: data.extras,
  });

  if (!price) {
    // Fiyatlandırılamayan rota: sözleşme kaydı tutarsız olurdu.
    return {
      ok: false,
      message:
        "Bu rota için otomatik fiyat hesaplanamadı. Lütfen bizimle iletişime geçin.",
    };
  }

  // --- 3. Oturum (varsa rezervasyonu kullanıcıya bağla) --------------------
  // Oturum ZORUNLU DEĞİLDİR: misafir olarak da rezervasyon yapılabilir.
  const session = await getSession();
  const customerId = session?.role === "CUSTOMER" ? session.sub : null;

  // --- 4. Kayıt -------------------------------------------------------------
  const bookedExtras = buildBookedExtras(data.extras);
  const phone = `${data.phoneDialCode} ${data.phoneNumber}`.trim();

  let bookingCode = "";

  try {
    for (let attempt = 1; attempt <= MAX_CODE_ATTEMPTS; attempt += 1) {
      const candidate = generateBookingCode();

      try {
        await prisma.booking.create({
          data: {
            bookingCode: candidate,
            customerId,
            pickupLocation: data.pickupLocation,
            dropoffLocation: data.dropoffLocation,
            adultCount: data.adultCount,
            childCount: data.childCount,
            currency: data.currency,
            vehicleType: data.vehicleType,
            tripType: data.tripType,
            fullName: data.fullName,
            email: data.email,
            phone,
            notes: data.notes || null,
            arrivalDateTime: new Date(data.arrivalDateTime),
            flightNumber: data.flightNumber || null,
            airlineOrDescription: data.airlineOrDescription || null,
            dropoffAddress: data.dropoffAddress,
            extras: bookedExtras.length > 0 ? bookedExtras : Prisma.JsonNull,
            basePrice: new Prisma.Decimal(price.basePrice),
            totalPrice: new Prisma.Decimal(price.totalPrice),
          },
        });

        bookingCode = candidate;
        break;
      } catch (error) {
        // P2002 = unique kısıtı ihlali. Yalnızca kod çakışmasıysa yeniden dene.
        const isCodeCollision =
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === "P2002";

        if (!isCodeCollision || attempt === MAX_CODE_ATTEMPTS) throw error;
      }
    }
  } catch (error) {
    console.error("[createBooking] kayıt başarısız:", error);
    return {
      ok: false,
      message:
        "Rezervasyon kaydedilemedi. Lütfen birkaç dakika sonra tekrar deneyin.",
    };
  }

  // --- 5. Bilgilendirme mailleri -------------------------------------------
  // Mail hatası rezervasyonu GEÇERSİZ KILMAZ: kayıt zaten veritabanında ve
  // ofis panelden görebiliyor. Kullanıcıya hata göstermek yerine loglanır.
  try {
    const vehicle = findVehicle(data.vehicleType);

    await sendBookingEmails({
      bookingCode,
      fullName: data.fullName,
      email: data.email,
      phone,
      // Maillerde Türkçe adlar kullanılır: alıcı ofis ekibi ve müşteri.
      pickupLabel: regionName(data.pickupLocation, "Antalya Havalimanı") ?? data.pickupLocation,
      dropoffLabel:
        regionName(data.dropoffLocation, "Antalya Havalimanı") ?? data.dropoffLocation,
      vehicleLabel: vehicle ? `${vehicle.name} (${vehicle.capacity.tr})` : data.vehicleType,
      tripTypeLabel: data.tripType === "ROUND_TRIP" ? "Gidiş-dönüş" : "Tek yön",
      adultCount: data.adultCount,
      childCount: data.childCount,
      arrivalDateTime: new Date(data.arrivalDateTime),
      flightNumber: data.flightNumber || undefined,
      dropoffAddress: data.dropoffAddress,
      notes: data.notes || undefined,
      extras: bookedExtras.map((extra) => ({
        label: findExtra(extra.id)?.label.tr ?? extra.id,
        quantity: extra.quantity,
        totalPrice: extra.totalPrice,
      })),
      basePrice: price.basePrice,
      totalPrice: price.totalPrice,
      currency: data.currency,
    });
  } catch (error) {
    console.error("[createBooking] mail gönderimi başarısız:", error);
  }

  return { ok: true, bookingCode };
}
