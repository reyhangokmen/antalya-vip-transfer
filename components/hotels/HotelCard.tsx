import Link from "next/link";

import { findLocation } from "@/data/locations";
import type { Hotel } from "@/data/hotels";
import { ArrowRightIcon } from "@/components/ui/Icons";

/**
 * Tek otel kartı.
 *
 * Otelin DETAY SAYFASINA gider (/tr/hoteltransfer/<slug>). Rezervasyon
 * butonu orada; ziyaretçi önce transferin nasıl işlediğini okuyup sonra
 * karar versin.
 */
export function HotelCard({
  hotel,
  href,
  regionFallback,
}: {
  hotel: Hotel;
  /** Otelin detay sayfası (dile göre üretilir). */
  href: string;
  /** Bölge tanınmazsa gösterilecek metin. */
  regionFallback: string;
}) {
  const location = findLocation(hotel.region);

  return (
    <Link
      href={href}
      className="group flex h-full flex-col justify-between gap-4 rounded-sm border border-noir-700 bg-noir-900 p-5 transition-colors hover:border-gold-600/70 hover:bg-noir-850"
    >
      <div>
        <h3 className="text-base leading-snug text-cream-100 transition-colors group-hover:text-cream-50">
          {hotel.name}
        </h3>
        <p className="mt-1.5 text-xs text-cream-500">
          {location?.name ?? regionFallback}
        </p>
      </div>

      <ArrowRightIcon className="size-4 shrink-0 text-gold-600 transition-transform group-hover:translate-x-1" />
    </Link>
  );
}
