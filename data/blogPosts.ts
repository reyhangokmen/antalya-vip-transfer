import type { Localized } from "@/lib/i18n/localized";

/**
 * BLOG YAZILARI — TEK KAYNAK.
 *
 * Hem ana sayfadaki önizleme bölümü (components/home/BlogSection.tsx) hem de
 * /blog liste sayfası (components/blog/BlogGrid.tsx) BU DİZİYİ okur. Yazı
 * eklemek tek bir satır eklemektir; iki taraf da kendiliğinden güncellenir.
 *
 * TODO: Yazı GÖVDELERİ henüz yok — /blog/[slug] sayfası şimdilik yer
 * tutucudur. Gövdeler geldiğinde bu kayda bir `body` alanı eklenecek veya
 * içerik bir CMS'ten okunacak; liste tarafı etkilenmeyecek.
 */

/** Kategori anahtarı — etiket metinleri sözlükte (`blogPage.categories`). */
export type BlogCategory = "general";

export type BlogPost = {
  id: number;
  slug: string;
  category: BlogCategory;
  title: Localized;
  /** Kartta gösterilen kısa özet (1-2 cümle). */
  excerpt: Localized;
  /** public/ altındaki kapak görseli. */
  image: string;
  /** Görselin açıklayıcı alt metni (SEO + erişilebilirlik). */
  imageAlt: Localized;
  /** ISO tarih — <time dateTime> ve sıralama için. */
  publishedAt: string;
  /** Tahmini okuma süresi (dakika). */
  readingMinutes: number;
};

export const BLOG_POSTS: readonly BlogPost[] = [
  {
    id: 1,
    slug: "antalya-ozel-transfer-en-iyi-fiyat-garantisi",
    category: "general",
    image: "/images/blog/blog-01.jpg",
    publishedAt: "2026-05-12",
    readingMinutes: 6,
    title: {
      tr: "Antalya'da Özel Transfer: En İyi Fiyat Garantisi ve Kanıtlanmış Kalite ile VIP Deneyim",
      en: "Private Transfers in Antalya: A VIP Experience with a Best-Price Guarantee and Proven Quality",
      de: "Privattransfer in Antalya: VIP-Erlebnis mit Bestpreisgarantie und geprüfter Qualität",
    },
    excerpt: {
      tr: "Sabit fiyat, sertifikalı şoför ve bakımlı araç bir arada olduğunda transfer bir masraf değil, tatilin ilk konfor anı oluyor.",
      en: "When a fixed price, a certified chauffeur and a well-kept car come together, the transfer stops being a cost and becomes the first comfortable moment of the holiday.",
      de: "Wenn Festpreis, zertifizierter Fahrer und gepflegtes Fahrzeug zusammenkommen, ist der Transfer kein Kostenpunkt mehr, sondern der erste komfortable Moment des Urlaubs.",
    },
    imageAlt: {
      tr: "Antalya'da sabit fiyatlı özel VIP transfer aracı ve profesyonel şoför",
      en: "Fixed-price private VIP transfer vehicle and professional chauffeur in Antalya",
      de: "Privates VIP-Transferfahrzeug zum Festpreis mit professionellem Fahrer in Antalya",
    },
  },
  {
    id: 2,
    slug: "vip-transfer-neden-taksiden-uygun",
    category: "general",
    image: "/images/blog/blog-02.jpg",
    publishedAt: "2026-04-28",
    readingMinutes: 8,
    title: {
      tr: "Antalya Havalimanından VIP Transfer Neden Taksiden Daha Uygun?",
      en: "Why Is a VIP Transfer from Antalya Airport Better Value Than a Taxi?",
      de: "Warum ist ein VIP-Transfer ab Flughafen Antalya günstiger als ein Taxi?",
    },
    excerpt: {
      tr: "Taksimetre, bagaj ücreti ve gece tarifesi yan yana konduğunda araç başına sabit fiyat çoğu zaman daha ucuza geliyor.",
      en: "Put the meter, luggage surcharges and night tariffs side by side and a fixed price per vehicle usually works out cheaper.",
      de: "Stellt man Taxameter, Gepäckzuschlag und Nachttarif nebeneinander, ist der Festpreis pro Fahrzeug meist günstiger.",
    },
    imageAlt: {
      tr: "Antalya havalimanı otoparkında bekleyen VIP transfer aracı ve taksi karşılaştırması",
      en: "VIP transfer vehicle waiting at Antalya airport car park compared with a taxi",
      de: "VIP-Transferfahrzeug am Parkplatz des Flughafens Antalya im Vergleich zum Taxi",
    },
  },
  {
    id: 3,
    slug: "antalyada-gorulmesi-gereken-5-rota",
    category: "general",
    image: "/images/blog/blog-03.jpg",
    publishedAt: "2026-04-09",
    readingMinutes: 7,
    title: {
      tr: "Antalya'da Görülmesi Gereken Yerler: Tatilinizi Unutulmaz Kılacak 5 Muhteşem Rota",
      en: "Must-See Places in Antalya: Five Routes That Will Make Your Holiday Unforgettable",
      de: "Sehenswürdigkeiten in Antalya: Fünf Routen, die Ihren Urlaub unvergesslich machen",
    },
    excerpt: {
      tr: "Side'nin antik tiyatrosundan Olimpos'un koylarına, bir günde çıkılıp akşam otele dönülebilen beş rota.",
      en: "From the ancient theatre of Side to the coves of Olympos — five routes you can do in a day and still be back at your hotel by evening.",
      de: "Vom antiken Theater in Side bis zu den Buchten von Olympos — fünf Routen für einen Tag, abends sind Sie zurück im Hotel.",
    },
    imageAlt: {
      tr: "Antalya çevresindeki antik kentler ve koylara giden gezi rotası",
      en: "Sightseeing route to the ancient cities and bays around Antalya",
      de: "Ausflugsroute zu den antiken Städten und Buchten rund um Antalya",
    },
  },
  {
    id: 4,
    slug: "kolay-tatil-baslangici-havalimani-transferi",
    category: "general",
    image: "/images/blog/blog-04.jpg",
    publishedAt: "2026-03-22",
    readingMinutes: 5,
    title: {
      tr: "Antalya'da Kolay Bir Tatile Başlangıç İçin İpuçları: Havalimanı Transferinin Önemi",
      en: "Tips for an Easy Start to Your Antalya Holiday: Why the Airport Transfer Matters",
      de: "Tipps für einen entspannten Urlaubsstart in Antalya: Warum der Flughafentransfer zählt",
    },
    excerpt: {
      tr: "Uçuş bilgisini önceden paylaşmaktan bebek koltuğu talebine kadar, varış gününü kolaylaştıran küçük hazırlıklar.",
      en: "From sharing your flight details in advance to requesting a child seat — small preparations that make arrival day easier.",
      de: "Vom rechtzeitigen Übermitteln der Flugdaten bis zum Kindersitz — kleine Vorbereitungen, die den Ankunftstag erleichtern.",
    },
    imageAlt: {
      tr: "Çocuk koltuğu hazırlanmış, aileler için Antalya havalimanı transfer aracı",
      en: "Antalya airport transfer vehicle prepared for families with a child seat",
      de: "Antalya-Flughafentransferfahrzeug mit Kindersitz für Familien",
    },
  },
  {
    id: 5,
    slug: "konforlu-ve-stressiz-ulasimin-yolu",
    category: "general",
    image: "/images/blog/blog-05.jpg",
    publishedAt: "2026-03-04",
    readingMinutes: 6,
    title: {
      tr: "Antalya Havalimanından Konforlu ve Stressiz Ulaşımın Yolu",
      en: "The Route to Comfortable, Stress-Free Transport from Antalya Airport",
      de: "Der Weg zu komfortablem und stressfreiem Transport ab Flughafen Antalya",
    },
    excerpt: {
      tr: "Terminal çıkışında kuyruk beklemeden, fiyatı önceden bilinen bir araca binmenin nasıl mümkün olduğunu anlatıyoruz.",
      en: "How you can step out of the terminal and into a car whose price you already know, without queueing.",
      de: "Wie Sie ohne Warteschlange aus dem Terminal in ein Fahrzeug steigen, dessen Preis Sie bereits kennen.",
    },
    imageAlt: {
      tr: "Antalya havalimanı terminal çıkışında misafirini bekleyen VIP transfer şoförü",
      en: "VIP transfer chauffeur waiting for a guest at the Antalya airport terminal exit",
      de: "VIP-Transferfahrer wartet am Terminalausgang des Flughafens Antalya auf einen Gast",
    },
  },
];

/** Slug'a karşılık gelen yazı; tanınmayan değer için `undefined`. */
export function findBlogPost(slug: string | undefined): BlogPost | undefined {
  if (!slug) return undefined;
  return BLOG_POSTS.find((post) => post.slug === slug);
}

/** Ana sayfadaki önizlemede gösterilen yazı sayısı. */
export const HOME_PREVIEW_COUNT = 4;
