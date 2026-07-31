import Link from "next/link";

import { CONTACT, PHONE_NUMBERS } from "@/data/site";
import { pathFor, type Locale } from "@/lib/i18n/config";
import { ArrowRightIcon, MailIcon, PhoneIcon } from "@/components/ui/Icons";
import type { Dictionary } from "@/messages/tr";

/**
 * "Yakında" yer tutucu sayfa gövdesi.
 *
 * Menüdeki linklerin kırık görünmemesi için var. Her sayfa kendi <h1>'ini
 * buradan alır — böylece placeholder aşamasında da heading hiyerarşisi ve
 * erişilebilirlik bozulmaz.
 *
 * Bu sayfalar arama motorlarına kapalıdır (bkz. her sayfanın `metadata.robots`
 * ayarı): içeriği hazır olmayan bir sayfanın indekslenmesi marka için zarardır.
 */
export function ComingSoon({
  locale,
  dict,
  title,
  description,
  /** Açıklamanın altına eklenecek isteğe bağlı içerik (örn. seçim özeti). */
  children,
}: {
  locale: Locale;
  dict: Dictionary;
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  const primaryPhone = PHONE_NUMBERS[0];

  return (
    <section className="relative flex min-h-[80svh] items-center overflow-hidden">
      {/* Auth ekranlarıyla aynı dili konuşan dekoratif altın ışıklar. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/2 h-[36rem] w-[36rem] -translate-x-1/2 rounded-full bg-gold-600/10 blur-[140px]" />
      </div>

      <div className="relative mx-auto w-full max-w-3xl px-4 pt-32 pb-24 text-center sm:px-6">
        <p className="eyebrow">{dict.comingSoon.eyebrow}</p>

        <h1 className="mt-6 font-display text-4xl leading-tight text-cream-50 text-balance sm:text-5xl">
          {title}
        </h1>

        <div aria-hidden="true" className="mx-auto mt-6 h-px w-24 rule-gold" />

        <p className="mt-6 text-base leading-relaxed text-cream-300 text-pretty">
          {description}
        </p>

        {children}

        <p className="mt-6 text-sm text-cream-500">{dict.comingSoon.body}</p>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href={pathFor("booking", locale)}
            className="group inline-flex items-center gap-2 rounded-sm bg-gold-500 px-8 py-4 text-base font-medium text-noir-950 transition-colors hover:bg-gold-400"
          >
            {dict.comingSoon.ctaBooking}
            <ArrowRightIcon className="size-5 transition-transform group-hover:translate-x-1" />
          </Link>

          <Link
            href={pathFor("home", locale)}
            className="inline-flex items-center rounded-sm border border-noir-600 px-8 py-4 text-base text-cream-100 transition-colors hover:border-gold-600 hover:text-gold-400"
          >
            {dict.comingSoon.ctaHome}
          </Link>
        </div>

        <div className="mt-12 flex flex-col items-center gap-4 border-t border-noir-800 pt-8 text-sm text-cream-300 sm:flex-row sm:justify-center sm:gap-10">
          <a
            href={`tel:${primaryPhone.e164}`}
            className="inline-flex items-center gap-2 transition-colors hover:text-gold-400"
          >
            <PhoneIcon className="size-4 text-gold-500" />
            {primaryPhone.display}
          </a>
          <a
            href={`mailto:${CONTACT.email}`}
            className="inline-flex items-center gap-2 transition-colors hover:text-gold-400"
          >
            <MailIcon className="size-4 text-gold-500" />
            {CONTACT.email}
          </a>
        </div>
      </div>
    </section>
  );
}
