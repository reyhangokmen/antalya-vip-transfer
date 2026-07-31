"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { STAFF_ROLES, authorize } from "@/lib/auth/requireRole";
import { formatDateTime } from "@/lib/booking/format";
import { prisma } from "@/lib/prisma";

/**
 * BİR TRANSFERE ŞOFÖR ATAMA (sekreterlik işi).
 *
 * ADMIN ve SUPER_ADMIN yapabilir; şoförün kendisi YAPAMAZ — kendine iş
 * atamak, sekreterliğin planlamasını dolanmak olurdu.
 */

/**
 * ÇAKIŞMA PENCERESİ.
 *
 * Aynı şoföre, mevcut bir transferinin ±2 saatinde ikinci bir iş verilemez.
 * Antalya Havalimanı'ndan uzak bölgelere (Kaş, Kalkan) gidiş-dönüş bu süreyi
 * rahat doldurur; daha dar bir pencere kâğıt üstünde mümkün ama sahada
 * imkânsız planlar üretirdi.
 */
const CONFLICT_WINDOW_HOURS = 2;

/**
 * Çakışma sayılMAYAN durumlar.
 *
 * İptal edilmiş bir iş şoförün vaktini işgal etmez. Tamamlanmış işler de
 * geçmişte kaldığı için engel değildir — geçmiş bir tarihe yeni atama
 * yapılıyorsa bu zaten operasyonel bir düzeltmedir.
 */
const INACTIVE_STATUSES = ["CANCELLED", "COMPLETED"] as const;

const schema = z.object({
  bookingId: z
    .string()
    .trim()
    .min(1)
    .max(64)
    .regex(/^[A-Za-z0-9_-]+$/, "Rezervasyon kimliği geçersiz."),
  /** Boş dize atamayı KALDIRIR. */
  driverId: z
    .string()
    .trim()
    .max(64)
    .regex(/^[A-Za-z0-9_-]*$/, "Şoför kimliği geçersiz."),
});

export type AssignDriverResult =
  | { ok: true; message: string }
  | { ok: false; message: string };

export async function assignDriver(input: unknown): Promise<AssignDriverResult> {
  const auth = await authorize(STAFF_ROLES.filter((role) => role !== "DRIVER"));
  if (!auth.ok) return auth;

  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Geçersiz atama.",
    };
  }

  const { bookingId, driverId } = parsed.data;

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    select: { id: true, arrivalDateTime: true },
  });

  if (!booking) return { ok: false, message: "Rezervasyon bulunamadı." };

  // --- Atamayı kaldırma ----------------------------------------------------
  if (driverId === "") {
    await prisma.booking.update({
      where: { id: booking.id },
      data: { driverId: null, driverAssignedAt: null },
    });

    revalidatePaths(booking.id);
    return { ok: true, message: "Şoför ataması kaldırıldı." };
  }

  /*
   * Hedefin gerçekten ONAYLI BİR ŞOFÖR olduğu doğrulanır. Sadece kimlik
   * kontrolü yapmak, gövdeye başka bir kullanıcının kimliğini yazarak
   * müşteri hesabını "şoför" olarak atamaya izin verirdi.
   */
  const driver = await prisma.user.findFirst({
    where: { id: driverId, role: "DRIVER", isApproved: true },
    select: { id: true, email: true },
  });

  if (!driver) {
    return { ok: false, message: "Geçerli bir şoför seçin." };
  }

  // --- Çakışma kontrolü ----------------------------------------------------
  const windowMs = CONFLICT_WINDOW_HOURS * 60 * 60 * 1000;
  const from = new Date(booking.arrivalDateTime.getTime() - windowMs);
  const to = new Date(booking.arrivalDateTime.getTime() + windowMs);

  const conflict = await prisma.booking.findFirst({
    where: {
      driverId: driver.id,
      // Kaydın kendisi çakışma sayılmaz (aynı şoför tekrar atanıyorsa).
      id: { not: booking.id },
      status: { notIn: [...INACTIVE_STATUSES] },
      arrivalDateTime: { gte: from, lte: to },
    },
    select: { bookingCode: true, arrivalDateTime: true },
  });

  if (conflict) {
    return {
      ok: false,
      message: `Bu şoförün ${formatDateTime(conflict.arrivalDateTime)} saatinde başka bir transferi var (${conflict.bookingCode}). ${CONFLICT_WINDOW_HOURS} saatlik aralıkta ikinci atama yapılamaz.`,
    };
  }

  try {
    await prisma.booking.update({
      where: { id: booking.id },
      data: { driverId: driver.id, driverAssignedAt: new Date() },
    });
  } catch (error) {
    console.error("[assignDriver] atama başarısız:", error);
    return { ok: false, message: "Şoför atanamadı." };
  }

  revalidatePaths(booking.id);

  return { ok: true, message: `${driver.email} atandı.` };
}

function revalidatePaths(bookingId: string): void {
  revalidatePath(`/admin/bookings/${bookingId}`);
  revalidatePath(`/super-admin/bookings/${bookingId}`);
  revalidatePath("/admin/bookings");
  revalidatePath("/super-admin/bookings");
  revalidatePath("/driver/dashboard");
}
