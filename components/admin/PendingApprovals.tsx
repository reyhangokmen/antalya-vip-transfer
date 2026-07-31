"use client";

import { useState, useTransition } from "react";

import { reviewStaffRequest } from "@/app/actions/reviewStaffRequest";
import { ROLE_LABELS, type RequestableRole } from "@/lib/auth/roles";

export type PendingUser = {
  id: string;
  email: string;
  requestedRole: string | null;
  createdAt: string;
};

/**
 * ONAY BEKLEYEN ÇALIŞAN KAYITLARI.
 *
 * Her satırda süper yönetici verilecek rolü SEÇER — kullanıcının talebi
 * yalnızca ön seçili gelir, bağlayıcı değildir. "Şoför" diye başvuran birine
 * sekreterlik verilebilir; kararı veren onaylayandır.
 *
 * Reddetme kaydı SİLER, bu yüzden onay ister.
 */
export function PendingApprovals({ users }: { users: PendingUser[] }) {
  if (users.length === 0) {
    return (
      <p className="rounded-sm border border-noir-700 bg-noir-850 px-5 py-4 text-sm text-cream-500">
        Onay bekleyen kayıt yok.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-sm border border-gold-600/40">
      <table className="w-full min-w-3xl border-collapse text-sm">
        <thead>
          <tr className="bg-gold-500/10 text-left text-xs tracking-wider text-gold-300 uppercase">
            <th className="px-4 py-3 font-medium">E-posta</th>
            <th className="px-4 py-3 font-medium">Talep edilen</th>
            <th className="px-4 py-3 font-medium">Başvuru tarihi</th>
            <th className="px-4 py-3 font-medium text-right">Karar</th>
          </tr>
        </thead>

        <tbody>
          {users.map((user) => (
            <PendingRow key={user.id} user={user} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PendingRow({ user }: { user: PendingUser }) {
  const [role, setRole] = useState<RequestableRole>(
    user.requestedRole === "ADMIN" || user.requestedRole === "DRIVER"
      ? user.requestedRole
      : "DRIVER",
  );
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function decide(action: "approve" | "reject") {
    if (
      action === "reject" &&
      !confirm(`${user.email} reddedilecek ve kaydı silinecek. Emin misiniz?`)
    ) {
      return;
    }

    startTransition(async () => {
      const result = await reviewStaffRequest({
        userId: user.id,
        decision: action === "approve" ? { action, role } : { action },
      });

      setMessage(result.message);
    });
  }

  return (
    <tr className="border-t border-noir-800 bg-noir-900">
      <td className="px-4 py-3 break-all text-cream-100">{user.email}</td>

      <td className="px-4 py-3 text-cream-300">
        {user.requestedRole
          ? ROLE_LABELS[user.requestedRole as RequestableRole]
          : "—"}
      </td>

      <td className="px-4 py-3 whitespace-nowrap text-xs text-cream-500">
        {user.createdAt}
      </td>

      <td className="px-4 py-3">
        <div className="flex flex-wrap items-center justify-end gap-2">
          {message ? (
            <span role="status" className="text-xs text-gold-300">
              {message}
            </span>
          ) : (
            <>
              <select
                value={role}
                onChange={(event) =>
                  setRole(event.target.value as RequestableRole)
                }
                disabled={isPending}
                aria-label={`${user.email} için verilecek rol`}
                className="rounded-sm border border-noir-600 bg-noir-800 px-3 py-1.5 text-xs text-cream-100"
              >
                <option value="ADMIN">{ROLE_LABELS.ADMIN}</option>
                <option value="DRIVER">{ROLE_LABELS.DRIVER}</option>
              </select>

              <button
                type="button"
                onClick={() => decide("approve")}
                disabled={isPending}
                className="rounded-sm bg-gold-500 px-3 py-1.5 text-xs font-medium text-noir-950 transition-colors hover:bg-gold-400 disabled:opacity-40"
              >
                Onayla
              </button>

              <button
                type="button"
                onClick={() => decide("reject")}
                disabled={isPending}
                className="rounded-sm border border-danger/50 px-3 py-1.5 text-xs text-danger transition-colors hover:bg-danger-bg disabled:opacity-40"
              >
                Reddet
              </button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
}
