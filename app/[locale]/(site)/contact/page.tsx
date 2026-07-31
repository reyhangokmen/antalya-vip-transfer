import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ContactForm } from "@/components/contact/ContactForm";
import { ContactInfo } from "@/components/contact/ContactInfo";
import { Accordion } from "@/components/ui/Accordion";
import { JsonLd } from "@/components/ui/JsonLd";
import { Reveal } from "@/components/ui/Reveal";
import { FAQ_ITEMS } from "@/data/faq";
import { CONTACT, PHONE_NUMBERS, SITE_NAME, SITE_URL } from "@/data/site";
import { hasLocale, pathFor } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { OG_IMAGE, buildLanguageAlternates } from "@/lib/seo";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};

  const dict = await getDictionary(locale);
  const path = pathFor("contact", locale);

  return {
    title: { absolute: dict.contact.metaTitle },
    description: dict.contact.metaDescription,
    alternates: {
      canonical: path,
      languages: buildLanguageAlternates("contact"),
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      url: path,
      title: dict.contact.metaTitle,
      description: dict.contact.metaDescription,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: dict.contact.metaTitle,
      description: dict.contact.metaDescription,
      images: [OG_IMAGE.url],
    },
  };
}

/**
 * İLETİŞİM SAYFASI — /tr/iletisim, /de/kontakt, /en/contact
 *
 * SUNUCU BİLEŞENİ: yalnızca form (ContactForm) client tarafındadır. İletişim
 * bilgileri, harita ve SSS sunucuda render edilir; sayfa statik üretilebilir
 * kalır ve tarayıcıya gereksiz JavaScript inmez.
 */
export default async function ContactPage({ params }: PageProps) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();

  const dict = await getDictionary(locale);
  const contact = dict.contact;

  /**
   * ContactPage yapısal verisi.
   *
   * `contactPoint` TÜM hatları taşır — arama motoru işletmenin telefonlarını
   * ve e-postasını sayfa metninden bağımsız olarak da öğrenir. Numaralar
   * data/site.ts'ten gelir; JSON-LD ile ekranda görünen liste asla ayrışmaz.
   */
  const contactPageSchema = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: contact.metaTitle,
    description: contact.metaDescription,
    url: `${SITE_URL}${pathFor("contact", locale)}`,
    mainEntity: {
      "@type": "Organization",
      name: SITE_NAME,
      email: CONTACT.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: CONTACT.streetAddress,
        addressLocality: CONTACT.addressLocality,
        addressRegion: CONTACT.addressRegion,
        postalCode: CONTACT.postalCode,
        addressCountry: CONTACT.addressCountry,
      },
      contactPoint: PHONE_NUMBERS.map((phone) => ({
        "@type": "ContactPoint",
        telephone: phone.e164,
        contactType: "customer service",
        email: CONTACT.email,
        availableLanguage: ["tr", "de", "en"],
      })),
    },
  };

  const faqItems = FAQ_ITEMS.map((item) => ({
    id: item.id,
    question: item.question[locale],
    answer: item.answer[locale],
  }));

  return (
    <>
      <JsonLd data={contactPageSchema} />

      {/* --- Üst bölüm ---------------------------------------------------- */}
      <section className="border-b border-noir-800 bg-noir-900 pt-32 pb-12 sm:pt-40">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <p className="eyebrow">{contact.eyebrow}</p>

          <h1 className="mt-4 font-display text-3xl leading-tight text-cream-50 text-balance sm:text-4xl lg:text-5xl">
            {contact.title}
          </h1>

          <div aria-hidden="true" className="mx-auto mt-6 h-px w-24 rule-gold" />

          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-cream-300 text-pretty">
            {contact.description}
          </p>
        </div>
      </section>

      {/* --- İki sütun: bilgiler + form ------------------------------------ */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/*
           * Masaüstünde iki sütun, mobilde alt alta. Bilgiler ÖNCE gelir:
           * telefonla ulaşmak isteyen ziyaretçi formu geçmek zorunda kalmasın.
           */}
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            <Reveal>
              <ContactInfo locale={locale} dict={dict} />
            </Reveal>

            <Reveal delay={80}>
              <ContactForm locale={locale} labels={contact.form} />
            </Reveal>
          </div>
        </div>
      </section>

      {/* --- SSS ----------------------------------------------------------- */}
      <section
        aria-labelledby="iletisim-sss"
        className="border-t border-noir-800 bg-noir-900 py-20 sm:py-28"
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2
            id="iletisim-sss"
            className="text-center font-display text-2xl leading-tight text-cream-50 text-balance sm:text-3xl"
          >
            {contact.faqTitle}
          </h2>

          <div aria-hidden="true" className="mx-auto mt-5 h-px w-24 rule-gold" />

          {/* Sorular data/faq.ts'ten — /hakkimizda sayfasıyla AYNI kaynak. */}
          <Reveal className="mt-12">
            <Accordion items={faqItems} />
          </Reveal>
        </div>
      </section>
    </>
  );
}
