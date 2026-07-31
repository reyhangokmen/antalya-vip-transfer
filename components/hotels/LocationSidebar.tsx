"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { LOCATIONS } from "@/data/locations";
import { ChevronDownIcon } from "@/components/ui/Icons";

/**
 * Bölge listesi.
 *
 * Masaüstünde kendi içinde kaydırılabilen sabit yükseklikte bir kutu
 * (48 bölge var, sayfayı uzatmasın); mobilde açılır-kapanır bir panel —
 * dar ekranda otel listesinin 48 satır aşağıya itilmesi kabul edilemez.
 *
 * Seçim adres çubuğuna yazılır (`?region=lara`): sonuç paylaşılabilir ve
 * geri tuşu beklendiği gibi çalışır. Bölge değişince sayfa 1'e döner.
 */
export function LocationSidebar({
  heading,
  allLabel,
  toggleLabel,
  counts,
}: {
  heading: string;
  /** "Tüm bölgeler" seçeneği. */
  allLabel: string;
  /** Mobil açılır panelin buton metni. */
  toggleLabel: string;
  /** Bölge slug'ı → otel sayısı. */
  counts: Record<string, number>;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);

  const active = params.get("region");

  function select(region: string | null) {
    const next = new URLSearchParams(params.toString());

    if (region) next.set("region", region);
    else next.delete("region");

    // Bölge değişti: eski sayfa numarası artık anlamsız.
    next.delete("page");

    setOpen(false);
    // `scroll: false` — bölge seçimi liste başlığının yanındaki bir tıklama;
    // sayfanın en üste fırlaması kullanıcıyı bağlamdan koparıyordu.
    router.push(`${pathname}?${next.toString()}`, { scroll: false });
  }

  const list = (
    <ul className="flex flex-col">
      <li>
        <LocationButton
          label={allLabel}
          active={active === null}
          onSelect={() => select(null)}
        />
      </li>

      {LOCATIONS.map((location) => (
        <li key={location.slug}>
          <LocationButton
            label={location.name}
            count={counts[location.slug]}
            active={active === location.slug}
            onSelect={() => select(location.slug)}
          />
        </li>
      ))}
    </ul>
  );

  return (
    <aside className="lg:sticky lg:top-24">
      <h2 className="font-display text-xl text-cream-50">{heading}</h2>
      <div className="mt-2 h-px w-12 rule-gold" />

      {/* --- Mobil: açılır panel ------------------------------------------ */}
      <div className="mt-5 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="flex w-full items-center justify-between gap-3 rounded-sm border border-noir-600 bg-noir-800 px-4 py-3 text-sm text-cream-100"
        >
          {active
            ? (LOCATIONS.find((l) => l.slug === active)?.name ?? toggleLabel)
            : toggleLabel}
          <ChevronDownIcon
            aria-hidden="true"
            className={`size-4 shrink-0 text-gold-500 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>

        {open ? (
          <div className="mt-2 max-h-80 overflow-y-auto rounded-sm border border-noir-700 bg-noir-900 p-1">
            {list}
          </div>
        ) : null}
      </div>

      {/* --- Masaüstü: kendi içinde kaydırılan liste ---------------------- */}
      <div className="mt-5 hidden max-h-[600px] overflow-y-auto rounded-sm border border-noir-700 bg-noir-900 p-1 lg:block">
        {list}
      </div>
    </aside>
  );
}

function LocationButton({
  label,
  count,
  active,
  onSelect,
}: {
  label: string;
  count?: number;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={active ? "true" : undefined}
      className={`flex w-full items-center justify-between gap-3 rounded-sm px-3 py-2 text-left text-sm transition-colors ${
        active
          ? "bg-gold-500/10 text-gold-400"
          : "text-cream-300 hover:bg-noir-850 hover:text-cream-50"
      }`}
    >
      <span>{label}</span>
      {count !== undefined ? (
        <span className="shrink-0 text-xs text-cream-700">{count}</span>
      ) : null}
    </button>
  );
}
