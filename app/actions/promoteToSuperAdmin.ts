"use server";

import { revalidatePath } from "next/cache";

import { authorize } from "@/lib/auth/requireRole";
import { prisma } from "@/lib/prisma";
import { promoteToSuperAdminSchema } from "@/lib/validations/admin";

/**
 * BİR ADMIN'İ SUPER_ADMIN'E YÜKSELTME.
 *
 * SAVUNMA KATMANLARI (üçü de gerekli):
 *   1. proxy.ts — /super-admin altını yalnızca SUPER_ADMIN'e açar (iyimser),
 *   2. sayfanın kendisi — requireRole(["SUPER_ADMIN"]),
 *   3. BURASI — server action herkese açık bir HTTP ucudur; sayfa hiç
 *      açılmadan doğrudan çağrılabilir, bu yüzden rol burada TEKRAR
 *      doğrulanır (bkz. lib/auth/requireRole.ts).
 *
 * Yalnızca ADMIN rolündeki bir kullanıcı yükseltilebilir: CUSTOMER'ı
 * doğrudan SUPER_ADMIN yapmak, müşteri kapısından kayıt olan birinin tek
 * hamlede tüm sisteme erişmesi demek olurdu.
 */

export type PromoteResult =
  | { ok: true; email: string }
  | { ok: false; message: string };

export async function promoteToSuperAdmin(
  input: unknown,
): Promise<PromoteResult> {
  /*
   * ROL YÜKSELTMESİ YALNIZCA SUPER_ADMIN'E AÇIKTIR.
   *
   * ADMIN bilerek dışarıda: aksi hâlde herhangi bir yönetici kendi kimliğini
   * gönderip kendini SUPER_ADMIN yapabilir, yani rol hiyerarşisi anlamsız
   * hâle gelirdi. Yükseltmeyi yapan ile yükseltilen ayrı kişilerdir.
   */
  const auth = await authorize(["SUPER_ADMIN"]);
  if (!auth.ok) return auth;

  const parsed = promoteToSuperAdminSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Geçersiz kullanıcı." };

  const target = await prisma.user.findUnique({
    where: { id: parsed.data.userId },
    select: { id: true, email: true, role: true },
  });

  if (!target) return { ok: false, message: "Kullanıcı bulunamadı." };

  if (target.role !== "ADMIN") {
    return {
      ok: false,
      message:
        target.role === "SUPER_ADMIN"
          ? "Bu kullanıcı zaten süper yönetici."
          : "Yalnızca yönetici (ADMIN) rolündeki hesaplar yükseltilebilir.",
    };
  }

  try {
    await prisma.user.update({
      where: { id: target.id },
      data: { role: "SUPER_ADMIN" },
    });
  } catch (error) {
    console.error("[promoteToSuperAdmin] güncelleme başarısız:", error);
    return { ok: false, message: "Rol güncellenemedi." };
  }

  revalidatePath("/super-admin/staff");

  return { ok: true, email: target.email };
}
