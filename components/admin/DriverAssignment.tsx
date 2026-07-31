"use client";

import { useState, useTransition } from "react";

import { assignDriver } from "@/app/actions/assignDriver";

export type DriverOption = { id: string; label: string };

/**
 * ŞOFÖR ATAMA — rezervasyon detayında.
 *
 * Çakışma kontrolü SUNUCUDA yapılır (bkz. app/actions/assignDriver.ts); bu
 * bileşen yalnızca sonucu gösterir. Client tarafında da kontrol etmek, iki
 * ayrı doğruluk kaynağı yaratır ve iki sekmede aynı anda atama yapıldığında
 * yanılırdı.
 */
export function DriverAssignment({
  bookingId,
  drivers,
  currentDriverId,
  assignedAtLabel,
}: {
  bookingId: string;
  drivers: DriverOption[];
  currentDriverId: string | null;
  assignedAtLabel: string | null;
}) {
  const [selected, setSelected] = useState(currentDriverId ?? "");
  const [saved, setSaved] = useState(currentDriverId ?? "");
  const [result, setResult] = useState<
    { ok: boolean; message: string } | null
  >(null);
  const [isPending, startTransition] = useTransition();

  function handleSave() {
    setResult(null);

    startTransition(async () => {
      const response = await assignDriver({ bookingId, driverId: selected });

      setResult(response);
      if (response.ok) setSaved(selected);
    });
  }

  return (
    <div className="rounded-sm border border-noir-700 bg-noir-850 p-5">
      <h3 className="font-display text-base text-cream-50">Şoför Ataması</h3>

      {drivers.length === 0 ? (
        <p className="mt-3 text-sm text-cream-500">
          Sistemde onaylı şoför yok. Önce süper yöneticinin bir şoför hesabını
          onaylaması gerekiyor.
        </p>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <select
              value={selected}
              onChange={(event) => setSelected(event.target.value)}
              disabled={isPending}
              aria-label="Şoför seçin"
              className="min-w-56 rounded-sm border border-noir-600 bg-noir-800 px-3 py-2 text-sm text-cream-100"
            >
              <option value="">— Atama yok —</option>
              {drivers.map((driver) => (
                <option key={driver.id} value={driver.id}>
                  {driver.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleSave}
              disabled={isPending || selected === saved}
              className="rounded-sm bg-gold-500 px-4 py-2 text-sm font-medium text-noir-950 transition-colors hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isPending ? "Kaydediliyor…" : "Ata"}
            </button>
          </div>

          {assignedAtLabel && saved ? (
            <p className="mt-3 text-xs text-cream-500">
              Atama tarihi: {assignedAtLabel}
            </p>
          ) : null}

          {result ? (
            <p
              role="alert"
              className={`mt-3 rounded-sm border px-4 py-3 text-sm ${
                result.ok
                  ? "border-success/40 bg-success-bg text-success"
                  : "border-danger/40 bg-danger-bg text-danger"
              }`}
            >
              {result.message}
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}
