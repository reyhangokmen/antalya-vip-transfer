import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { HotelDetailContent } from "@/components/hotels/HotelDetailContent";
import { RegionTransferContent } from "@/components/regions/RegionTransferContent";
import { HOTELS, findHotel } from "@/data/hotels";
import {
  TRANSFER_PRICES,
  findRegionByTransferSlug,
  regionTransferSlug,
  type TransferPrice,
} from "@/data/prices";
import { AIRPORT_SLUG } from "@/lib/regions";
import { LOCALES, hasLocale, pathFor, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { t } from "@/lib/i18n/format";
import { buildLanguageAlternates } from "@/lib/seo";
import { SITE_NAME } from "@/data/site";
import { OG_IMAGE } from "@/lib/seo";

type PageProps = { params: Promise<{ locale: string; slug: string }> };

/**
 * /hoteltransfer/<parça> ADRESİ İKİ SAYFA TİPİNİ BARINDIRIR:
 *
 *   • BÖLGE sayfası — /hoteltransfer/antalya-havalimani-konyaalti-vip-transfer
 *   • OTEL sayfası   — /hoteltransfer/acar-pansiyon
 *
 * NEDEN AYNI DİNAMİK SEGMENT: Next.js aynı yolda iki farklı dinamik segment
 * adına izin vermiyor ("Ambiguous app routes detected" ile derleme durur), bu
 * yüzden ayrı bir `[region]` klasörü açılamaz. Ayrım burada, adres parçasının
 * BİÇİMİNDEN yapılır: bölge adresleri "antalya-havalimani-…-vip-transfer"
 * kalıbını taşır, otel slug'ları taşımaz. Çözümleme mantığının tek yeri
 * data/prices.ts → `findRegionByTransferSlug`.
 *
 * Sıra önemlidir: önce bölge denenir. Bir otelin slug'ı bu uzun kalıba
 * benzemediği için çakışma riski yoktur.
 */
function resolveSlug(slug: string) {
  const region = findRegionByTransferSlug(slug);
  if (region) return { kind: "region" as const, region };

  const hotel = findHotel(slug);
  if (hotel) return { kind: "hotel" as const, hotel };

  return { kind: "unknown" as const };
}

/**
 * Tüm bölge × dil ve otel × dil kombinasyonlarını build sırasında üretir.
 *
 * Üst segmentteki `[locale]` da burada birlikte döndürülür; iç içe dinamik
 * rotalarda tüm parçaların birlikte verilmesi gerekir.
 *
 * Bölge ve otel listeleri büyüdükçe üretilen sayfa sayısı da artar — kodda
 * değişiklik gerekmez.
 */
export function generateStaticParams() {
  return LOCALES.flatMap((locale) => [
    ...TRANSFER_PRICES.map((price) => ({
      locale,
      slug: regionTransferSlug(price),
    })),
    ...HOTELS.map((hotel) => ({ locale, slug: hotel.slug })),
  ]);
}

/**
 * Bölge sayfasının hreflang haritası.
 *
 * Adres parçası üç dilde de aynı olduğu için harita rota kökünden türetilip
 * bölge slug'ı eklenerek kurulur (otel sayfalarındaki mantığın aynısı).
 */
function regionLanguages(price: TransferPrice): Record<string, string> {
  const slug = regionTransferSlug(price);

  return Object.fromEntries(
    Object.entries(buildLanguageAlternates("hotelTransfer")).map(
      ([lang, base]) => [lang, `${base}/${slug}`],
    ),
  );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(locale)) return {};

  const resolved = resolveSlug(slug);
  const dict = await getDictionary(locale);

  if (resolved.kind === "region") {
    const { region } = resolved;
    const fill = { region: region.region };

    const title = t(dict.regionTransfer.metaTitle, fill);
    const description = t(dict.regionTransfer.metaDescription, fill);
    const path = `${pathFor("hotelTransfer", locale)}/${regionTransferSlug(region)}`;

    return {
      title: { absolute: title },
      description,
      alternates: { canonical: path, languages: regionLanguages(region) },
      openGraph: {
        type: "website",
        siteName: SITE_NAME,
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

  if (resolved.kind !== "hotel") return {};

  const { hotel } = resolved;
  const fill = { hotel: hotel.name };

  const title = t(dict.hotelDetail.metaTitle, fill);
  const description = t(dict.hotelDetail.metaDescription, fill);
  const path = `${pathFor("hotelTransfer", locale)}/${hotel.slug}`;

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: path,
      /**
       * Otel adresleri üç dilde de aynı olduğu için hreflang haritası
       * rota kökünden türetilip otel slug'ı eklenerek kurulur.
       */
      languages: Object.fromEntries(
        Object.entries(buildLanguageAlternates("hotelTransfer")).map(
          ([lang, base]) => [lang, `${base}/${hotel.slug}`],
        ),
      ),
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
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
 * OTEL VE BÖLGE DETAY SAYFASI.
 *
 * İçerik tek şablondan gelir (bölge için RegionTransferContent, otel için
 * HotelDetailContent); her hedef için ayrı metin yazılmaz.
 */
export default async function HotelTransferPage({ params }: PageProps) {
  const { locale, slug } = await params;
  if (!hasLocale(locale)) notFound();

  const resolved = resolveSlug(slug);
  if (resolved.kind === "unknown") notFound();

  const dict = await getDictionary(locale);

  if (resolved.kind === "region") {
    return (
      <RegionTransferContent
        price={resolved.region}
        labels={dict.regionTransfer}
        locale={locale}
        bookingHref={bookingHrefForRegion(resolved.region, locale)}
      />
    );
  }

  return (
    <HotelDetailContent
      hotel={resolved.hotel}
      labels={dict.hotelDetail}
      /* Otelin kendi slug'ı taşınır; rezervasyon sayfası bunu bölgeye
         çevirip varış noktasını ön seçili getirir. */
      bookingHref={`${pathFor("booking", locale)}?dropoff=${resolved.hotel.slug}`}
    />
  );
}

/**
 * Bölge sayfasının "Hızlı Rezervasyon" hedefi.
 *
 * Otel sayfasından farklı olarak ALIŞ NOKTASI da taşınır: bölge sayfası
 * zaten "Antalya Havalimanı → bölge" rotasını anlatır, ziyaretçiyi forma
 * indirip aynı iki alanı tekrar seçtirmenin anlamı yok.
 */
function bookingHrefForRegion(price: TransferPrice, locale: Locale): string {
  const params = new URLSearchParams({
    pickup: AIRPORT_SLUG,
    dropoff: price.slug,
  });

  return `${pathFor("booking", locale)}?${params.toString()}`;
}
