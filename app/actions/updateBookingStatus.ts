"use server";

import { revalidatePath } from "next/cache";

import { sendEmail } from "@/lib/email/shell";
import {
  buildBookingStatusEmail,
  type NotifiableStatus,
} from "@/lib/email/templates/booking-status";
import {
  formatDateTime,
  moneyLabel,
  routeLabel,
  vehicleLabel,
} from "@/lib/booking/format";
import { STAFF_ROLES, authorize } from "@/lib/auth/requireRole";
import { prisma } from "@/lib/prisma";
import { BOOKING_STATUSES } from "@/lib/booking/format";
import { updateBookingStatusSchema } from "@/lib/validations/admin";

/**
 * REZERVASYON DURUMU GÜNCELLEME.
 *
 * Yaptıkları:
 *   1. Yetki ve geçiş kuralı kontrolü,
 *   2. Booking.status + handledById güncellemesi ve BookingStatusLog kaydı
 *      TEK BİR TRANSACTION içinde (durum değişip günlüğün düşmemesi
 *      kabul edilemez — denetim izi kaybolur),
 *   3. Yalnızca CONFIRMED/CANCELLED için otomatik müşteri bildirimi.
 *
 * Otomatik bildirim, yöneticinin elle yazdığı yanıt akışından (
 * app/actions/sendBookingResponse.ts) TAMAMEN AYRIDIR; ikisi birbirini
 * tetiklemez.
 */

/**
 * KAPANMIŞ KAYIT KURALI.
 *
 * COMPLETED veya CANCELLED bir rezervasyon "kapanmış" sayılır ve PENDING'e
 * geri döndürülemez — PENDING "henüz kimse dokunmadı" demektir, kapanmış bir
 * kaydı oraya çekmek geçmişi yanlış anlatır.
 *
 * REVIEWING'e çekmek BİLİNÇLİ OLARAK serbesttir: yanlışlıkla iptal edilen bir
 * kaydı yönetici tekrar ele alabilmelidir.
 */
const CLOSED_STATUSES = ["COMPLETED", "CANCELLED"] as const;

export type UpdateStatusResult =
  | { ok: true; emailDelivered: boolean | null }
  | { ok: false; message: string };

export async function updateBookingStatus(
  input: unknown,
): Promise<UpdateStatusResult> {
  const auth = await authorize(STAFF_ROLES);
  if (!auth.ok) return auth;

  const { session } = auth;

  const parsed = updateBookingStatusSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Geçersiz durum değeri." };

  const { bookingId } = parsed.data;
  const newStatus = parsed.data.newStatus as (typeof BOOKING_STATUSES)[number];

  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking) return { ok: false, message: "Rezervasyon bulunamadı." };

  if (booking.status === newStatus) {
    return { ok: false, message: "Rezervasyon zaten bu durumda." };
  }

  // --- Geçiş kuralı --------------------------------------------------------
  const isClosed = (CLOSED_STATUSES as readonly string[]).includes(
    booking.status,
  );

  if (isClosed && newStatus === "PENDING") {
    return {
      ok: false,
      message:
        "Tamamlanmış/iptal edilmiş bir rezervasyonun durumu bu şekilde değiştirilemez.",
    };
  }

  // --- Güncelleme + günlük (atomik) ---------------------------------------
  try {
    await prisma.$transaction([
      prisma.booking.update({
        where: { id: booking.id },
        data: { status: newStatus, handledById: session.sub },
      }),
      prisma.bookingStatusLog.create({
        data: {
          bookingId: booking.id,
          oldStatus: booking.status,
          newStatus,
          changedById: session.sub,
        },
      }),
    ]);
  } catch (error) {
    console.error("[updateBookingStatus] güncelleme başarısız:", error);
    return { ok: false, message: "Durum güncellenemedi. Lütfen tekrar deneyin." };
  }

  // --- Otomatik bildirim (yalnızca CONFIRMED / CANCELLED) -----------------
  let emailDelivered: boolean | null = null;

  if (newStatus === "CONFIRMED" || newStatus === "CANCELLED") {
    const mail = buildBookingStatusEmail(newStatus as NotifiableStatus, {
      bookingCode: booking.bookingCode,
      customerName: booking.fullName,
      routeLabel: routeLabel(booking.pickupLocation, booking.dropoffLocation),
      dateTimeLabel: formatDateTime(booking.arrivalDateTime),
      vehicleLabel: vehicleLabel(booking.vehicleType),
      totalLabel: moneyLabel(booking.totalPrice, booking.currency),
    });

    /*
     * `sendEmail` hata FIRLATMAZ; başarısızlık `delivered: false` olarak
     * döner. Durum değişikliği ve günlük kaydı zaten yazıldı, mail hatası
     * onları geri almaz — panel yalnızca bir uyarı şeridi gösterir.
     */
    const result = await sendEmail({
      to: booking.email,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
      context: "booking-status",
    });

    emailDelivered = result.delivered;
  }

  revalidatePath(`/admin/bookings/${booking.id}`);
  revalidatePath(`/super-admin/bookings/${booking.id}`);
  revalidatePath("/admin/bookings");
  revalidatePath("/super-admin/bookings");

  return { ok: true, emailDelivered };
}
