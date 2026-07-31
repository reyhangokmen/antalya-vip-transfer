"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { REQUESTABLE_ROLES } from "@/lib/auth/roles";
import { authorize } from "@/lib/auth/requireRole";
import { prisma } from "@/lib/prisma";

/**
 * ÇALIŞAN KAYIT TALEBİNİ ONAYLA / REDDET.
 *
 * YALNIZCA SUPER_ADMIN. Bu action sistemdeki TEK yetki verme noktasıdır:
 * kayıt formu rol yazamaz, yalnızca talep oluşturur. Bu ayrım olmasaydı
 * /register herkese açık bir yetki dağıtım ucu olurdu.
 *
 * ONAY: hesabın `role`'ü buradan yazılır ve `isApproved` true olur.
 * RET  : hesap SİLİNİR. Yarım kalmış kayıtları veritabanında tutmanın bir
 *        değeri yok; kişi isterse yeniden başvurabilir. Silme, ilişkili
 *        hiçbir veriye dokunmaz çünkü onaysız bir hesabın rezervasyonu,
 *        yanıtı veya günlüğü olamaz (giriş bile yapamamıştır).
 */

const schema = z.object({
  userId: z
    .string()
    .trim()
    .min(1)
    .max(64)
    .regex(/^[A-Za-z0-9_-]+$/, "Kullanıcı kimliği geçersiz."),
  decision: z.discriminatedUnion("action", [
    z.object({
      action: z.literal("approve"),
      /**
       * Verilecek rol SÜPER YÖNETİCİDEN gelir, kullanıcının talebinden DEĞİL.
       * Talep yalnızca bir öneridir; onaylayan başka bir rol seçebilir.
       */
      role: z.enum(REQUESTABLE_ROLES),
    }),
    z.object({ action: z.literal("reject") }),
  ]),
});

export type ReviewResult =
  | { ok: true; message: string }
  | { ok: false; message: string };

export async function reviewStaffRequest(
  input: unknown,
): Promise<ReviewResult> {
  const auth = await authorize(["SUPER_ADMIN"]);
  if (!auth.ok) return auth;

  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Geçersiz istek.",
    };
  }

  const { userId, decision } = parsed.data;

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, isApproved: true },
  });

  if (!target) return { ok: false, message: "Kullanıcı bulunamadı." };

  /*
   * ZATEN ONAYLI HESAP BU AKIŞTAN GEÇMEZ. Aksi hâlde bu action, mevcut bir
   * yöneticinin rolünü sessizce değiştirebilecek ikinci bir kapı olurdu —
   * rol değişikliği için ayrı ve amacı belli bir işlem var
   * (app/actions/promoteToSuperAdmin.ts).
   */
  if (target.isApproved) {
    return { ok: false, message: "Bu hesap zaten onaylanmış." };
  }

  try {
    if (decision.action === "approve") {
      await prisma.user.update({
        where: { id: target.id },
        data: {
          role: decision.role,
          isApproved: true,
          // Talep karşılandı; alanı boşaltıp listeyi temiz tutuyoruz.
          requestedRole: null,
        },
      });
    } else {
      await prisma.user.delete({ where: { id: target.id } });
    }
  } catch (error) {
    console.error("[reviewStaffRequest] işlem başarısız:", error);
    return { ok: false, message: "İşlem tamamlanamadı." };
  }

  revalidatePath("/super-admin/staff");

  return {
    ok: true,
    message:
      decision.action === "approve"
        ? `${target.email} onaylandı.`
        : `${target.email} reddedildi ve kaydı silindi.`,
  };
}
