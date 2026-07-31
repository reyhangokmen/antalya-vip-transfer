import type { BookingStatus } from "@prisma/client";

import { BOOKING_STATUS_LABELS, formatTimestamp } from "@/lib/booking/format";

export type StatusLogEntry = {
  id: string;
  oldStatus: BookingStatus | null;
  newStatus: BookingStatus;
  changedAt: Date;
  changedBy: { email: string };
};

/**
 * Durum değişikliği geçmişi — denetim izi.
 *
 * En yeni kayıt en üstte. `oldStatus` yalnızca ilk kayıtta boş olabilir
 * (rezervasyon oluşturulduğunda öncesi yoktur).
 */
export function StatusHistoryLog({
  entries,
}: {
  entries: readonly StatusLogEntry[];
}) {
  if (entries.length === 0) {
    return (
      <p className="text-sm text-cream-500">
        Henüz durum değişikliği yapılmadı.
      </p>
    );
  }

  return (
    <ol className="flex flex-col gap-3">
      {entries.map((entry) => (
        <li
          key={entry.id}
          className="border-l-2 border-noir-700 pl-4 text-sm text-cream-300"
        >
          <p>
            <span className="text-cream-100">{entry.changedBy.email}</span>
            {entry.oldStatus ? (
              <>
                {" — "}
                <span className="text-cream-500">
                  {BOOKING_STATUS_LABELS[entry.oldStatus]}
                </span>
                {" → "}
              </>
            ) : (
              " — "
            )}
            <span className="text-gold-400">
              {BOOKING_STATUS_LABELS[entry.newStatus]}
            </span>
          </p>
          <p className="mt-0.5 text-xs text-cream-700">
            {formatTimestamp(entry.changedAt)}
          </p>
        </li>
      ))}
    </ol>
  );
}

export type ResponseEntry = {
  id: string;
  message: string;
  sentAt: Date;
  emailDelivered: boolean;
  sentBy: { email: string };
};

/** Müşteriye gönderilen yanıtların kronolojik listesi (en yeni üstte). */
export function ResponseHistory({
  entries,
}: {
  entries: readonly ResponseEntry[];
}) {
  if (entries.length === 0) {
    return (
      <p className="text-sm text-cream-500">
        Müşteriye henüz yanıt gönderilmedi.
      </p>
    );
  }

  return (
    <ol className="flex flex-col gap-4">
      {entries.map((entry) => (
        <li
          key={entry.id}
          className="rounded-sm border border-noir-700 bg-noir-900 p-4"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-sm text-cream-100">{entry.sentBy.email}</span>
            <span className="text-xs text-cream-700">
              {formatTimestamp(entry.sentAt)}
            </span>
          </div>

          {/* Mesaj çok satırlı olabilir; girilen biçim korunur. */}
          <p className="mt-3 text-sm leading-relaxed whitespace-pre-wrap text-cream-300">
            {entry.message}
          </p>

          {!entry.emailDelivered ? (
            <p className="mt-3 rounded-sm border border-danger/40 bg-danger-bg px-3 py-2 text-xs text-danger">
              Bu mesaj kaydedildi ancak e-posta olarak gönderilemedi.
            </p>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
