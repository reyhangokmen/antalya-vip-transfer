import Link from "next/link";

import {
  CONTACT,
  MAP_LINK_URL,
  PHONE_NUMBERS,
  SITE_NAME,
  SOCIAL_LINKS,
  buildMapEmbedUrl,
} from "@/data/site";
import { NAV_ROUTE_KEYS, pathFor, type Locale } from "@/lib/i18n/config";
import { t } from "@/lib/i18n/format";
import {
  ArrowRightIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  SOCIAL_ICONS,
} from "@/components/ui/Icons";
import type { Dictionary } from "@/messages/tr";

/**
 * Halka açık sayfaların alt bilgisi.
 *
 * Sunucu bileşenidir: tamamen statik içerik, tarayıcıya JS gitmez.
 * Telif yılı `new Date()` ile üretilir; sayfa build sırasında prerender
 * edildiği için bu değer build zamanında sabitlenir (yılda bir yeniden
 * dağıtım yeterlidir).
 *
 * DÜZEN:
 *   1. Dört eşit sütun: Marka · İletişim · Telefon · Site Haritası
 *   2. Altında tam genişlikte Google Haritalar önizlemesi
 *
 * Harita ilk eklendiğinde düzen "iletişim solda / harita sağda" iki şeride
 * bölünmüştü; bu, marka bloğu ile site haritası sütunu arasında geniş bir
 * boşluk bırakıyor ve alt bilgiyi dağınık gösteriyordu. Dört sütunlu tek
 * şerit dengeyi geri getiriyor, harita da altta tam genişlikte daha okunaklı
 * duruyor.
 */
export function Footer({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-noir-800 bg-noir-900">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {/* ===== Dört sütun: marka · iletişim · telefon · site haritası ==== */}
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-display text-2xl text-cream-50">{SITE_NAME}</p>
            <p className="eyebrow mt-2">{dict.site.tagline}</p>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-cream-500">
              {dict.footer.brandDescription}
            </p>

            <ul className="mt-6 flex gap-3">
              {SOCIAL_LINKS.map((social) => {
                const Icon = SOCIAL_ICONS[social.icon];
                return (
                  <li key={social.name}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t(dict.a11y.socialProfile, {
                        site: SITE_NAME,
                        network: social.name,
                      })}
                      className="flex size-10 items-center justify-center rounded-sm border border-noir-700 text-cream-300 transition-colors hover:border-gold-600 hover:text-gold-400"
                    >
                      <Icon className="size-5" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* --- İletişim: adres ve e-posta ------------------------------- */}
          <div>
            <h2 className="font-display text-lg text-cream-50">
              {dict.footer.contactHeading}
            </h2>
            <div className="mt-2 h-px w-12 rule-gold" />

            <address className="mt-5 flex flex-col gap-4 text-sm not-italic text-cream-300">
              <p className="flex gap-3">
                <MapPinIcon className="mt-0.5 size-4 shrink-0 text-gold-500" />
                <span>{CONTACT.fullAddress}</span>
              </p>
              <p className="flex gap-3">
                <MailIcon className="mt-0.5 size-4 shrink-0 text-gold-500" />
                <a
                  href={`mailto:${CONTACT.email}`}
                  className="break-all transition-colors hover:text-gold-400"
                >
                  {CONTACT.email}
                </a>
              </p>
            </address>
          </div>

          {/* --- Telefon hatları ------------------------------------------ */}
          <div>
            <h2 className="font-display text-lg text-cream-50">
              {dict.footer.phoneHeading}
            </h2>
            <div className="mt-2 h-px w-12 rule-gold" />

            <ul className="mt-5 flex flex-col gap-4 text-sm">
              {PHONE_NUMBERS.map((phone) => (
                <li key={phone.e164}>
                  <a
                    href={`tel:${phone.e164}`}
                    className="group flex gap-3 text-cream-300 transition-colors hover:text-gold-400"
                  >
                    <PhoneIcon className="mt-0.5 size-4 shrink-0 text-gold-500" />
                    <span className="flex flex-col">
                      <span className="text-xs text-cream-500 group-hover:text-cream-300">
                        {dict.footer.phoneLabels[phone.labelKey]}
                      </span>
                      <span className="mt-0.5">{phone.display}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* --- Site haritası -------------------------------------------- */}
          <div>
            <h2 className="font-display text-lg text-cream-50">
              {dict.footer.sitemapHeading}
            </h2>
            <div className="mt-2 h-px w-12 rule-gold" />

            <nav aria-label={dict.a11y.footerMenu} className="mt-5">
              <ul className="flex flex-col gap-3 text-sm">
                {NAV_ROUTE_KEYS.map((key) => (
                  <li key={key}>
                    <Link
                      href={pathFor(key, locale)}
                      className="text-cream-300 transition-colors hover:text-gold-400"
                    >
                      {dict.nav[key]}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href={pathFor("booking", locale)}
                    className="text-gold-400 transition-colors hover:text-gold-300"
                  >
                    {dict.nav.booking}
                  </Link>
                </li>
                {/* Yasal metin ana menüde değil, yalnızca burada: her sayfadan
                    erişilebilir olması KVKK/GDPR açısından yeterli. */}
                <li>
                  <Link
                    href={pathFor("privacy", locale)}
                    className="text-cream-300 transition-colors hover:text-gold-400"
                  >
                    {dict.privacy.title}
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
        </div>

        {/* ===== Google Haritalar önizlemesi (orta boy, sağa hizalı) ======= */}
        <div className="mt-14 border-t border-noir-800 pt-12">
          {/*
           * Blok mobilde tam genişlik, masaüstünde sabit orta boy (max-w-md)
           * ve sağa yaslı (`md:ml-auto`). Tam genişlikte harita alt bilgiyi
           * domine ediyordu.
           */}
          <div className="w-full md:ml-auto md:max-w-md">
            <h2 className="font-display text-lg text-cream-50">
              {dict.footer.locationHeading}
            </h2>
            <div className="mt-2 h-px w-12 rule-gold" />

            {/*
             * Google'ın anahtarsız `output=embed` biçimi kullanılır: Maps
             * JavaScript API'si veya API anahtarı GEREKMEZ, ücretsizdir.
             *
             * Sarmalayıcıya SABİT YÜKSEKLİK verilir (`h-[220px]`): iframe'in
             * varsayılan içsel boyutu (300×150) yükleme anında düzeni oynatır,
             * yükseklik dışarıdan sabitlenince kayma olmaz. `overflow-hidden`
             * yuvarlak köşelerin iframe tarafından taşırılmasını engeller.
             *
             * `loading="lazy"` şart — harita görünür alana girmeden yüklenmesi
             * footer'ı sayfanın en pahalı parçası hâline getirirdi.
             */}
            <div className="mt-5 h-[220px] w-full overflow-hidden rounded-lg border border-gold-500/30 bg-noir-800">
              <iframe
                src={buildMapEmbedUrl(locale)}
                width="100%"
                height="220"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title={dict.footer.mapTitle}
                className="block size-full"
              />
            </div>

            <a
              href={MAP_LINK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-4 inline-flex items-center gap-2 text-sm text-gold-400 transition-colors hover:text-gold-300"
            >
              {dict.footer.openInMaps}
              <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" />
            </a>
          </div>
        </div>

        {/* ================= Telif ======================================== */}
        <div className="mt-14 flex flex-col gap-2 border-t border-noir-800 pt-8 text-xs text-cream-700 sm:flex-row sm:items-center sm:justify-between">
          <p>{t(dict.footer.rights, { year })}</p>
          <p>{dict.footer.bottomNote}</p>
        </div>
      </div>
    </footer>
  );
}
