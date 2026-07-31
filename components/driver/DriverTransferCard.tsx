"use client";

import { useState, useTransition } from "react";

import { updateDriverStatus } from "@/app/actions/updateDriverStatus";

export type DriverTransfer = {
  id: string;
  bookingCode: string;
  status: string;
  statusLabel: string;
  customerName: string;
  phone: string;
  route: string;
  dateTime: string;
  flightNumber: string | null;
  passengers: string;
  vehicle: string;
  dropoffAddress: string;
  notes: string | null;
};

/**
 * ŞOFÖRÜN GÖRDÜĞÜ TEK TRANSFER KARTI.
 *
 * Telefonda okunmak üzere tasarlandı: bilgiler tek sütun, telefon numarası
 * tıklanabilir. Şoför yolda ve tek eliyle bakıyor olabilir.
 *
 * MÜŞTERİ VERİSİ SINIRLIDIR: kartta e-posta, fiyat veya iç not YOKTUR.
 * Şoförün işini yapması için gereken asgari bilgi gösterilir.
 */
export function DriverTransferCard({
  transfer,
  readOnly = false,
}: {
  transfer: DriverTransfer;
  /** Geçmiş sekmesinde butonlar gizlenir. */
  readOnly?: boolean;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function update(status: "EN_ROUTE" | "COMPLETED") {
    setMessage(null);

    startTransition(async () => {
      const result = await updateDriverStatus({
        bookingId: transfer.id,
        status,
      });

      setMessage(result.message);
    });
  }

  return (
    <article className="rounded-sm border border-noir-700 bg-noir-900 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-display text-lg text-cream-50">
            {transfer.dateTime}
          </p>
          <p className="mt-1 text-sm text-gold-400">{transfer.route}</p>
        </div>

        <span className="rounded-full border border-noir-600 bg-noir-800 px-3 py-1 text-xs text-cream-300">
          {transfer.statusLabel}
        </span>
      </div>

      <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
        <Row label="Müşteri" value={transfer.customerName} />
        <Row
          label="Telefon"
          value={
            <a href={`tel:${transfer.phone.replace(/\s/g, "")}`} className="text-gold-400 underline-offset-4 hover:underline">
              {transfer.phone}
            </a>
          }
        />
        <Row label="Uçuş" value={transfer.flightNumber ?? "—"} />
        <Row label="Yolcu" value={transfer.passengers} />
        <Row label="Araç" value={transfer.vehicle} />
        <Row label="Kod" value={transfer.bookingCode} />
        <Row label="Adres" value={transfer.dropoffAddress} span />
        {transfer.notes ? (
          <Row label="Müşteri notu" value={transfer.notes} span />
        ) : null}
      </dl>

      {!readOnly ? (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => update("EN_ROUTE")}
            disabled={isPending || transfer.status === "EN_ROUTE"}
            className="rounded-sm border border-sky-400/50 px-4 py-2 text-sm text-sky-200 transition-colors hover:bg-sky-400/10 disabled:opacity-40"
          >
            Yolda
          </button>

          <button
            type="button"
            onClick={() => update("COMPLETED")}
            disabled={isPending}
            className="rounded-sm bg-gold-500 px-4 py-2 text-sm font-medium text-noir-950 transition-colors hover:bg-gold-400 disabled:opacity-40"
          >
            Tamamlandı
          </button>

          {message ? (
            <span role="status" className="text-xs text-cream-300">
              {message}
            </span>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}

function Row({
  label,
  value,
  span = false,
}: {
  label: string;
  value: React.ReactNode;
  span?: boolean;
}) {
  return (
    <div className={span ? "sm:col-span-2" : undefined}>
      <dt className="text-xs tracking-wider text-cream-500 uppercase">
        {label}
      </dt>
      <dd className="mt-0.5 text-cream-100">{value}</dd>
    </div>
  );
}
