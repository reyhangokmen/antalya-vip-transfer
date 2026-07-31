/**
 * SİTE SABİTLERİ — TEK KAYNAK.
 *
 * Burada yalnızca DİLDEN BAĞIMSIZ veriler durur: adres, e-posta, telefon
 * numaraları, sosyal medya adresleri. Çevrilen her metin (menü etiketleri,
 * açıklamalar, ofis adları) messages/*.ts sözlüklerindedir.
 *
 * İstisna: telefon hattı etiketleri ("Antalya Havalimanı Ofisi") çevrilir;
 * numarayla etiketi ayrı dosyalarda tutmamak için burada sözlükteki anahtara
 * referans veriliyor.
 *
 * Bu dosya bilerek bağımlılıksızdır (sunucu ve client bileşenlerinden
 * birlikte import edilebilir).
 */

import {
  SOCIAL_PLATFORMS,
  type SocialPlatformKey,
} from "@/data/socialLinks";

/**
 * Sitenin kanonik adresi. Sondaki "/" yoktur.
 * NEXT_PUBLIC_ öneki sayesinde değer build sırasında client paketine de gömülür.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://antalyaprivatviptransfer.de"
).replace(/\/+$/, "");

export const SITE_NAME = "Kalypso Exclusive";

// ---------------------------------------------------------------------------
// İletişim
// ---------------------------------------------------------------------------

/** Sözlükteki `footer.phoneLabels` anahtarları. */
export type PhoneLabelKey = "airport" | "city" | "alanya" | "whatsapp";

export type PhoneNumber = {
  /** Etiketin sözlükteki anahtarı. */
  labelKey: PhoneLabelKey;
  /** Ekranda görünen biçim. */
  display: string;
  /** tel: linki — boşluksuz, uluslararası format (E.164). */
  e164: string;
};

/**
 * TODO: Telefon numaraları PLACEHOLDER'dır; canlıya çıkmadan önce gerçek
 * hatlarla değiştirilmelidir. Numaralar hem Footer'da hem JSON-LD'de
 * (LocalBusiness.telephone) kullanılır.
 */
export const PHONE_NUMBERS: readonly PhoneNumber[] = [
  { labelKey: "airport", display: "+90 555 000 00 01", e164: "+905550000001" },
  { labelKey: "city", display: "+90 555 000 00 02", e164: "+905550000002" },
  { labelKey: "alanya", display: "+90 555 000 00 03", e164: "+905550000003" },
  { labelKey: "whatsapp", display: "+90 555 000 00 04", e164: "+905550000004" },
];

export const CONTACT = {
  streetAddress: "Güzelyurt Mahallesi",
  addressLocality: "Aksu / Antalya",
  addressRegion: "Antalya",
  postalCode: "07112",
  addressCountry: "TR",
  /** Footer'da tek satırda gösterilen tam adres (yer adları çevrilmez). */
  fullAddress: "Güzelyurt Mahallesi, Aksu / Antalya",
  email: "info@antalyaprivatviptransfer.de",

  /**
   * WhatsApp hattı — wa.me adresinde kullanılır.
   *
   * BİÇİM ÖNEMLİ: ülke koduyla, BAŞINDA + OLMADAN ve boşluksuz. wa.me başka
   * hiçbir biçimi kabul etmez; "+90 553…" yazılırsa link sessizce çalışmaz.
   */
  whatsappNumber: "905532323404",

  /**
   * Sohbet kutusuna hazır gelen mesaj.
   *
   * Ziyaretçinin ne yazacağını düşünmesini engeller ve gelen mesajın konusunu
   * baştan belli eder. URL'e konurken kaçırılır (bkz. buildWhatsAppUrl).
   */
  whatsappDefaultMessage:
    "Merhaba, Antalya VIP transfer hakkında bilgi almak istiyorum.",
} as const;

/**
 * WhatsApp sohbet adresi.
 *
 * `encodeURIComponent` ŞART: mesaj Türkçe karakter, boşluk ve nokta içeriyor;
 * kaçırılmazsa metin ilk boşlukta kesilir.
 */
export function buildWhatsAppUrl(message: string = CONTACT.whatsappDefaultMessage): string {
  return `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

// ---------------------------------------------------------------------------
// Konum / harita
// ---------------------------------------------------------------------------

/** İşletmenin Google Maps üzerindeki gerçek koordinatları. */
export const MAP_COORDINATES = {
  latitude: 36.9472303,
  longitude: 30.8114414,
} as const;

/** Haritanın "Google Haritalar'da Aç" bağlantısı (kısa paylaşım adresi). */
export const MAP_LINK_URL = "https://maps.app.goo.gl/bpj57Lxb3oriiDMY9";

/**
 * Footer'daki harita için gömme (embed) adresi.
 *
 * Google Maps JavaScript API veya API anahtarı GEREKTİRMEZ: `output=embed`
 * parametresiyle çalışan, ücretsiz ve anahtarsız iframe biçimidir.
 *
 * `hl` (host language) ziyaretçinin diline göre verilir; harita üzerindeki
 * arayüz metinleri ve yer adları o dilde görünür.
 */
export function buildMapEmbedUrl(locale: string): string {
  const { latitude, longitude } = MAP_COORDINATES;
  return `https://www.google.com/maps?q=${latitude},${longitude}&hl=${locale}&z=16&output=embed`;
}

// ---------------------------------------------------------------------------
// Sayfa içi çapa (anchor) kimlikleri
// ---------------------------------------------------------------------------

/**
 * Ana sayfadaki rezervasyon sihirbazının DOM kimliği.
 *
 * Header'daki "Rezervasyon" butonu buraya kaydırır. Sabit burada durur ki
 * Header (client bileşen) sihirbazın kendisini import etmek zorunda kalmasın —
 * aksi hâlde wizard'ın tüm kodu header'la birlikte yüklenirdi.
 */
export const BOOKING_WIZARD_ANCHOR = "booking-wizard";

/**
 * Sihirbazın 1. adımındaki hızlı arama formunun DOM kimliği.
 *
 * NEDEN AYRI BİR ÇAPA?
 * `BOOKING_WIZARD_ANCHOR` sarmalayıcıya aittir ve 1. adımda Hero'yu da
 * içerdiği için sayfanın EN TEPESİNDE (y=0) durur. Oraya kaydırmak, zaten
 * tepede olan bir ziyaretçi için hiçbir hareket üretmez — Hero'daki
 * "Hemen Rezervasyon Yap" butonu bu yüzden bozuk görünürdü.
 *
 * Bu çapa formun kendisine konur; kaydırma hedefi olarak o kullanılır
 * (bkz. lib/scrollToBookingWizard.ts).
 */
export const BOOKING_FORM_ANCHOR = "booking-wizard-form";

// ---------------------------------------------------------------------------
// Sosyal medya
// ---------------------------------------------------------------------------

export type SocialIconName = SocialPlatformKey;

export type SocialLink = {
  /** Marka adı — çevrilmez. */
  name: string;
  /** İkon ve sözlükteki açıklama için anahtar. */
  icon: SocialIconName;
  href: string;
};

/**
 * Footer ikonları ve JSON-LD `sameAs` alanı için sade liste.
 *
 * Adreslerin TEK KAYNAĞI data/socialLinks.ts'tir; burası yalnızca Footer'ın
 * beklediği şekle dönüştürür. Yeni bir platform orada eklenince burası da
 * kendiliğinden güncellenir.
 */
export const SOCIAL_LINKS: readonly SocialLink[] = SOCIAL_PLATFORMS.map(
  (platform) => ({
    name: platform.name,
    icon: platform.key,
    href: platform.url,
  }),
);
