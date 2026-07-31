import type { MetadataRoute } from "next";

import { SITE_URL } from "@/data/site";
import {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_META,
  pathFor,
  type RouteKey,
} from "@/lib/i18n/config";

/**
 * /sitemap.xml
 *
 * Her sayfa ÜÇ DİLDE de listelenir ve her kayıt kendi dil kardeşlerini
 * `alternates.languages` ile bildirir — arama motoru üç adresin aynı içeriğin
 * farklı dilleri olduğunu buradan da anlar (hreflang etiketleri sayfaların
 * <head> bölümünde de var; ikisi birbirini destekler).
 *
 * NOT: Listedeki bazı sayfalar şu an yer tutucudur ve kendi `metadata.robots`
 * ayarlarıyla `noindex` işaretlidir. Bu bir çelişki değildir: sitemap
 * "bu adresler sitenin planlanan yapısıdır" der, `noindex` ise "henüz
 * indeksleme" der ve ikisinden `noindex` bağlayıcıdır. İçerik yazılıp o
 * sayfalardaki `robots` ayarı kalktığında sitemap'te değişiklik gerekmez.
 */

type Route = {
  key: RouteKey;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
};

const ROUTES: readonly Route[] = [
  { key: "home", changeFrequency: "weekly", priority: 1 },
  { key: "booking", changeFrequency: "monthly", priority: 0.9 },
  { key: "hotels", changeFrequency: "monthly", priority: 0.7 },
  { key: "about", changeFrequency: "monthly", priority: 0.7 },
  { key: "references", changeFrequency: "monthly", priority: 0.7 },
  { key: "blog", changeFrequency: "weekly", priority: 0.6 },
  { key: "contact", changeFrequency: "yearly", priority: 0.5 },
];

/** Bir sayfanın tüm dil sürümlerinin hreflang haritası (mutlak adreslerle). */
function languagesFor(key: RouteKey): Record<string, string> {
  const languages: Record<string, string> = {};

  for (const locale of LOCALES) {
    languages[LOCALE_META[locale].hrefLang] = `${SITE_URL}${pathFor(key, locale)}`;
  }

  languages["x-default"] = `${SITE_URL}${pathFor(key, DEFAULT_LOCALE)}`;

  return languages;
}

export default function sitemap(): MetadataRoute.Sitemap {
  // Build anında sabitlenir; her yayında güncellenir.
  const lastModified = new Date();

  return ROUTES.flatMap((route) =>
    LOCALES.map((locale) => ({
      url: `${SITE_URL}${pathFor(route.key, locale)}`,
      lastModified,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
      alternates: { languages: languagesFor(route.key) },
    })),
  );
}
