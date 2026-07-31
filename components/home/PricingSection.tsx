import Link from "next/link";

import { TRANSFER_PRICES, formatEuro, regionTransferHref } from "@/data/prices";
import { pathFor, type Locale } from "@/lib/i18n/config";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/home/SectionHeading";
import type { Dictionary } from "@/messages/tr";

/**
 * Bölge/fiyat listesi.
 *
 * Veri data/prices.ts dosyasındadır; bu bileşen yalnızca sunumdan sorumludur.
 * Grid mobilde tek sütuna düşer, geniş ekranda dört sütuna kadar açılır ve
 * kart sayısı arttıkça otomatik satır kaydırır.
 *
 * Her kart, o bölgenin KENDİ DETAY SAYFASINA gider
 * (/hoteltransfer/antalya-havalimani-<bölge>-vip-transfer). Rezervasyon formuna
 * doğrudan atlamak yerine araya içerik sayfası girmesi bilinçlidir: ziyaretçi
 * mesafe, süre ve hizmet kapsamını görüp oradaki çağrı butonuyla forma iniyor.
 */
export function PricingSection({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const pricing = dict.pricing;

  return (
    <section
      aria-labelledby="fiyatlar-basligi"
      className="scroll-mt-24 py-20 sm:py-28"
      id="fiyatlar"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="fiyatlar-basligi"
          eyebrow={pricing.eyebrow}
          title={pricing.title}
          description={pricing.description}
        />

        <ul className="mt-14 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {TRANSFER_PRICES.map((price, index) => (
            <Reveal
              as="li"
              key={price.slug}
              /* Gecikme yalnızca ilk satırlarda hissedilir; 45 kartın hepsine
                 artan gecikme vermek son kartları saniyelerce geciktirirdi. */
              delay={(index % 4) * 60}
            >
              <Link
                href={regionTransferHref(price, locale)}
                className="group flex items-center justify-between gap-4 rounded-sm border border-noir-800 bg-noir-900 px-5 py-4 transition-colors hover:border-gold-600/60 hover:bg-noir-850"
              >
                <span className="flex items-center gap-3">
                  <ArrowRightIcon className="size-4 shrink-0 text-gold-600 transition-transform group-hover:translate-x-1" />
                  <span className="text-sm text-cream-100 transition-colors group-hover:text-cream-50">
                    {price.region}
                  </span>
                </span>

                <span className="shrink-0 font-display text-lg text-gold-400">
                  {formatEuro(price.priceEur, locale)}
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>

        <Reveal className="mt-12 flex flex-col items-center gap-6 text-center">
          <p className="max-w-2xl text-sm leading-relaxed text-cream-500">
            {pricing.note}
          </p>

          <Link
            href={pathFor("booking", locale)}
            className="group inline-flex items-center gap-2 rounded-sm bg-gold-500 px-8 py-4 text-base font-medium text-noir-950 transition-colors hover:bg-gold-400"
          >
            {pricing.cta}
            <ArrowRightIcon className="size-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
