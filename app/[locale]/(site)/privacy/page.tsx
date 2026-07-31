import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CONTACT } from "@/data/site";
import { Reveal } from "@/components/ui/Reveal";
import { hasLocale, pathFor } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { buildLanguageAlternates } from "@/lib/seo";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};

  const dict = await getDictionary(locale);

  return {
    title: { absolute: dict.privacy.metaTitle },
    description: dict.privacy.metaDescription,
    alternates: {
      canonical: pathFor("privacy", locale),
      languages: buildLanguageAlternates("privacy"),
    },
    /**
     * Yasal metin arama sonuçlarında öne çıkmamalı ama taranmalı: sayfanın
     * kendisi hedef bir açılış sayfası değil, bir yükümlülük belgesi.
     */
    robots: { index: false, follow: true },
  };
}

/**
 * GİZLİLİK POLİTİKASI — /tr/gizlilik-politikasi, /de/datenschutz,
 * /en/privacy-policy
 *
 * ⚠️ İÇERİK GENEL BİR ŞABLONDUR, HUKUKİ GÖRÜŞ DEĞİLDİR. Yayına almadan önce
 * bir hukuk danışmanına onaylatılmalıdır; ayrıntılı not için bkz.
 * messages/tr.ts → `privacy`. Sayfanın üstünde ziyaretçiye de görünen bir
 * uyarı şeridi var — okuyanı yanıltmamak, gizlemekten daha önemli.
 */
export default async function PrivacyPage({ params }: PageProps) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();

  const dict = await getDictionary(locale);
  const privacy = dict.privacy;

  return (
    <>
      <section className="border-b border-noir-800 bg-noir-900 pt-32 pb-12 sm:pt-40">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <p className="eyebrow">{privacy.eyebrow}</p>

          <h1 className="mt-4 font-display text-3xl leading-tight text-cream-50 text-balance sm:text-4xl lg:text-5xl">
            {privacy.title}
          </h1>

          <p className="mt-4 text-sm text-cream-500">
            {privacy.lastUpdatedLabel}: {privacy.lastUpdated}
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          {/* Hukuki durumu ziyaretçiden de saklamıyoruz. */}
          <p className="rounded-sm border border-gold-600/40 bg-gold-500/10 px-5 py-4 text-sm leading-relaxed text-cream-300">
            {privacy.disclaimer}
          </p>

          <Reveal className="mt-8">
            <p className="text-base leading-relaxed text-cream-100 text-pretty">
              {privacy.intro}
            </p>
          </Reveal>

          {privacy.sections.map((section) => (
            <Reveal key={section.title} className="mt-10">
              <h2 className="font-display text-xl text-cream-50 text-balance sm:text-2xl">
                {section.title}
              </h2>

              <p className="mt-4 text-base leading-relaxed text-cream-300 text-pretty">
                {section.body}
              </p>

              {section.items.length > 0 ? (
                <ul className="mt-4 flex flex-col gap-3 text-base leading-relaxed text-cream-300">
                  {section.items.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-2 size-1.5 shrink-0 rounded-full bg-gold-500"
                      />
                      <span className="text-pretty">{item}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </Reveal>
          ))}

          {/* İletişim bilgisi sözlükte DEĞİL data/site.ts'te: tek kaynak orası. */}
          <Reveal className="mt-10 rounded-sm border border-noir-700 bg-noir-850 px-5 py-4">
            <Link
              href={`mailto:${CONTACT.email}`}
              className="text-base text-gold-400 underline-offset-4 hover:underline"
            >
              {CONTACT.email}
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
