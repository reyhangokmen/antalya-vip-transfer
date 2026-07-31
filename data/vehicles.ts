import type { Localized } from "@/lib/i18n/localized";

/**
 * ARAÇ TİPLERİ — TEK KAYNAK.
 *
 * Fiyatlandırma mantığı:
 *   gösterilen tek yön ücret = bölgenin taban ücreti × priceMultiplier
 *
 * data/prices.ts içindeki bölge fiyatları STANDARD VIP fiyatı kabul edilir
 * (yani `standard` aracın çarpanı 1.0'dır). Yeni bir araç eklemek için bu
 * diziye bir satır yazmak yeterlidir; sihirbaz, fiyat hesabı ve özet tablosu
 * kendiliğinden yeni aracı tanır.
 */

export type Vehicle = {
  /** Veritabanına yazılan kimlik (Booking.vehicleType). */
  id: string;
  /** Marka adı — çevrilmez. */
  name: string;
  /** Kapasite etiketi; rakam ve "Kişi/Person/Personen" değiştiği için çevrilir. */
  capacity: Localized;
  /** Taban fiyat çarpanı. */
  priceMultiplier: number;
  /**
   * public/images/vehicles/ altındaki gerçek araç fotoğrafı.
   * `next/image` ile `fill` + `object-cover` olarak render edilir.
   */
  image: string;
  /** Görselin alt metni. */
  imageAlt: Localized;
  /**
   * "Dahil Hizmetler" listesi.
   *
   * Araç bazında tanımlıdır — ileride Premium'a "karşılama tabelası",
   * "wifi" gibi maddeler eklenebilsin diye ortak bir sabit yerine her aracın
   * kendi dizisi tutuluyor.
   */
  includedServices: readonly Localized[];
};

/** Tüm araçların paylaştığı temel hizmetler. */
const BASE_SERVICES: readonly Localized[] = [
  {
    tr: "Özel transfer",
    en: "Private transfer",
    de: "Privattransfer",
  },
  {
    tr: "Havalimanında karşılama",
    en: "Meet and greet at the airport",
    de: "Empfang am Flughafen",
  },
  {
    tr: "Karşılıklı oturma düzeni",
    en: "Face-to-face seating",
    de: "Gegenübersitzende Bestuhlung",
  },
  {
    tr: "Klima",
    en: "Air conditioning",
    de: "Klimaanlage",
  },
  {
    tr: "Soğuk su",
    en: "Complimentary cold water",
    de: "Kaltes Wasser inklusive",
  },
];

export const VEHICLES: readonly Vehicle[] = [
  {
    id: "standard",
    name: "Standard VIP",
    capacity: { tr: "1–6 Kişi", en: "1–6 People", de: "1–6 Personen" },
    priceMultiplier: 1.0,
    image: "/images/vehicles/standard-vip.png",
    imageAlt: {
      tr: "Antalya havalimanı transferi için Standard VIP minivan",
      en: "Standard VIP minivan for Antalya airport transfers",
      de: "Standard-VIP-Minivan für Flughafentransfers in Antalya",
    },
    includedServices: BASE_SERVICES,
  },
  {
    id: "premium",
    name: "Premium VIP",
    capacity: { tr: "1–5 Kişi", en: "1–5 People", de: "1–5 Personen" },
    priceMultiplier: 1.4,
    image: "/images/vehicles/premium-vip.png",
    imageAlt: {
      tr: "Antalya havalimanı transferi için Premium VIP lüks araç",
      en: "Premium VIP luxury vehicle for Antalya airport transfers",
      de: "Premium-VIP-Luxusfahrzeug für Flughafentransfers in Antalya",
    },
    includedServices: [
      ...BASE_SERVICES,
      {
        tr: "Deri döşeme ve geniş bagaj hacmi",
        en: "Leather upholstery and extra luggage space",
        de: "Lederausstattung und großer Gepäckraum",
      },
    ],
  },
];

/** Kimliğe göre araç; tanınmayan kimlik için `undefined`. */
export function findVehicle(id: string | undefined): Vehicle | undefined {
  if (!id) return undefined;
  return VEHICLES.find((vehicle) => vehicle.id === id);
}

/**
 * Bir aracın tek yön ücreti.
 *
 * Taban ücret bilinmiyorsa (örn. iki özel adres arası transfer, fiyat
 * listesinde satırı yok) `undefined` döner — sihirbaz bu durumda fiyat
 * göstermek yerine "fiyat için iletişime geçin" der.
 *
 * Sonuç tam sayıya YUVARLANIR: 27 × 1.4 = 37.8 gibi bir ücret göstermek
 * yerine 38 € demek hem okunaklı hem de bu sektörde beklenen biçim.
 */
export function oneWayPrice(
  basePriceEur: number | undefined,
  vehicle: Vehicle,
): number | undefined {
  if (basePriceEur === undefined) return undefined;
  return Math.round(basePriceEur * vehicle.priceMultiplier);
}

/** Gidiş-dönüş ücreti — düz katlama, indirim uygulanmaz. */
export function roundTripPrice(oneWay: number): number {
  return oneWay * 2;
}
