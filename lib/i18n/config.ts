/**
 * ÇOK DİLLİ YAPI — TEK KAYNAK.
 *
 * Burada üç şey tanımlanır:
 *   1. Desteklenen diller ve her birinin dil kodları,
 *   2. Sayfaların iç (dosya sistemi) adları,
 *   3. Bu sayfaların her dildeki HALKA AÇIK adres parçaları.
 *
 * (2) ve (3) bilerek AYRIDIR. Klasör adları İngilizce ve sabittir
 * (app/[locale]/(public)/about), ziyaretçinin gördüğü adres ise dile göre
 * değişir (/de/ueber-uns, /tr/hakkimizda, /en/about-us). Aradaki eşleme
 * next.config.ts içindeki rewrite kurallarıyla kurulur; oradaki kurallar da
 * bu dosyadan ÜRETİLİR, elle yazılmaz.
 *
 * Bu dosya bilerek BAĞIMLILIKSIZDIR: proxy, next.config, sunucu bileşenleri
 * ve client bileşenleri aynı veriyi okuyabilsin diye.
 */

/** Desteklenen diller. Sıra, dil seçicideki gösterim sırasıdır. */
export const LOCALES = ["de", "tr", "en"] as const;

export type Locale = (typeof LOCALES)[number];

/**
 * Dil tercihi olmayan ziyaretçinin göreceği dil.
 * Alan adı .de ve canlı sitenin ana kitlesi Almanca konuşuyor.
 */
export const DEFAULT_LOCALE: Locale = "de";

export type LocaleMeta = {
  /** Dil seçicideki kısa etiket. */
  label: string;
  /** Dilin kendi adı (aria-label ve title için). */
  name: string;
  /** <html lang="…"> değeri. */
  htmlLang: string;
  /** <link rel="alternate" hreflang="…"> değeri. */
  hrefLang: string;
  /** Open Graph og:locale değeri. */
  ogLocale: string;
};

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  de: {
    label: "DE",
    name: "Deutsch",
    htmlLang: "de",
    hrefLang: "de-DE",
    ogLocale: "de_DE",
  },
  tr: {
    label: "TR",
    name: "Türkçe",
    htmlLang: "tr",
    hrefLang: "tr-TR",
    ogLocale: "tr_TR",
  },
  en: {
    label: "EN",
    name: "English",
    htmlLang: "en",
    hrefLang: "en",
    ogLocale: "en_US",
  },
};

/** Bilinmeyen bir değerin desteklenen bir dil olup olmadığını kontrol eder. */
export function hasLocale(value: string | undefined): value is Locale {
  return (
    typeof value === "string" && (LOCALES as readonly string[]).includes(value)
  );
}

// ---------------------------------------------------------------------------
// Rotalar
// ---------------------------------------------------------------------------

/** Halka açık sayfaların iç kimlikleri. */
export const ROUTE_KEYS = [
  "home",
  "hotels",
  /** Otel detay sayfalarının kökü: /tr/hoteltransfer/<otel-slug> */
  "hotelTransfer",
  "about",
  "references",
  "blog",
  "contact",
  "booking",
  /** KVKK/GDPR aydınlatma metni. Menüde değil, Footer'da. */
  "privacy",
] as const;

export type RouteKey = (typeof ROUTE_KEYS)[number];

/**
 * Header/Footer menüsünde görünen rotalar ve sıraları.
 *
 * `hotelTransfer` ve `booking` MENÜDE YOKTUR: ilki otel detay sayfalarının
 * kökü (tek başına anlamlı bir hedef değil), ikincisi ayrı bir çağrı butonu.
 * Tip de bunu yansıtır — sözlükteki `nav` sözlüğünde yalnızca bu anahtarlar
 * bulunur, dolayısıyla `dict.nav[key]` her zaman güvenlidir.
 */
export type NavRouteKey = Extract<
  RouteKey,
  "home" | "hotels" | "about" | "references" | "blog" | "contact"
>;

export const NAV_ROUTE_KEYS: readonly NavRouteKey[] = [
  "home",
  "hotels",
  "about",
  "references",
  "blog",
  "contact",
];

/**
 * Klasör adı (app/[locale]/(public)/<segment>).
 * Ana sayfa için boş dizedir.
 */
export const CANONICAL_SEGMENT: Record<RouteKey, string> = {
  home: "",
  hotels: "hotels",
  hotelTransfer: "hoteltransfer",
  about: "about",
  references: "references",
  blog: "blog",
  contact: "contact",
  booking: "booking",
  privacy: "privacy",
};

/**
 * Ziyaretçinin adres çubuğunda gördüğü, dile göre değişen adres parçası.
 *
 * Almanca ve Türkçe adreslerin kendi dillerinde olması bu sektörde gerçek bir
 * arama motoru avantajıdır ("flughafentransfer antalya buchung" gibi
 * aramalarda adresin kendisi de eşleşir).
 */
export const ROUTE_SEGMENTS: Record<RouteKey, Record<Locale, string>> = {
  home: { de: "", tr: "", en: "" },
  hotels: { de: "hotels", tr: "hotels", en: "hotels" },
  /**
   * Otel detay adresleri üç dilde de "hoteltransfer" kalır: canlı sitedeki
   * yapı budur ve bu adresler zaten indekslenmiş durumda; çevirmek mevcut
   * bağlantıları kırardı.
   */
  hotelTransfer: {
    de: "hoteltransfer",
    tr: "hoteltransfer",
    en: "hoteltransfer",
  },
  about: { de: "ueber-uns", tr: "hakkimizda", en: "about-us" },
  references: { de: "referenzen", tr: "referanslarimiz", en: "references" },
  blog: { de: "blog", tr: "blog", en: "blog" },
  contact: { de: "kontakt", tr: "iletisim", en: "contact" },
  booking: { de: "buchung", tr: "rezervasyon", en: "booking" },
  privacy: {
    de: "datenschutz",
    tr: "gizlilik-politikasi",
    en: "privacy-policy",
  },
};

/** Bir sayfanın verilen dildeki tam adresi. Örn. pathFor("about", "de") → /de/ueber-uns */
export function pathFor(key: RouteKey, locale: Locale): string {
  const segment = ROUTE_SEGMENTS[key][locale];
  return segment ? `/${locale}/${segment}` : `/${locale}`;
}

/** Adres parçasından rota kimliğini bulur (o dilin parçasıyla eşleşir). */
export function routeKeyFromSegment(
  segment: string,
  locale: Locale,
): RouteKey | undefined {
  return ROUTE_KEYS.find((key) => ROUTE_SEGMENTS[key][locale] === segment);
}

/**
 * Adres parçasını HERHANGİ bir dilde arar.
 *
 * Dil öneki olmayan bir adres geldiğinde kullanılır: ziyaretçi elle
 * "/kontakt" yazdıysa ya da eski bir linke tıkladıysa, tarayıcısı Türkçe olsa
 * bile hangi sayfayı istediğini anlayıp onu /tr/iletisim adresine
 * gönderebilelim diye. Klasör adları da (örn. "about") kabul edilir.
 */
export function findRouteKeyInAnyLocale(
  segment: string,
): RouteKey | undefined {
  if (segment === "") return "home";

  return ROUTE_KEYS.find(
    (key) =>
      CANONICAL_SEGMENT[key] === segment ||
      LOCALES.some((locale) => ROUTE_SEGMENTS[key][locale] === segment),
  );
}

/**
 * Bir adresi başka bir dile çevirir.
 * Örn. switchLocalePath("/de/ueber-uns", "tr") → "/tr/hakkimizda"
 *
 * `findRouteKeyInAnyLocale` KULLANILIR, o dile özel arama DEĞİL. Sebebi:
 * sayfa gerçekte klasör adı altında (/de/about) render edilip ziyaretçiye
 * rewrite ile /de/ueber-uns olarak sunulur. Bu yüzden `usePathname()` sunucu
 * render'ında klasör adını, tarayıcıda ise yerelleştirilmiş adresi döndürür —
 * iki biçim de tanınmak zorundadır, yoksa dil seçici sunucudan yanlış adresle
 * gelirdi.
 *
 * Tanınmayan bir adres verilirse hedef dilin ana sayfasına düşer: dil
 * değiştirmek hiçbir zaman 404 üretmemelidir.
 */
export function switchLocalePath(pathname: string, target: Locale): string {
  const [, maybeLocale, ...rest] = pathname.split("/");

  if (!hasLocale(maybeLocale)) return `/${target}`;

  // Alt sayfaları olan rotalar için ilk parça yeterli (örn. /blog/yazi-adi).
  const [segment, ...deeper] = rest;
  const key = findRouteKeyInAnyLocale(segment ?? "");

  if (!key) return `/${target}`;

  const base = pathFor(key, target);
  return deeper.length > 0 ? `${base}/${deeper.join("/")}` : base;
}

/**
 * Bir adresin hangi sayfaya karşılık geldiğini bulur.
 * Header'daki "aktif menü" işareti bunu kullanır — ham adres karşılaştırmak
 * rewrite yüzünden sunucu ve tarayıcıda farklı sonuç verirdi.
 */
export function routeKeyFromPathname(pathname: string): RouteKey | undefined {
  const [, maybeLocale, segment = ""] = pathname.split("/");

  if (!hasLocale(maybeLocale)) return undefined;

  return findRouteKeyInAnyLocale(segment);
}

/**
 * next.config.ts için rewrite ve redirect kuralları.
 *
 * • rewrite : ziyaretçinin gördüğü yerelleştirilmiş adres → gerçek klasör
 *             (/de/ueber-uns → /de/about)
 * • redirect: klasör adının doğrudan kullanılması → yerelleştirilmiş adres
 *             (/de/about → /de/ueber-uns). Aksi halde aynı içerik iki
 *             adresten açılır ve arama motoru bunu kopya içerik sayar.
 *
 * Adres parçası klasör adıyla zaten aynıysa (örn. /en/blog) kural üretilmez.
 */
export function buildLocalizedRouteRules() {
  const rewrites: { source: string; destination: string }[] = [];
  const redirects: { source: string; destination: string; permanent: true }[] =
    [];

  for (const key of ROUTE_KEYS) {
    const canonical = CANONICAL_SEGMENT[key];
    if (canonical === "") continue; // Ana sayfa: /de zaten doğrudan eşleşir.

    for (const locale of LOCALES) {
      const publicSegment = ROUTE_SEGMENTS[key][locale];
      if (publicSegment === canonical) continue;

      rewrites.push({
        source: `/${locale}/${publicSegment}`,
        destination: `/${locale}/${canonical}`,
      });

      redirects.push({
        source: `/${locale}/${canonical}`,
        destination: `/${locale}/${publicSegment}`,
        permanent: true,
      });
    }
  }

  return { rewrites, redirects };
}
