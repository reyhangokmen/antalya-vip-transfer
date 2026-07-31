import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AboutFAQ } from "@/components/about/AboutFAQ";
import { AboutHero } from "@/components/about/AboutHero";
import { AboutIntro } from "@/components/about/AboutIntro";
import { AboutStats } from "@/components/about/AboutStats";
import { AboutVideo } from "@/components/about/AboutVideo";
import { BlogSection } from "@/components/home/BlogSection";
import { hasLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { buildPageMetadata } from "@/lib/seo";

type PageParams = { params: Promise<{ locale: string }> };

/**
 * Hakkımızda sayfası — /de/ueber-uns, /tr/hakkimizda, /en/about-us.
 *
 * Klasör adı sabittir ("about"); ziyaretçinin gördüğü adres dile göre
 * lib/i18n/config.ts → ROUTE_SEGMENTS üzerinden belirlenir.
 */
export async function generateMetadata({
  params,
}: PageParams): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};

  const dict = await getDictionary(locale);

  return buildPageMetadata({
    locale,
    routeKey: "about",
    title: dict.pages.about.metaTitle,
    description: dict.pages.about.metaDescription,
    // Marka adı başlığın içinde geçtiği için kök şablon uygulanmaz.
    absoluteTitle: true,
  });
}

/**
 * Bölüm sırası:
 *   1. Hero (tek <h1>)
 *   2. Üç paragraflık tanıtım metni
 *   3. İstatistik sayaçları
 *   4. Araç tanıtım videosu
 *   5. Sıkça sorulan sorular (accordion)
 *   6. Blog — ana sayfayla AYNI bileşen
 *
 * Header ve Footer app/[locale]/layout.tsx içindedir; bu dosya yalnızca
 * <main> içeriğini üretir.
 */
export default async function AboutPage({ params }: PageParams) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();

  const dict = await getDictionary(locale);

  return (
    <>
      <AboutHero dict={dict} />
      <AboutIntro dict={dict} />
      <AboutStats locale={locale} dict={dict} />
      <AboutVideo dict={dict} />
      <AboutFAQ locale={locale} dict={dict} />
      <BlogSection locale={locale} dict={dict} />
    </>
  );
}
