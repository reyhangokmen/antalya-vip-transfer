import Link from "next/link";

import { pathFor, type Locale } from "@/lib/i18n/config";
import {
  ArrowRightIcon,
  CarIcon,
  CreditCardIcon,
  HeadsetIcon,
  PlaneIcon,
  type IconProps,
} from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/home/SectionHeading";
import type { Dictionary } from "@/messages/tr";

/**
 * Özelliklerin ikonları.
 *
 * Metinler sözlükte (`services.features`), ikonlar burada: sözlük dosyaları
 * saf metin kalsın, React bileşeni taşımasın diye anahtarla eşleştiriliyor.
 */
const FEATURE_ICONS: Record<
  keyof Dictionary["services"]["features"],
  (props: IconProps) => React.ReactElement
> = {
  airport: PlaneIcon,
  support: HeadsetIcon,
  fleet: CarIcon,
  payment: CreditCardIcon,
};

const FEATURE_KEYS = ["airport", "support", "fleet", "payment"] as const;

/**
 * Şirketin hikayesini ve öne çıkan hizmet başlıklarını anlatan bölüm.
 */
export function ServicesSection({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const services = dict.services;

  return (
    <section
      aria-labelledby="hizmetler-basligi"
      className="py-20 sm:py-28"
      id="hizmetler"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="hizmetler-basligi"
          eyebrow={services.eyebrow}
          title={services.title}
        />

        <Reveal className="mx-auto mt-10 max-w-3xl space-y-5 text-center text-base leading-relaxed text-cream-300 text-pretty">
          <p>{services.story1}</p>
          <p>{services.story2}</p>
        </Reveal>

        <ul className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURE_KEYS.map((key, index) => {
            const Icon = FEATURE_ICONS[key];
            const feature = services.features[key];

            return (
              <Reveal as="li" key={key} delay={index * 80}>
                <div className="flex h-full flex-col rounded-sm border border-noir-800 bg-noir-900 p-8 transition-colors hover:border-gold-600/50">
                  <span className="flex size-12 items-center justify-center rounded-sm bg-gold-500/10 text-gold-400">
                    <Icon className="size-6" />
                  </span>

                  <h3 className="mt-6 font-display text-xl text-cream-50">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-cream-500">
                    {feature.description}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </ul>

        <Reveal className="mt-14 text-center">
          <Link
            href={pathFor("about", locale)}
            className="group inline-flex items-center gap-2 rounded-sm border border-gold-600/60 px-8 py-4 text-base text-gold-400 transition-colors hover:border-gold-500 hover:bg-gold-500/10"
          >
            {services.cta}
            <ArrowRightIcon className="size-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
