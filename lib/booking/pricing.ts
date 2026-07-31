import { extrasTotal } from "@/data/extras";
import { findVehicle, oneWayPrice, roundTripPrice } from "@/data/vehicles";
import { priceEurFor } from "@/lib/regions";

/**
 * FİYAT HESABI — TEK KAYNAK.
 *
 * Client (sihirbazın özet tablosu) ve server (rezervasyon kaydı) AYNI
 * fonksiyonu çağırır. Fiyatın iki yerde ayrı hesaplanması, tarayıcıdan gelen
 * tutara güvenmek anlamına gelirdi; burada sunucu tutarı kendisi hesaplar ve
 * client'ın gönderdiği rakama hiç bakmaz.
 */

export type TripType = "ONE_WAY" | "ROUND_TRIP";

export type PriceBreakdown = {
  /** Araç ücreti (ekstralar hariç). */
  basePrice: number;
  /** Ekstraların toplamı. */
  extrasPrice: number;
  /** Ödenecek toplam. */
  totalPrice: number;
};

/**
 * Bir rotanın taban ücreti.
 *
 * Havalimanı ↔ bölge transferlerinde ücret BÖLGENİN ücretidir; hangi ucun
 * havalimanı olduğu fark etmez. İki ucu da fiyat listesinde olmayan bir
 * transferde (örn. iki özel adres arası) `undefined` döner.
 */
export function routeBasePriceEur(
  pickupSlug: string | undefined,
  dropoffSlug: string | undefined,
): number | undefined {
  const dropoffPrice = priceEurFor(dropoffSlug);
  if (dropoffPrice !== undefined) return dropoffPrice;

  return priceEurFor(pickupSlug);
}

/**
 * Seçilen araç ve transfer türü için ücret.
 * Rota fiyatlandırılamıyorsa `undefined` döner.
 */
export function vehicleTripPriceEur({
  pickupLocation,
  dropoffLocation,
  vehicleType,
  tripType,
}: {
  pickupLocation: string | undefined;
  dropoffLocation: string | undefined;
  vehicleType: string;
  tripType: TripType;
}): number | undefined {
  const vehicle = findVehicle(vehicleType);
  if (!vehicle) return undefined;

  const oneWay = oneWayPrice(
    routeBasePriceEur(pickupLocation, dropoffLocation),
    vehicle,
  );
  if (oneWay === undefined) return undefined;

  return tripType === "ROUND_TRIP" ? roundTripPrice(oneWay) : oneWay;
}

/**
 * Tam fiyat dökümü.
 *
 * Rota fiyatlandırılamıyorsa `null` döner — çağıran taraf bunu "fiyat için
 * iletişime geçin" durumu olarak yorumlar. Sunucu bu durumda rezervasyonu
 * reddeder; fiyatsız bir sözleşme kaydı oluşturmak istemiyoruz.
 */
export function calculatePrice({
  pickupLocation,
  dropoffLocation,
  vehicleType,
  tripType,
  extras,
}: {
  pickupLocation: string | undefined;
  dropoffLocation: string | undefined;
  vehicleType: string;
  tripType: TripType;
  extras: Record<string, number>;
}): PriceBreakdown | null {
  const basePrice = vehicleTripPriceEur({
    pickupLocation,
    dropoffLocation,
    vehicleType,
    tripType,
  });

  if (basePrice === undefined) return null;

  const extrasPrice = extrasTotal(extras);

  return {
    basePrice,
    extrasPrice,
    totalPrice: basePrice + extrasPrice,
  };
}
