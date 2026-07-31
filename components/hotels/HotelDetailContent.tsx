import Image from "next/image";
import Link from "next/link";

import type { Hotel } from "@/data/hotels";
import { findLocation } from "@/data/locations";
import { SITE_NAME } from "@/data/site";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { JsonLd } from "@/components/ui/JsonLd";
import { Reveal } from "@/components/ui/Reveal";
import { t } from "@/lib/i18n/format";
import type { Dictionary } from "@/messages/tr";

/**
 * Otel adını şablona yerleştirip üç paragrafı üretir.
 *
 * Metinler sözlükte durur (`hotelDetail.paragraphs`), bu fonksiyon yalnızca
 * `{hotel}` yer tutucusunu doldurur — 100+ otel için 100+ metin yazılmaz,
 * şablon değişince tüm sayfalar aynı anda güncellenir.
 *
 * ANAHTAR KELİME YERLEŞİMİ (odak kelime = otel adı):
 *   • 1. paragraf → 2 kez, İLK CÜMLELERDE (sayfa başına ağırlık verilir)
 *   • 2. paragraf → 2 kez, doğal bağlamda
 *   • 3. paragraf → 1 kez, kapanış çağrısında
 * Toplam 5 geçiş / ~300 kelime ≈ %1,7 — "keyword stuffing" sınırının
 * belirgin biçimde altında. Tekrarların bir kısmı bilerek dolaylı
 * referanslarla ("bu otel", "otelin kapısı") çeşitlendirilmiştir.
 */
export function generateHotelDescription(
  hotelName: string,
  paragraphs: Dictionary["hotelDetail"]["paragraphs"],
): { paragraph1: string; paragraph2: string; paragraph3: string } {
  const fill = { hotel: hotelName };

  return {
    paragraph1: t(paragraphs[0], fill),
    paragraph2: t(paragraphs[1], fill),
    paragraph3: t(paragraphs[2], fill),
  };
}

/**
 * OTEL DETAY SAYFASININ GÖVDESİ — TEK ŞABLON, TÜM OTELLER.
 *
 * Başlık hiyerarşisi bilinçlidir:
 *   h1 → sade otel adı (odak anahtar kelime, tek başına)
 *   h2 → "Antalya Havalimanından {otel} için VIP Transfer"
 * Görsel alt metni de otel adını taşır.
 */
export function HotelDetailContent({
  hotel,
  labels,
  bookingHref,
}: {
  hotel: Hotel;
  labels: Dictionary["hotelDetail"];
  /** "Hızlı Rezervasyon" hedefi — otel bilgisini query param'la taşır. */
  bookingHref: string;
}) {
  const location = findLocation(hotel.region);
  const fill = { hotel: hotel.name };
  const { paragraph1, paragraph2, paragraph3 } = generateHotelDescription(
    hotel.name,
    labels.paragraphs,
  );

  /**
   * Transfer hizmetinin yapısal verisi.
   *
   * `areaServed` otel adını taşır: arama motoru bu sayfanın hangi hedefe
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
    areaServed: hotel.name,
  };

  return (
    <>
      <JsonLd data={serviceSchema} />

      {/* --- Üst bölüm ---------------------------------------------------- */}
      <section className="border-b border-noir-800 bg-noir-900 pt-32 pb-12 sm:pt-40">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="eyebrow">{labels.eyebrow}</p>

          {/* Odak anahtar kelime — sade ve tek başına. */}
          <h1 className="mt-4 font-display text-3xl leading-tight text-cream-50 text-balance sm:text-4xl lg:text-5xl">
            {hotel.name}
          </h1>

          <h2 className="mt-4 text-lg text-gold-400 text-pretty sm:text-xl">
            {t(labels.subtitle, fill)}
          </h2>

          <p className="mt-2 text-sm text-cream-500">
            {t(labels.route, fill)}
            {location ? ` · ${location.name}` : ""}
          </p>
        </div>
      </section>

      {/* --- Öne çıkan görsel --------------------------------------------- */}
      <section className="mx-auto max-w-5xl px-4 pt-10 sm:px-6 lg:px-8">
        {/* TODO: Placeholder. Otel bazlı görsel eklendiğinde `hotel` kaydına
            bir `image` alanı konup burada kullanılabilir. */}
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

      {/* --- Tanıtım metni (3 paragraf) ------------------------------------ */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col gap-5 text-base leading-relaxed text-cream-300 text-pretty">
            {/* İlk paragraf daha aydınlık: sayfaya giren gözün tutunduğu yer. */}
            <p className="text-cream-100">{paragraph1}</p>
            <p>{paragraph2}</p>
            <p>{paragraph3}</p>
          </Reveal>

          <Reveal className="mt-12 text-center">
            <Link
              href={bookingHref}
              className="group inline-flex items-center gap-2 rounded-sm bg-linear-to-r from-gold-300 via-gold-500 to-[#c87f2f] px-8 py-4 text-base font-medium text-noir-950 transition-opacity hover:opacity-90"
            >
              {labels.cta}
              <ArrowRightIcon className="size-5 transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
