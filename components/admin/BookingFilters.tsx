"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { BOOKING_STATUSES, BOOKING_STATUS_LABELS } from "@/lib/booking/format";

/**
 * Liste filtreleri: durum, tarih aralığı ve arama.
 *
 * Filtreler URL'e yazılır (`?status=PENDING&search=ahmet`): sayfa sunucuda
 * yeniden render edilir, sonuç paylaşılabilir bir adres olur ve geri tuşu
 * beklendiği gibi çalışır.
 */
export function BookingFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const [search, setSearch] = useState(params.get("search") ?? "");

  /** Bir parametreyi günceller; filtre değişince sayfa 1'e döner. */
  function apply(changes: Record<string, string>) {
    const next = new URLSearchParams(params.toString());

    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }

    next.delete("page");
    router.push(`${pathname}?${next.toString()}`);
  }

  const inputClass =
    "w-full rounded-sm border border-noir-600 bg-noir-800 px-3 py-2 text-sm text-cream-50 outline-none transition-colors focus:border-gold-600";

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        apply({ search });
      }}
      className="grid gap-3 rounded-sm border border-noir-700 bg-noir-900 p-4 sm:grid-cols-2 lg:grid-cols-5"
    >
      <label className="flex flex-col gap-1.5">
        <span className="text-xs tracking-wider text-cream-500 uppercase">
          Durum
        </span>
        <select
          value={params.get("status") ?? ""}
          onChange={(event) => apply({ status: event.target.value })}
          className={inputClass}
        >
          <option value="">Tümü</option>
          {BOOKING_STATUSES.map((status) => (
            <option key={status} value={status}>
              {BOOKING_STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-xs tracking-wider text-cream-500 uppercase">
          Başlangıç
        </span>
        <input
          type="date"
          value={params.get("from") ?? ""}
          onChange={(event) => apply({ from: event.target.value })}
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-xs tracking-wider text-cream-500 uppercase">
          Bitiş
        </span>
        <input
          type="date"
          value={params.get("to") ?? ""}
          onChange={(event) => apply({ to: event.target.value })}
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-1.5 sm:col-span-2">
        <span className="text-xs tracking-wider text-cream-500 uppercase">
          Ara (kod, ad, e-posta)
        </span>
        <div className="flex gap-2">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="KE-7F3K9Q, Ahmet, ornek@mail.com"
            className={inputClass}
          />
          <button
            type="submit"
            className="shrink-0 rounded-sm bg-gold-500 px-4 py-2 text-sm font-medium text-noir-950 transition-colors hover:bg-gold-400"
          >
            Ara
          </button>
        </div>
      </label>
    </form>
  );
}
