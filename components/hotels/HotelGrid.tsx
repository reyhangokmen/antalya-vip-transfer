import { HotelCard } from "@/components/hotels/HotelCard";
import type { Hotel } from "@/data/hotels";

/**
 * Otel kartları ızgarası.
 *
 * Masaüstünde 3, tablette 2, mobilde 1 sütun. Kartlar `h-full` ile aynı
 * yükseklikte durur; otel adları farklı uzunlukta olduğu için hizasız
 * görünmesinler.
 */
export function HotelGrid({
  hotels,
  hrefFor,
  emptyMessage,
  regionFallback,
}: {
  hotels: readonly Hotel[];
  /** Otelin detay sayfası adresini üretir. */
  hrefFor: (hotel: Hotel) => string;
  emptyMessage: string;
  regionFallback: string;
}) {
  if (hotels.length === 0) {
    return (
      <p className="rounded-sm border border-noir-700 bg-noir-900 px-6 py-16 text-center text-sm text-cream-500">
        {emptyMessage}
      </p>
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {hotels.map((hotel) => (
        <li key={hotel.id}>
          <HotelCard
            hotel={hotel}
            href={hrefFor(hotel)}
            regionFallback={regionFallback}
          />
        </li>
      ))}
    </ul>
  );
}
