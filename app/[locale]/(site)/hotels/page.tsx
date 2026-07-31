import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { HotelGrid } from "@/components/hotels/HotelGrid";
import { HotelPagination } from "@/components/hotels/HotelPagination";
import { HotelSearchBar } from "@/components/hotels/HotelSearchBar";
import { LocationSidebar } from "@/components/hotels/LocationSidebar";
import { hasLocale, pathFor } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { t } from "@/lib/i18n/format";
import { countHotelsByRegion, paginateHotels, parseHotelQuery } from "@/lib/hotels/filter";
import { buildPageMetadata } from "@/lib/seo";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};

  const dict = await getDictionary(locale);

  return buildPageMetadata({
    locale,
    routeKey: "hotels",
    title: dict.pages.hotels.metaTitle,
    description: dict.pages.hotels.metaDescription,
    // Marka adı başlığın içinde geçtiği için kök şablon uygulanmaz.
    absoluteTitle: true,
  });
}

/**
 * OTELLER SAYFASI — /de/hotels, /tr/hotels, /en/hotels.
 *
 * Sunucu bileşenidir: bölge, arama ve sayfa bilgisi query parametrelerinden
 * okunur ve filtreleme sunucuda yapılır. Böylece sonuç adresi paylaşılabilir
 * ve JavaScript yüklenmeden önce de doğru liste gelir.
 *
 * Yalnızca iki küçük parça client'tır: bölge seçici ve arama kutusu (ikisi
 * de adres çubuğunu güncelleyip sunucuya iş yaptırır).
 *
 * VERİ BÜYÜDÜĞÜNDE: `data/hotels.ts` 100+ kayda çıktığında burada hiçbir
 * değişiklik gerekmez — filtre ve sayfalama diziyi olduğu gibi okur
 * (bkz. lib/hotels/filter.ts).
 */
export default async function HotelsPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();

  const dict = await getDictionary(locale);
  const resolvedParams = await searchParams;

  const query = parseHotelQuery(resolvedParams);
  const { hotels, totalCount, totalPages, currentPage } = paginateHotels(query);

  const labels = dict.hotels;
  const hotelTransferPath = pathFor("hotelTransfer", locale);

  return (
    <>
      {/* --- Üst bölüm --------------------------------------------------- */}
      <section className="border-b border-noir-800 bg-noir-900 pt-32 pb-14 sm:pt-40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="max-w-3xl font-display text-3xl leading-tight text-cream-50 text-balance sm:text-4xl lg:text-5xl">
            {labels.title}
          </h1>
          <div aria-hidden="true" className="mt-6 h-px w-24 rule-gold" />

          <div className="mt-8 grid max-w-5xl gap-6 text-base leading-relaxed text-cream-300 text-pretty md:grid-cols-2">
            <p>{labels.intro1}</p>
            <p>{labels.intro2}</p>
          </div>
        </div>
      </section>

      {/* --- İki sütun: bölgeler + otel listesi --------------------------- */}
      <section className="py-14 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[18rem_1fr] lg:gap-12 lg:px-8">
          <LocationSidebar
            heading={labels.locationsHeading}
            allLabel={labels.allLocations}
            toggleLabel={labels.chooseLocation}
            counts={Object.fromEntries(countHotelsByRegion())}
          />

          <div>
            <HotelSearchBar placeholder={labels.searchPlaceholder} />

            <div className="mt-8">
              <HotelGrid
                hotels={hotels}
                emptyMessage={labels.emptyResult}
                regionFallback={labels.unknownRegion}
                /* Kart otelin detay sayfasına gider; rezervasyon butonu
                   orada. */
                hrefFor={(hotel) => `${hotelTransferPath}/${hotel.slug}`}
              />

              <HotelPagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalCount={totalCount}
                searchParams={resolvedParams}
                basePath={pathFor("hotels", locale)}
                labels={{
                  previous: labels.previous,
                  next: labels.next,
                  last: labels.last,
                  summary: t(labels.resultSummary, {
                    count: totalCount,
                    page: currentPage,
                    pages: totalPages,
                  }),
                }}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
