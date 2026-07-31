"use client";

import { useState, useTransition } from "react";
import type { BookingStatus } from "@prisma/client";

import { updateBookingStatus } from "@/app/actions/updateBookingStatus";
import { BOOKING_STATUSES, BOOKING_STATUS_LABELS } from "@/lib/booking/format";

/**
 * Durum değiştirme formu.
 *
 * Geçiş kuralı ve otomatik bildirim mantığı SUNUCUDADIR
 * (app/actions/updateBookingStatus.ts); burada yalnızca sonucu gösteriyoruz.
 * Kuralı client'ta tekrarlamak, iki yerde ayrışma riski demek olurdu.
 */
export function StatusForm({
  bookingId,
  currentStatus,
}: {
  bookingId: string;
  currentStatus: BookingStatus;
}) {
  const [status, setStatus] = useState<BookingStatus>(currentStatus);
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    tone: "ok" | "warn" | "error";
    text: string;
  } | null>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    startTransition(async () => {
      const result = await updateBookingStatus({ bookingId, newStatus: status });

      if (!result.ok) {
        setFeedback({ tone: "error", text: result.message });
        setStatus(currentStatus); // Reddedildi: seçimi geri al.
        return;
      }

      if (result.emailDelivered === false) {
        setFeedback({
          tone: "warn",
          text: "Durum güncellendi, ancak bilgilendirme e-postası gönderilemedi.",
        });
        return;
      }

      setFeedback({
        tone: "ok",
        text:
          result.emailDelivered === true
            ? "Durum güncellendi ve müşteriye bilgilendirme e-postası gönderildi."
            : "Durum güncellendi.",
      });
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1.5">
        <span className="text-xs tracking-wider text-cream-500 uppercase">
          Rezervasyon durumu
        </span>
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value as BookingStatus)}
          className="w-full rounded-sm border border-noir-600 bg-noir-800 px-3 py-2 text-sm text-cream-50 outline-none focus:border-gold-600"
        >
          {BOOKING_STATUSES.map((value) => (
            <option key={value} value={value}>
              {BOOKING_STATUS_LABELS[value]}
            </option>
          ))}
        </select>
      </label>

      <p className="text-xs leading-relaxed text-cream-700">
        Onaylandı ve İptal durumlarında müşteriye otomatik bilgilendirme
        e-postası gider. Diğer durumlarda yalnızca iç kayıt tutulur.
      </p>

      <button
        type="submit"
        disabled={isPending || status === currentStatus}
        className="rounded-sm bg-gold-500 px-5 py-2.5 text-sm font-medium text-noir-950 transition-colors hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {isPending ? "Güncelleniyor…" : "Durumu Güncelle"}
      </button>

      {feedback ? <Feedback {...feedback} /> : null}
    </form>
  );
}

export function Feedback({
  tone,
  text,
}: {
  tone: "ok" | "warn" | "error";
  text: string;
}) {
  const styles = {
    ok: "border-success/40 bg-success-bg text-success",
    warn: "border-gold-600/40 bg-gold-500/10 text-gold-300",
    error: "border-danger/40 bg-danger-bg text-danger",
  } as const;

  return (
    <p
      role="status"
      className={`rounded-sm border px-3 py-2 text-xs leading-relaxed ${styles[tone]}`}
    >
      {text}
    </p>
  );
}
