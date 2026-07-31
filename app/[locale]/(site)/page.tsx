import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BlogSection } from "@/components/home/BlogSection";
import { BookingWizard } from "@/components/home/BookingWizard";
import { HeroSection } from "@/components/home/HeroSection";
import { PricingSection } from "@/components/home/PricingSection";
import { ReferencesSection } from "@/components/home/ReferencesSection";
import { ServicesSection } from "@/components/home/ServicesSection";
import { SocialProofSection } from "@/components/home/SocialProofSection";
import { hasLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { buildPageMetadata } from "@/lib/seo";

type PageParams = { params: Promise<{ locale: string }> };

/**
 * Ana sayfa metadata'sı.
 *
 * `absoluteTitle` kullanılır çünkü kök layout'taki "%s · …" şablonu bu
 * başlığa uygulanmamalı — marka adı zaten başlığın içinde geçiyor.
 */
export async function generateMetadata({
  params,
}: PageParams): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};

  const dict = await getDictionary(locale);

  return buildPageMetadata({
    locale,
    routeKey: "home",
    title: dict.pages.home.metaTitle,
    description: dict.pages.home.metaDescription,
    keywords: dict.pages.home.keywords,
    absoluteTitle: true,
  });
}

/**
 * ANA SAYFA.
 *
 * Sayfanın üst bölgesi REZERVASYON SİHİRBAZIDIR ve adıma göre değişir:
 *   • Adım 1 → Hero + hızlı arama kartı
 *   • Adım 2 → araç seçimi
 *   • Adım 3 → kişisel bilgiler ve onay
 *   • Adım 4 → "Rezervasyonunuz alındı"
 *
 * Altındaki bölümler (sosyal medya, hizmetler, referanslar, fiyat listesi,
 * blog) sihirbazın KARDEŞİDİR, çocuğu değil — adım değişince yeniden render
 * olmazlar, her zaman görünür kalırlar.
 *
 * Hero bir sunucu bileşenidir ve sihirbaza `children` olarak geçirilir;
 * böylece görselin ve metnin statik HTML'de kalması bozulmaz.
 *
 * <header>, <main> ve <footer> etiketleri app/[locale]/layout.tsx içindedir;
 * bu dosya yalnızca <main> içeriğini üretir.
 */
export default async function HomePage({ params }: PageParams) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();

  const dict = await getDictionary(locale);

  return (
    <>
      {/* Client bileşeni: sözlüğün yalnızca ihtiyaç duyduğu parçaları gider. */}
      <BookingWizard
        locale={locale}
        dict={{
          quickBooking: dict.quickBooking,
          wizard: dict.wizard,
          common: dict.common,
        }}
      >
        <HeroSection locale={locale} dict={dict} />
      </BookingWizard>

      <SocialProofSection dict={dict} />
      <ServicesSection locale={locale} dict={dict} />
      <ReferencesSection locale={locale} dict={dict} />
      <PricingSection locale={locale} dict={dict} />
      <BlogSection locale={locale} dict={dict} />
    </>
  );
}
