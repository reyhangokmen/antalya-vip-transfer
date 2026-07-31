import type { Localized } from "@/lib/i18n/localized";

/**
 * EKSTRALAR — TEK KAYNAK.
 *
 * İki tür vardır ve arayüzde farklı davranırlar:
 *   • "quantity" → adet girilir (çocuk koltuğu: 2 adet × 5 €)
 *   • "toggle"   → ya var ya yok (şampanya karşılama)
 *
 * Fiyatlar EUR cinsindendir ve araç ücretiyle aynı para biriminde toplanır.
 *
 * TODO: Ekstra kataloğu büyüdüğünde bu liste veritabanına taşınabilir.
 * Rezervasyon kaydı ekstraların O ANKİ fiyatını JSON olarak dondurduğu için
 * (bkz. prisma/schema.prisma → Booking.extras) katalog değişse bile geçmiş
 * kayıtların tutarı değişmez.
 */

export type ExtraKind = "quantity" | "toggle";

export type Extra = {
  id: string;
  kind: ExtraKind;
  label: Localized;
  /** Birim ücret (EUR). */
  unitPriceEur: number;
  /** Yalnızca `quantity` türü için: seçilebilecek en fazla adet. */
  maxQuantity?: number;
};

/** Adet girilen ekstralar — "Çocuk koltuğu ekle +" butonunun altında. */
export const SEAT_EXTRAS: readonly Extra[] = [
  {
    id: "child-seat",
    kind: "quantity",
    label: {
      tr: "Çocuk koltuğu",
      en: "Child seat",
      de: "Kindersitz",
    },
    unitPriceEur: 5,
    maxQuantity: 4,
  },
];

/** Aç/kapa ekstralar — "Araç içi ekstralar +" butonunun altında. */
export const ONBOARD_EXTRAS: readonly Extra[] = [
  {
    id: "champagne",
    kind: "toggle",
    label: {
      tr: "Şampanya karşılama",
      en: "Champagne welcome",
      de: "Empfang mit Champagner",
    },
    unitPriceEur: 25,
  },
  {
    id: "flowers",
    kind: "toggle",
    label: {
      tr: "Çiçek buketi",
      en: "Bouquet of flowers",
      de: "Blumenstrauß",
    },
    unitPriceEur: 20,
  },
  {
    id: "water-snacks",
    kind: "toggle",
    label: {
      tr: "Atıştırmalık ikram paketi",
      en: "Snack package",
      de: "Snack-Paket",
    },
    unitPriceEur: 10,
  },
];

/** Doğrulama ve fiyat hesabı için tüm ekstralar tek listede. */
export const ALL_EXTRAS: readonly Extra[] = [...SEAT_EXTRAS, ...ONBOARD_EXTRAS];

export function findExtra(id: string): Extra | undefined {
  return ALL_EXTRAS.find((extra) => extra.id === id);
}

/**
 * Rezervasyon kaydına yazılan ekstra satırı.
 * Fiyat BURADA dondurulur; katalog sonradan değişse bile kayıt değişmez.
 */
export type BookedExtra = {
  id: string;
  type: ExtraKind;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
};

/**
 * Seçilen ekstraları kayda yazılacak satırlara çevirir.
 * Tanınmayan kimlikler ve sıfır adet sessizce elenir.
 */
export function buildBookedExtras(
  selection: Record<string, number>,
): BookedExtra[] {
  return Object.entries(selection)
    .map(([id, quantity]) => {
      const extra = findExtra(id);
      if (!extra || quantity <= 0) return null;

      const capped =
        extra.kind === "toggle"
          ? 1
          : Math.min(quantity, extra.maxQuantity ?? quantity);

      return {
        id: extra.id,
        type: extra.kind,
        quantity: capped,
        unitPrice: extra.unitPriceEur,
        totalPrice: capped * extra.unitPriceEur,
      };
    })
    .filter((row): row is BookedExtra => row !== null);
}

/** Ekstraların toplam tutarı (EUR). */
export function extrasTotal(selection: Record<string, number>): number {
  return buildBookedExtras(selection).reduce(
    (sum, extra) => sum + extra.totalPrice,
    0,
  );
}
