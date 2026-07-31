"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { authorize } from "@/lib/auth/requireRole";
import { prisma } from "@/lib/prisma";

/**
 * ŞOFÖRÜN KENDİ TRANSFERİNİN DURUMUNU GÜNCELLEMESİ.
 *
 * İKİ KAT KİLİT:
 *   1. Rol DRIVER olmalı,
 *   2. Kayıt GERÇEKTEN bu şoföre atanmış olmalı (`driverId === session.sub`).
 *
 * İkincisi olmadan, herhangi bir şoför başka bir şoförün transferinin
 * kimliğini yazarak onu "tamamlandı" işaretleyebilirdi. Kontrol sorgunun
 * İÇİNE konur — çekip sonra karşılaştırmak, araya bir `return` unutulduğunda
 * sessizce açık bırakır.
 *
 * ŞOFÖRÜN YAZABİLECEĞİ DURUMLAR SINIRLIDIR: yalnızca EN_ROUTE ve COMPLETED.
 * İptal ve onay sekreterliğin işidir; şoförün müşteriye mail tetikleyen bir
 * durumu değiştirmesi istenmiyor.
 */

const schema = z.object({
  bookingId: z
    .string()
    .trim()
    .min(1)
    .max(64)
    .regex(/^[A-Za-z0-9_-]+$/, "Rezervasyon kimliği geçersiz."),
  status: z.enum(["EN_ROUTE", "COMPLETED"], {
    message: "Geçersiz durum.",
  }),
});

export type DriverStatusResult =
  | { ok: true; message: string }
  | { ok: false; message: string };

export async function updateDriverStatus(
  input: unknown,
): Promise<DriverStatusResult> {
  const auth = await authorize(["DRIVER"]);
  if (!auth.ok) return auth;

  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Geçersiz istek.",
    };
  }

  const { bookingId, status } = parsed.data;

  // Sahiplik koşulu sorgunun içinde: başkasının kaydı hiç bulunmaz.
  const booking = await prisma.booking.findFirst({
    where: { id: bookingId, driverId: auth.session.sub },
    select: { id: true, status: true },
  });

  if (!booking) {
    // Var olmayan kayıt ile başkasının kaydı aynı cevabı alır.
    return { ok: false, message: "Transfer bulunamadı." };
  }

  if (booking.status === "CANCELLED") {
    return { ok: false, message: "İptal edilmiş bir transfer güncellenemez." };
  }

  try {
    await prisma.$transaction([
      prisma.booking.update({
        where: { id: booking.id },
        data: { status },
      }),
      // Denetim izi: sekreterlik kimin ne zaman değiştirdiğini görebilmeli.
      prisma.bookingStatusLog.create({
        data: {
          bookingId: booking.id,
          oldStatus: booking.status,
          newStatus: status,
          changedById: auth.session.sub,
        },
      }),
    ]);
  } catch (error) {
    console.error("[updateDriverStatus] güncelleme başarısız:", error);
    return { ok: false, message: "Durum güncellenemedi." };
  }

  revalidatePath("/driver/dashboard");
  revalidatePath(`/admin/bookings/${booking.id}`);
  revalidatePath("/admin/bookings");

  return {
    ok: true,
    message: status === "EN_ROUTE" ? "Yolda olarak işaretlendi." : "Tamamlandı.",
  };
}
