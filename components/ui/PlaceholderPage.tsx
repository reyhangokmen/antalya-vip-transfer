import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ComingSoon } from "@/components/ui/ComingSoon";
import { hasLocale, pathFor, type RouteKey } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { buildLanguageAlternates } from "@/lib/seo";

/**
 * İçeriği henüz yazılmamış sayfalar.
 *
 * "home" ve "about" hariçtir: ikisinin de gerçek içeriği yazıldı ve kendi
 * sayfalarını kuruyorlar. Bir sayfa yer tutucu olmaktan çıktığında bu
 * birleşimden çıkarılır; böylece sözlükteki `title`/`body` anahtarları da
 * gereksiz yere taşınmaz.
 */
export type PlaceholderRouteKey = Exclude<
  RouteKey,
  | "home"
  | "about"
  | "hotels"
  | "hotelTransfer"
  | "booking"
  | "blog"
  /* Gizlilik politikasının kendi içeriği ve kendi metadata'sı var. */
  | "privacy"
  /* İletişim sayfası artık gerçek içerikli. */
  | "contact"
>;

/**
 * Yer tutucu sayfaların ortak metadata'sı.
 *
 * `robots: noindex` bilinçlidir: içeriği hazır olmayan bir sayfanın Google'da
 * listelenmesi hem kullanıcıyı hem markayı zarara uğratır. İçerik yazıldığında
 * o sayfa bu yardımcıyı bırakıp `buildPageMetadata` kullanmalıdır.
 *
 * `follow: true` kalır — sayfa indekslenmese de içindeki linkler taransın.
 */
export async function buildPlaceholderMetadata(
  locale: string,
  routeKey: PlaceholderRouteKey,
): Promise<Metadata> {
  if (!hasLocale(locale)) return {};

  const dict = await getDictionary(locale);
  const page = dict.pages[routeKey];

  return {
    title: page.metaTitle,
    description: page.metaDescription,
    robots: { index: false, follow: true },
    alternates: {
      canonical: pathFor(routeKey, locale),
      languages: buildLanguageAlternates(routeKey),
    },
  };
}

/**
 * Yer tutucu sayfa gövdesi.
 *
 * Beş sayfa (Hotels, Hakkımızda, Referanslarımız, Blog, İletişim) aynı
 * iskeleti paylaşır; tek fark sözlükteki metin anahtarıdır. Her biri için
 * ayrı bir kopya yazmak yerine burada topluyoruz.
 */
export async function PlaceholderPage({
  locale,
  routeKey,
}: {
  locale: string;
  routeKey: PlaceholderRouteKey;
}) {
  if (!hasLocale(locale)) notFound();

  const dict = await getDictionary(locale);
  const page = dict.pages[routeKey];

  return (
    <ComingSoon
      locale={locale}
      dict={dict}
      title={page.title}
      description={page.body}
    />
  );
}
