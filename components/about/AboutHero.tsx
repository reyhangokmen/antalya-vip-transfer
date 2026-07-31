import Image from "next/image";

import { SITE_NAME } from "@/data/site";
import type { Dictionary } from "@/messages/tr";

/**
 * Hakkımızda sayfasının açılış bölümü.
 *
 * Sayfadaki TEK <h1> buradadır. Arka plan görseli `priority` ile yüklenir:
 * sayfanın LCP (Largest Contentful Paint) öğesi büyük ihtimalle bu görsel,
 * lazy loading burada zararlı olur.
 */
export function AboutHero({ dict }: { dict: Dictionary }) {
  const hero = dict.about.hero;

  return (
    <section className="relative isolate flex min-h-[60svh] items-end overflow-hidden">
      <Image
        src="/images/about/hero.webp"
        alt={hero.imageAlt}
        fill
        priority
        sizes="100vw"
        className="-z-10 object-cover"
      />

      {/* Metnin okunurluğu için katmanlı karartma. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-t from-noir-950 via-noir-950/70 to-noir-950/40"
      />

      <div className="mx-auto w-full max-w-7xl px-4 pt-40 pb-16 sm:px-6 sm:pb-20 lg:px-8">
        {/* Marka adı zaten büyük harfle yazılır: <html lang="tr"> altında CSS
            `uppercase`, "Exclusive" kelimesini "EXCLUSİVE" yapardı. */}
        <p className="eyebrow">{SITE_NAME.toUpperCase()}</p>

        <h1 className="mt-4 font-display text-4xl leading-tight text-cream-50 text-balance sm:text-5xl lg:text-6xl">
          {hero.title}
        </h1>

        <div aria-hidden="true" className="mt-6 h-px w-24 rule-gold" />
      </div>
    </section>
  );
}
