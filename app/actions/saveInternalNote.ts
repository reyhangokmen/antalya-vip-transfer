"use server";

import { revalidatePath } from "next/cache";

import { STAFF_ROLES, authorize } from "@/lib/auth/requireRole";
import { prisma } from "@/lib/prisma";
import {
  firstIssueMessage,
  saveInternalNoteSchema,
} from "@/lib/validations/admin";

/**
 * İÇ NOT KAYDI.
 *
 * Bu alan YALNIZCA yöneticiler arasındadır: hiçbir müşteri ekranında
 * gösterilmez ve hiçbir e-postaya konmaz (bkz. prisma/schema.prisma →
 * Booking.internalNote).
 *
 * Not kaydetmek "işlem yapmak" sayılmaz, bu yüzden `handledById` bilerek
 * GÜNCELLENMEZ — o alan müşteriye dokunan eylemleri (yanıt, durum) izler.
 */

export type SaveNoteResult = { ok: true } | { ok: false; message: string };

export async function saveInternalNote(input: unknown): Promise<SaveNoteResult> {
  const auth = await authorize(STAFF_ROLES);
  if (!auth.ok) return auth;

  const parsed = saveInternalNoteSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: firstIssueMessage(parsed.error, "Not geçersiz."),
    };
  }

  try {
    await prisma.booking.update({
      where: { id: parsed.data.bookingId },
      // Boş metin notu SİLER (null); aksi halde boş bir dize kalırdı.
      data: { internalNote: parsed.data.note || null },
    });
  } catch (error) {
    console.error("[saveInternalNote] kayıt başarısız:", error);
    return { ok: false, message: "Not kaydedilemedi." };
  }

  revalidatePath(`/admin/bookings/${parsed.data.bookingId}`);
  revalidatePath(`/super-admin/bookings/${parsed.data.bookingId}`);

  return { ok: true };
}
