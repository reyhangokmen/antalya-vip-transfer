import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/ui/JsonLd";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { SITE_NAME, SITE_URL } from "@/data/site";
import { FONT_CLASS_NAMES } from "@/lib/fonts";
import { LOCALES, LOCALE_META, hasLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { buildBusinessJsonLd } from "@/lib/seo";
import "../globals.css";

type LocaleLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

/**
 * Üç dilin de build sırasında statik üretilmesini sağlar.
 * Bu olmadan her dil ilk istekte sunucuda render edilirdi.
 */
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

/**
 * Halka açık sitenin kök metadata'sı.
 *
 * `metadataBase` BURADA tanımlıdır: alt sayfalar canonical, hreflang ve
 * og:image için göreli yol yazabilir, Next.js bunları tam adrese çevirir.
 *
 * Varsayılan `robots` indekslemeye AÇIKTIR (site halka açık bir tanıtım
 * sitesidir). Portal tarafı kendi kök layout'unda `noindex` ilan eder ve
 * ayrıca app/robots.ts ile taramaya kapatılır.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  if (!hasLocale(locale)) return {};

  const dict = await getDictionary(locale);

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${SITE_NAME} · ${dict.site.tagline}`,
      template: dict.site.titleTemplate,
    },
    description: dict.site.defaultDescription,
    applicationName: SITE_NAME,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        // Google sonuçlarında büyük görsel önizlemesine izin ver.
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    formatDetection: {
      // Telefon numaralarını Footer'da bilinçli olarak biz linkliyoruz;
      // iOS'un metin içindeki sayıları kendiliğinden linke çevirmesi tasarımı bozar.
      telephone: false,
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#08080a",
  colorScheme: "dark",
};

/**
 * HALKA AÇIK SİTENİN KÖK LAYOUT'U.
 *
 * `<html>` ve `<body>` burada üretilir — `lang` özniteliği ziyaretçinin
 * diline göre değişmek zorunda olduğu için kök layout dinamik `[locale]`
 * segmentinin ALTINDADIR (Next.js'in i18n rehberinde önerilen yapı).
 *
 * Header/Footer da burada: giriş ekranları ve paneller ayrı bir kök layout
 * kullanır (app/(portal)/layout.tsx) ve pazarlama menüsünü göstermez.
 */
export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  // Desteklenmeyen bir dil kodu (örn. /fr) 404 döner.
  if (!hasLocale(locale)) notFound();

  const dict = await getDictionary(locale);

  return (
    <html
      lang={LOCALE_META[locale].htmlLang}
      className={`${FONT_CLASS_NAMES} h-full antialiased`}
      /* Next.js 16'da sayfa geçişlerinde scroll davranışını framework'ün
         yönetmesi için gereklidir; ana sayfadaki #fiyatlar gibi iç
         bağlantılarda yumuşak kaydırma istiyoruz. */
      data-scroll-behavior="smooth"
    >
      <body className="min-h-full">
        <JsonLd data={buildBusinessJsonLd(locale, dict)} />

        {/*
         * Header ve Footer BURADA DEĞİL, alt route gruplarındadır:
         *   (site)    → Header + main + Footer
         *   (booking) → Header + main + Footer
         * İkisi bugün aynı kabuğu kuruyor ama ayrı duruyorlar; birinin
         * yapısını diğerini etkilemeden değiştirebilmek için.
         */}
        {children}

        {/*
         * WHATSAPP BUTONU — TÜM HALKA AÇIK SAYFALARDA.
         *
         * Neden BU layout? `app/[locale]` yalnızca halka açık sitenin köküdür.
         * Yönetim panelleri `app/(portal)` altında KENDİ kök layout'unu
         * kullanır ve bu ağaca hiç girmez; dolayısıyla buton admin,
         * super-admin ve driver ekranlarında kendiliğinden görünmez —
         * ayrıca bir "gizle" koşulu yazmaya gerek kalmıyor.
         */}
        <WhatsAppButton label={dict.a11y.whatsapp} />
      </body>
    </html>
  );
}
