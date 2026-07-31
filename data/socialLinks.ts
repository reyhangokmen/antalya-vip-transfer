import { SiInstagram, SiTripadvisor } from "react-icons/si";

import { GoogleLogo } from "@/components/icons/GoogleLogo";

/**
 * SOSYAL MEDYA PLATFORMLARI — TEK KAYNAK.
 *
 * Logolar iki kaynaktan gelir:
 *   • Tripadvisor ve Instagram → `react-icons` (Simple Icons). Bu iki marka
 *     tek renkli logolarıyla tanınır, set onları doğru veriyor.
 *   • Google → components/icons/GoogleLogo.tsx. Simple Icons Google'ın dört
 *     renkli "G"sini içermez; resmi SVG'yi kendimiz taşıyoruz.
 *
 * Yeni bir platform eklemek (örn. Facebook) bu diziye TEK BİR SATIR eklemek
 * demektir — hem ana sayfadaki kartlar hem Footer ikonları hem de JSON-LD
 * `sameAs` alanı bu listeden beslenir (bkz. data/site.ts).
 */

export type SocialPlatformKey = "tripadvisor" | "google" | "instagram";

/**
 * Logo bileşeninin sözleşmesi: SVG özellikleri alan herhangi bir bileşen.
 *
 * `ComponentType` kullanılır, düz fonksiyon tipi değil: react-icons'ın
 * `IconType`'ı React 19 tiplerinde `ReactNode` döndürür ve dar bir
 * `=> ReactElement` imzasına uymaz.
 */
export type SocialIconComponent = React.ComponentType<
  React.SVGProps<SVGSVGElement>
>;

export type SocialPlatform = {
  /** Kartta görünen marka adı — çevrilmez. */
  name: string;
  icon: SocialIconComponent;
  url: string;
  /**
   * Logoya verilecek renk özellikleri.
   *
   * `color` → logo `currentColor` kullanıyorsa (Simple Icons böyle).
   * `fill`  → gradyan gibi tek renkle ifade edilemeyen durumlar.
   * BOŞ     → logo kendi renklerini taşıyor (Google), dışarıdan renk verilmez.
   */
  iconProps: React.SVGProps<SVGSVGElement>;
  /** Sözlükteki aria-label ve Footer ikon eşlemeleri için anahtar. */
  key: SocialPlatformKey;
};

/** Instagram gradyanının SVG tanım kimliği (SocialProofSection'da üretilir). */
export const INSTAGRAM_GRADIENT_ID = "instagram-brand-gradient";

export const SOCIAL_PLATFORMS: readonly SocialPlatform[] = [
  {
    key: "tripadvisor",
    name: "Tripadvisor",
    icon: SiTripadvisor,
    /** Tripadvisor'ın resmi yeşili. */
    iconProps: { color: "#34E0A1" },
    url: "https://www.tripadvisor.com.tr/Attraction_Review-g297962-d23311958-Reviews-Flughafen_Transfer_Antalya_Kalypso_VIP_Transfer-Antalya_Turkish_Mediterranean_Co.html",
  },
  {
    key: "google",
    name: "Google",
    icon: GoogleLogo,
    /** Dört renk logonun içinde; dışarıdan renk verilirse bozulur. */
    iconProps: {},
    url: "https://www.google.com/maps/place/Kalypso+Transfer+Flughafen+Antalya+%26+Taxi+Transfer+Antalya+Airport/@36.897909,30.6355328,12z/data=!4m6!3m5!1s0x14c38502bda79c03:0x492e24635c1e6278!8m2!3d36.9472303!4d30.8114414!16s%2Fg%2F11t9cpk0j5",
  },
  {
    key: "instagram",
    name: "Instagram",
    icon: SiInstagram,
    /** Instagram markası gradyanla tanınır; tek renk yetmez. */
    iconProps: { fill: `url(#${INSTAGRAM_GRADIENT_ID})` },
    url: "https://www.instagram.com/antalyaprivatviptransfer/",
  },
];

/** JSON-LD `sameAs` ve Footer'ın kullandığı sade adres listesi. */
export const SOCIAL_URLS: readonly string[] = SOCIAL_PLATFORMS.map(
  (platform) => platform.url,
);
