import Image from "next/image";
import Link from "next/link";

import { MIN_PRICE_EUR, formatEuro } from "@/data/prices";
import type { Locale } from "@/lib/i18n/config";
import { t } from "@/lib/i18n/format";
import { CheckIcon } from "@/components/ui/Icons";
import { HeroCTAButton } from "@/components/home/HeroCTAButton";
import type { Dictionary } from "@/messages/tr";

/**
 * Ana sayfanın açılış bölümü.
 *
 * Sayfadaki TEK <h1> buradadır — heading hiyerarşisinin tepesi.
 * Arka plan görseli `priority` ile yüklenir çünkü LCP (Largest Contentful
 * Paint) öğesi büyük ihtimalle bu görseldir; lazy loading burada zararlı olur.
 */
export function HeroSection({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const hero = dict.hero;

  return (
    <section className="relative isolate flex min-h-[92svh] items-center overflow-hidden">
      {/* --- Arka plan görseli ---------------------------------------------- */}
      {/* TODO: Placeholder görsel. Gerçek çekim hazır olduğunda
          public/images/hero-antalya-vip-transfer.jpg dosyası değiştirilmesi yeterli. */}
      <Image
        src="/images/hero-antalya-vip-transfer.jpg"
        alt={hero.imageAlt}
        fill
        priority
        sizes="100vw"
        className="-z-10 object-cover"
      />

      {/* Metnin okunurluğu için katmanlı karartma. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-r from-noir-950 via-noir-950/85 to-noir-950/40"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-linear-to-t from-noir-950 to-transparent"
      />

      <div className="mx-auto w-full max-w-7xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="eyebrow">{hero.eyebrow}</p>

          <h1 className="mt-6 font-display text-4xl leading-[1.1] text-cream-50 text-balance sm:text-5xl lg:text-6xl">
            {hero.title}
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-cream-300 text-pretty">
            {hero.subtitle}
          </p>

          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
            {/* Rezervasyon akışı ayrı bir sayfa değil, hemen aşağıdaki
                sihirbazdır — bu yüzden buton yönlendirmez, kaydırır. */}
            <HeroCTAButton label={hero.ctaPrimary} />

            <Link
              href="#fiyatlar"
              className="inline-flex items-center justify-center rounded-sm border border-noir-600 px-8 py-4 text-base text-cream-100 transition-colors hover:border-gold-600 hover:text-gold-400"
            >
              {hero.ctaSecondary}
            </Link>
          </div>

          <p className="mt-6 text-sm text-cream-500">
            {t(hero.priceFrom, { price: formatEuro(MIN_PRICE_EUR, locale) })}
          </p>

          <ul className="mt-10 flex flex-col gap-3 border-t border-noir-700/60 pt-8 sm:flex-row sm:flex-wrap sm:gap-x-8">
            {hero.highlights.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2 text-sm text-cream-300"
              >
                <CheckIcon className="size-4 shrink-0 text-gold-500" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
