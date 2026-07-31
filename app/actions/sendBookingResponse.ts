"use server";

import { revalidatePath } from "next/cache";

import { getBookingTeamFrom, sendEmail } from "@/lib/email/shell";
import { buildBookingResponseEmail } from "@/lib/email/templates/booking-response";
import { STAFF_ROLES, authorize } from "@/lib/auth/requireRole";
import { prisma } from "@/lib/prisma";
import {
  firstIssueMessage,
  sendBookingResponseSchema,
} from "@/lib/validations/admin";

/**
 * MÜŞTERİYE YANIT GÖNDERME.
 *
 * SIRA ÖNEMLİDİR: mesaj ÖNCE veritabanına yazılır, SONRA e-posta denenir.
 * Tersi olsaydı mail gidip kayıt düşmediğinde müşteri bir yanıt almış ama
 * panelde izi kalmamış olurdu.
 *
 * Mail hatası kaydı GEÇERSİZ KILMAZ; sonuç nesnesinde `emailDelivered: false`
 * olarak bildirilir ve panel bunu uyarı şeridiyle gösterir.
 *
 * GÜVENLİK: Server action'lar herkese açık HTTP uçlarıdır. proxy.ts rota
 * korumasından bağımsız olarak burada rol yeniden doğrulanır.
 */

export type SendResponseResult =
  | { ok: true; emailDelivered: boolean }
  | { ok: false; message: string };

export async function sendBookingResponse(
  input: unknown,
): Promise<SendResponseResult> {
  // --- Yetki ---------------------------------------------------------------
  const auth = await authorize(STAFF_ROLES);
  if (!auth.ok) return auth;

  const { session } = auth;

  // --- Doğrulama -----------------------------------------------------------
  const parsed = sendBookingResponseSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message: firstIssueMessage(parsed.error, "Mesaj geçersiz."),
    };
  }

  const { bookingId, message } = parsed.data;

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    select: { id: true, bookingCode: true, fullName: true, email: true },
  });

  if (!booking) return { ok: false, message: "Rezervasyon bulunamadı." };

  // --- 1. Kayıt ------------------------------------------------------------
  let responseId: string;

  try {
    const created = await prisma.bookingResponse.create({
      data: {
        bookingId: booking.id,
        sentById: session.sub,
        message,
      },
      select: { id: true },
    });
    responseId = created.id;
  } catch (error) {
    console.error("[sendBookingResponse] kayıt başarısız:", error);
    return { ok: false, message: "Mesaj kaydedilemedi. Lütfen tekrar deneyin." };
  }

  // Kim en son dokunduysa o görünsün.
  await prisma.booking.update({
    where: { id: booking.id },
    data: { handledById: session.sub },
  });

  // --- 2. E-posta ----------------------------------------------------------
  const mail = buildBookingResponseEmail({
    bookingCode: booking.bookingCode,
    customerName: booking.fullName,
    message,
  });

  // Hata fırlatmaz; başarısızlık `delivered: false` olarak döner ve mesaj
  // kaydı geçerli kalır (panelde "iletilmedi" uyarısıyla görünür).
  const { delivered } = await sendEmail({
    to: booking.email,
    from: getBookingTeamFrom(),
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
    context: "booking-response",
  });

  if (delivered) {
    await prisma.bookingResponse.update({
      where: { id: responseId },
      data: { emailDelivered: true },
    });
  }

  const emailDelivered = delivered;

  revalidatePath(`/admin/bookings/${booking.id}`);
  revalidatePath(`/super-admin/bookings/${booking.id}`);

  return { ok: true, emailDelivered };
}
