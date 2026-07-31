import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/AdminShell";
import { PendingApprovals } from "@/components/admin/PendingApprovals";
import { PromoteButton } from "@/components/admin/PromoteButton";
import { formatTimestamp } from "@/lib/booking/format";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { requireRole } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Personel Yönetimi" };

/**
 * /super-admin/staff — YALNIZCA SUPER_ADMIN.
 *
 * Çalışan hesaplarını (SUPER_ADMIN + ADMIN) listeler ve bir ADMIN'i
 * SUPER_ADMIN'e yükseltmeyi sağlar.
 *
 * CUSTOMER rolü BİLEREK listelenmez: bu ekran çalışan yönetimi içindir ve
 * bir müşterinin tek tıkla yönetici yapılabilmesi istenmez.
 *
 * GÜVENLİK: Yükseltme işlemi üç katmanda korunur —
 *   1. proxy.ts (/super-admin önekini kapatır),
 *   2. buradaki requireRole,
 *   3. server action'ın kendi rol kontrolü
 *      (app/actions/promoteToSuperAdmin.ts).
 */
export default async function StaffPage() {
  const session = await requireRole(["SUPER_ADMIN"]);

  /*
   * ONAY BEKLEYENLER: rolü ne olursa olsun `isApproved: false` olan herkes.
   * Yeni çalışan kaydı CUSTOMER rolüyle açıldığı için role göre süzmek
   * onları listeden düşürürdü.
   */
  const pending = await prisma.user.findMany({
    where: { isApproved: false },
    select: { id: true, email: true, requestedRole: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });

  const staff = await prisma.user.findMany({
    where: { role: { in: ["SUPER_ADMIN", "ADMIN", "DRIVER"] }, isApproved: true },
    select: {
      id: true,
      email: true,
      role: true,
      firstName: true,
      lastName: true,
      createdAt: true,
    },
    // Süper yöneticiler üstte, sonra en yeni kayıtlar.
    orderBy: [{ role: "asc" }, { createdAt: "desc" }],
  });

  return (
    <AdminShell
      basePath="/super-admin"
      email={session.email}
      role={session.role}
      active="staff"
      title="Personel Yönetimi"
    >
      {/* --- Onay bekleyenler ------------------------------------------- */}
      <section className="mb-10">
        <h2 className="mb-2 font-display text-lg text-cream-50">
          Onay Bekleyenler
          {pending.length > 0 ? (
            <span className="ml-2 rounded-full bg-gold-500 px-2 py-0.5 text-xs font-medium text-noir-950">
              {pending.length}
            </span>
          ) : null}
        </h2>

        <p className="mb-4 max-w-2xl text-sm leading-relaxed text-cream-500">
          Kayıt formundan başvuran hesaplar burada bekler. Onaylanana kadar
          giriş yapamaz ve hiçbir rezervasyon göremezler.
        </p>

        <PendingApprovals
          users={pending.map((user) => ({
            id: user.id,
            email: user.email,
            requestedRole: user.requestedRole,
            createdAt: formatTimestamp(user.createdAt),
          }))}
        />
      </section>

      <h2 className="mb-2 font-display text-lg text-cream-50">
        Aktif Çalışanlar
      </h2>

      <p className="mb-6 max-w-2xl text-sm leading-relaxed text-cream-500">
        Onaylanmış çalışan hesapları. Bir yöneticiyi süper yöneticiye
        yükseltmek yetkisini kalıcı olarak artırır; yeni yetki, kullanıcı
        yeniden giriş yaptığında etkili olur.
      </p>

      <div className="overflow-x-auto rounded-sm border border-noir-700">
        <table className="w-full min-w-3xl border-collapse text-sm">
          <thead>
            <tr className="bg-noir-800 text-left text-xs tracking-wider text-cream-500 uppercase">
              <th className="px-4 py-3 font-medium">E-posta</th>
              <th className="px-4 py-3 font-medium">Ad Soyad</th>
              <th className="px-4 py-3 font-medium">Rol</th>
              <th className="px-4 py-3 font-medium">Kayıt tarihi</th>
              <th className="px-4 py-3 font-medium text-right">İşlem</th>
            </tr>
          </thead>

          <tbody>
            {staff.map((user) => {
              const isSelf = user.id === session.sub;
              const fullName =
                [user.firstName, user.lastName].filter(Boolean).join(" ") || "—";

              return (
                <tr
                  key={user.id}
                  className="border-t border-noir-800 bg-noir-900"
                >
                  <td className="px-4 py-3 break-all text-cream-100">
                    {user.email}
                    {isSelf ? (
                      <span className="ml-2 text-xs text-gold-500">(siz)</span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 text-cream-300">{fullName}</td>

                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full border px-3 py-1 text-xs ${
                        user.role === "SUPER_ADMIN"
                          ? "border-gold-600/50 bg-gold-500/10 text-gold-400"
                          : "border-noir-600 bg-noir-800 text-cream-300"
                      }`}
                    >
                      {ROLE_LABELS[user.role]}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-xs text-cream-500">
                    {formatTimestamp(user.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end">
                      {user.role === "ADMIN" ? (
                        <PromoteButton userId={user.id} email={user.email} />
                      ) : (
                        <span className="text-xs text-cream-700">—</span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {staff.length === 0 ? (
        <p className="mt-4 text-sm text-cream-500">
          Henüz çalışan hesabı yok.
        </p>
      ) : null}
    </AdminShell>
  );
}
