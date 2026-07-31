import Image from "next/image";
import Link from "next/link";

import { formatEuro, type TransferPrice } from "@/data/prices";
import { SITE_NAME } from "@/data/site";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { JsonLd } from "@/components/ui/JsonLd";
import { Reveal } from "@/components/ui/Reveal";
import type { Locale } from "@/lib/i18n/config";
import { formatNumber, t } from "@/lib/i18n/format";
import type { Dictionary } from "@/messages/tr";

/**
 * BÖLGE TRANSFER SAYFASININ GÖVDESİ — TEK ŞABLON, 45 BÖLGE.
 *
 * Yedi bölüm sırayla: giriş, karşılama, filo, mesafe/süre, konfor, neden biz,
 * rezervasyon. Metinlerin tamamı sözlükte durur (`regionTransfer`); bu bileşen
 * yalnızca `{region}`, `{distance}` ve `{duration}` yer tutucularını doldurur.
 * Bölge başına ayrı metin YAZILMAZ — şablon değişince 45 sayfa birden değişir.
 *
 * BAŞLIK HİYERARŞİSİ:
 *   h1 → "Antalya Havalimanı {Bölge} VIP Transfer" (odak anahtar kelime)
 *   h3 → altı bölüm başlığı
 * h2 bilerek ATLANMAMIŞTIR: sayfada h1'den sonra doğrudan h3 gelmez, giriş
 * bölümünün görünmez başlığı h2 olarak durur (ekran okuyucular için).
 */
export function RegionTransferContent({
  price,
  labels,
  locale,
  bookingHref,
}: {
  price: TransferPrice;
  labels: Dictionary["regionTransfer"];
  locale: Locale;
  /**
   * "Hızlı Rezervasyon" hedefi — sade /booking sayfasına alış ve varış
   * noktasını query param olarak taşır.
   */
  bookingHref: string;
}) {
  /**
   * Şablon yer tutucularının karşılıkları.
   *
   * Sayılar `formatNumber` ile ziyaretçinin diline göre yazılır: Almanca ve
   * Türkçede binlik ayıracı nokta, İngilizcede virgüldür. Kapadokya gibi üç
   * haneli mesafelerde bu fark görünür hâle gelir.
   */
  const fill = {
    region: price.region,
    distance: formatNumber(price.distanceKm, locale),
    duration: formatNumber(price.durationMinutes, locale),
  };

  /**
   * Transfer hizmetinin yapısal verisi (otel sayfalarındakiyle aynı yapı).
   * `areaServed` bölge adını taşır: arama motoru sayfanın hangi coğrafyaya
   * ait olduğunu metinden bağımsız olarak da öğrenir.
   */
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Airport Transfer",
    name: t(labels.schemaName, fill),
    description: t(labels.metaDescription, fill),
    provider: {
      "@type": "Organization",
      name: SITE_NAME,
    },
    areaServed: price.region,
  };

  return (
    <>
      <JsonLd data={serviceSchema} />

      {/* --- Üst bölüm: H1 + rota + fiyat ---------------------------------- */}
      <section className="border-b border-noir-800 bg-noir-900 pt-32 pb-12 sm:pt-40">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="eyebrow">{labels.eyebrow}</p>

          <h1 className="mt-4 font-display text-3xl leading-tight text-cream-50 text-balance sm:text-4xl lg:text-5xl">
            {t(labels.title, fill)}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <p className="text-sm text-cream-500">{t(labels.route, fill)}</p>

            {/* Fiyat rozeti: ziyaretçinin ilk aradığı bilgi, katlamanın
                üstünde ve metne gömülü değil. */}
            <p className="inline-flex items-baseline gap-2 rounded-sm border border-gold-600/40 bg-gold-500/10 px-3 py-1">
              <span className="font-display text-lg text-gold-400">
                {formatEuro(price.priceEur, locale)}
              </span>
              <span className="text-xs text-cream-500">
                {labels.priceLabel}
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* --- Öne çıkan görsel ---------------------------------------------- */}
      <section className="mx-auto max-w-5xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="relative aspect-16/7 overflow-hidden rounded-lg border border-noir-700 bg-noir-800">
          <Image
            src="/images/hero-antalya-vip-transfer.jpg"
            alt={t(labels.imageAlt, fill)}
            fill
            priority
            sizes="(min-width: 1024px) 64rem, 100vw"
            className="object-cover"
          />
        </div>
      </section>

      {/* --- Metin gövdesi -------------------------------------------------- */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          {/* 1) Giriş ------------------------------------------------------- */}
          <Reveal className="flex flex-col gap-5 text-base leading-relaxed text-cream-300 text-pretty">
            {/* İlk paragraf daha aydınlık: sayfaya giren gözün tutunduğu yer. */}
            <p className="text-cream-100">{t(labels.intro.p1, fill)}</p>
            <p>{t(labels.intro.p2, fill)}</p>
          </Reveal>

          {/* 2) Havalimanında karşılama ------------------------------------- */}
          <Prose title={labels.welcome.title} fill={fill}>
            <p>{t(labels.welcome.body, fill)}</p>
          </Prose>

          {/* 3) Filo -------------------------------------------------------- */}
          <Prose title={labels.fleet.title} fill={fill}>
            <p>{t(labels.fleet.body, fill)}</p>
          </Prose>

          {/* 4) Mesafe & süre — BÖLGEYE ÖZEL --------------------------------- */}
          <Prose title={labels.distance.title} fill={fill}>
            <p>{t(labels.distance.body, fill)}</p>
            <p>{labels.distance.note}</p>
          </Prose>

          {/* 5) Konfor ------------------------------------------------------ */}
          <Prose title={labels.comfort.title} fill={fill}>
            <p>{labels.comfort.intro}</p>
            <BulletList items={labels.comfort.items} />
          </Prose>

          {/* 6) Neden biz --------------------------------------------------- */}
          <Prose title={labels.why.title} fill={fill}>
            <p>{labels.why.intro}</p>
            <BulletList items={labels.why.items} />
            <p>{t(labels.why.closing, fill)}</p>
          </Prose>

          {/* 7) Rezervasyon + CTA ------------------------------------------- */}
          <Prose title={labels.booking.title} fill={fill}>
            <p>{t(labels.booking.body, fill)}</p>
          </Prose>

          <Reveal className="mt-10 text-center">
            <p className="font-display text-xl text-cream-50">
              {labels.booking.ctaTitle}
            </p>

            <Link
              href={bookingHref}
              className="group mt-6 inline-flex items-center gap-2 rounded-sm bg-linear-to-r from-gold-300 via-gold-500 to-[#c87f2f] px-8 py-4 text-base font-medium text-noir-950 transition-opacity hover:opacity-90"
            >
              {labels.booking.cta}
              <ArrowRightIcon className="size-5 transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}

/**
 * Başlıklı metin bloğu.
 *
 * Başlık de yer tutucu içerebilir (bölüm 4 odak anahtar kelimeyi taşır),
 * bu yüzden `fill` buraya da geçirilir.
 */
function Prose({
  title,
  fill,
  children,
}: {
  title: string;
  fill: Record<string, string>;
  children: React.ReactNode;
}) {
  return (
    <Reveal className="mt-10">
      <h3 className="font-display text-xl text-cream-50 text-balance sm:text-2xl">
        {t(title, fill)}
      </h3>

      <div className="mt-4 flex flex-col gap-4 text-base leading-relaxed text-cream-300 text-pretty">
        {children}
      </div>
    </Reveal>
  );
}

/** Altın işaretli madde listesi. */
function BulletList({ items }: { items: readonly string[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-2 size-1.5 shrink-0 rounded-full bg-gold-500"
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
