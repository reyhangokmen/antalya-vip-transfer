/**
 * SEO yardımcıları — metadata ve yapısal veri (JSON-LD).
 *
 * Amaç: başlık/açıklama/OG görseli/hreflang gibi tekrar eden kurulumun tek
 * yerde durması. Sayfalar yalnızca kendi başlığını ve rota kimliğini verir.
 */

import type { Metadata } from "next";

import { CONTACT, PHONE_NUMBERS, SITE_NAME, SITE_URL, SOCIAL_LINKS } from "@/data/site";
import { MAX_PRICE_EUR, MIN_PRICE_EUR } from "@/data/prices";
import {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_META,
  pathFor,
  type Locale,
  type RouteKey,
} from "@/lib/i18n/config";
import type { Dictionary } from "@/messages/tr";

/** Open Graph / Twitter kartlarında kullanılan paylaşım görseli. */
export const OG_IMAGE = {
  url: "/images/og-antalya-vip-transfer.jpg",
  width: 1200,
  height: 630,
  alt: "Antalya havalimanı VIP transfer hizmeti – Kalypso Exclusive",
} as const;

/**
 * Bir sayfanın üç dildeki karşılıklarının hreflang haritası.
 *
 * `x-default`, dili eşleşmeyen ziyaretçiye hangi sürümün gösterileceğini
 * arama motoruna söyler; bizde bu varsayılan dildir (Almanca) — proxy'nin
 * `/` adresinde yaptığı seçimle aynı davranış.
 */
export function buildLanguageAlternates(key: RouteKey): Record<string, string> {
  const languages: Record<string, string> = {};

  for (const locale of LOCALES) {
    languages[LOCALE_META[locale].hrefLang] = pathFor(key, locale);
  }

  languages["x-default"] = pathFor(key, DEFAULT_LOCALE);

  return languages;
}

/**
 * Halka açık bir sayfa için metadata üretir.
 *
 * `metadataBase` kök layout'ta tanımlıdır; burada göreli yollar ("/de/kontakt")
 * kullanmak yeterlidir, Next.js bunları tam adrese çevirir.
 */
export function buildPageMetadata({
  locale,
  routeKey,
  title,
  description,
  /** true ise kök layout'taki "%s · …" şablonu uygulanmaz. */
  absoluteTitle = false,
  keywords,
}: {
  locale: Locale;
  routeKey: RouteKey;
  title: string;
  description: string;
  absoluteTitle?: boolean;
  keywords?: string[];
}): Metadata {
  const path = pathFor(routeKey, locale);

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords,
    alternates: {
      canonical: path,
      languages: buildLanguageAlternates(routeKey),
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: LOCALE_META[locale].ogLocale,
      // Diğer dillerdeki sürümler og:locale:alternate olarak bildirilir.
      alternateLocale: LOCALES.filter((l) => l !== locale).map(
        (l) => LOCALE_META[l].ogLocale,
      ),
      url: path,
      title,
      description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE.url],
    },
  };
}

/**
 * İşletmenin yapısal verisi (schema.org).
 *
 * `TaxiService` tipi transfer hizmetini `LocalBusiness`'tan daha doğru
 * anlatır; ikisini birlikte vererek hem hizmet hem işletme sinyalini
 * gönderiyoruz (`@type` dizi olarak verilebilir).
 *
 * `@id` dile göre değişir: her dil sürümü kendi işletme düğümünü ilan eder ve
 * `url` alanı o dilin ana sayfasını gösterir.
 *
 * Doğrulama: https://validator.schema.org
 */
export function buildBusinessJsonLd(locale: Locale, dict: Dictionary) {
  const homeUrl = `${SITE_URL}${pathFor("home", locale)}`;

  return {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "TaxiService"],
    "@id": `${homeUrl}#kalypso-exclusive`,
    name: SITE_NAME,
    alternateName: dict.site.tagline,
    url: homeUrl,
    inLanguage: LOCALE_META[locale].htmlLang,
    image: `${SITE_URL}${OG_IMAGE.url}`,
    description: dict.site.defaultDescription,
    email: CONTACT.email,
    telephone: PHONE_NUMBERS.map((phone) => phone.e164),
    address: {
      "@type": "PostalAddress",
      streetAddress: CONTACT.streetAddress,
      addressLocality: CONTACT.addressLocality,
      addressRegion: CONTACT.addressRegion,
      postalCode: CONTACT.postalCode,
      addressCountry: CONTACT.addressCountry,
    },
    areaServed: {
      "@type": "AdministrativeArea",
      name: "Antalya",
    },
    /** Fiyat aralığı gerçek listeden türetilir (data/prices.ts). */
    priceRange: `${MIN_PRICE_EUR}€ – ${MAX_PRICE_EUR}€`,
    currenciesAccepted: "EUR, TRY",
    paymentAccepted: "Nakit, Kredi Kartı",
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      opens: "00:00",
      closes: "23:59",
    },
    sameAs: SOCIAL_LINKS.map((social) => social.href),
  };
}
