import { z } from "zod";

import { ALL_EXTRAS } from "@/data/extras";
import { VEHICLES } from "@/data/vehicles";
import { CURRENCIES, PASSENGER_LIMITS, REGION_SLUGS } from "@/lib/regions";
import { COUNTRY_CODES } from "@/data/country-codes";

/**
 * REZERVASYON DOĞRULAMASI — PAYLAŞILAN ŞEMA.
 *
 * Aynı şema iki yerde çalışır:
 *   • client: sihirbazın "Rezervasyon oluştur" adımında, kullanıcıya anında
 *     geri bildirim vermek için,
 *   • server: app/actions/createBooking.ts içinde, TEKRAR.
 *
 * Sunucudaki doğrulama zorunludur ve client'ınkine GÜVENMEZ: server action
 * herkese açık bir HTTP ucudur, tarayıcı kodu atlanarak doğrudan çağrılabilir.
 *
 * Şemadaki listeler (bölgeler, araçlar, ekstralar, ülke kodları) tek kaynak
 * dosyalardan türetilir; yeni bir araç eklendiğinde burada değişiklik gerekmez.
 */

const vehicleIds = VEHICLES.map((vehicle) => vehicle.id);
const extraIds = ALL_EXTRAS.map((extra) => extra.id);
const dialCodes = COUNTRY_CODES.map((country) => country.dial);

/** En erken/en geç kabul edilebilir transfer tarihi. */
const MAX_MONTHS_AHEAD = 18;

/**
 * Seçilen ekstralar: { "child-seat": 2, "champagne": 1 }
 *
 * Anahtar şeması olarak `z.enum(...)` KULLANILMAZ: zod 4'te enum anahtarlı
 * `z.record` TÜM anahtarların bulunmasını şart koşar (exhaustive), oysa
 * burada seçilmeyen ekstranın hiç yer almaması normaldir. Bunun yerine
 * anahtarlar serbest bırakılıp bilinmeyenler ayrı bir kuralla eleniyor.
 */
const extrasSchema = z
  .record(z.string(), z.number().int().min(0).max(10))
  .default({})
  .refine(
    (value) => Object.keys(value).every((id) => extraIds.includes(id)),
    { message: "Tanınmayan bir ekstra seçildi." },
  );

export const bookingSchema = z.object({
  // --- Adım 1 ---------------------------------------------------------------
  pickupLocation: z.enum(REGION_SLUGS as [string, ...string[]], {
    message: "Geçerli bir alış noktası seçin.",
  }),
  dropoffLocation: z.enum(REGION_SLUGS as [string, ...string[]], {
    message: "Geçerli bir varış noktası seçin.",
  }),
  adultCount: z
    .number()
    .int()
    .min(PASSENGER_LIMITS.adults.min)
    .max(PASSENGER_LIMITS.adults.max),
  childCount: z
    .number()
    .int()
    .min(PASSENGER_LIMITS.children.min)
    .max(PASSENGER_LIMITS.children.max),
  currency: z.enum(CURRENCIES),

  // --- Adım 2 ---------------------------------------------------------------
  vehicleType: z.enum(vehicleIds as [string, ...string[]], {
    message: "Geçerli bir araç seçin.",
  }),
  tripType: z.enum(["ONE_WAY", "ROUND_TRIP"]),

  // --- Adım 3: kişisel bilgiler --------------------------------------------
  fullName: z
    .string()
    .trim()
    .min(3, "Ad soyad en az 3 karakter olmalıdır.")
    .max(120),
  email: z.email("Geçerli bir e-posta adresi girin.").trim().max(160),
  /** Ülke kodu ve numara ayrı gelir; kayda birleştirilmiş hâli yazılır. */
  phoneDialCode: z.enum(dialCodes as [string, ...string[]], {
    message: "Geçerli bir ülke kodu seçin.",
  }),
  phoneNumber: z
    .string()
    .trim()
    // Boşluk, tire ve parantezleri kabul et; en az 6 rakam iste.
    .regex(/^[\d\s()\-/.]{6,20}$/, "Geçerli bir telefon numarası girin."),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),

  // --- Adım 3: uçuş bilgileri ----------------------------------------------
  /** ISO 8601, saniyesiz: "2026-08-14T15:30" */
  arrivalDateTime: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Tarih ve saat seçin."),
  flightNumber: z.string().trim().max(20).optional().or(z.literal("")),
  airlineOrDescription: z.string().trim().max(160).optional().or(z.literal("")),
  dropoffAddress: z
    .string()
    .trim()
    .min(3, "Varış noktasını (otel veya adres) yazın.")
    .max(300),

  // --- Ekstralar ve onay ----------------------------------------------------
  extras: extrasSchema,
  privacyAccepted: z.literal(true, {
    message: "Devam etmek için gizlilik politikasını onaylamalısınız.",
  }),
});

export type BookingInput = z.infer<typeof bookingSchema>;

/**
 * Alan bazlı kurallarla yakalanamayan çapraz kontroller.
 *
 * Ayrı bir `superRefine` yerine ayrı fonksiyon olmasının sebebi: client
 * tarafında alanlar doldurulurken bu kontrolleri erken çalıştırmak
 * istemiyoruz (kullanıcı henüz tarihi seçmemişken "geçmiş tarih" demek kötü
 * bir deneyim olurdu). Server action ise her ikisini de çalıştırır.
 */
export const bookingRefinements = bookingSchema
  .refine((data) => data.pickupLocation !== data.dropoffLocation, {
    message: "Alış ve varış noktası aynı olamaz.",
    path: ["dropoffLocation"],
  })
  .refine(
    (data) => {
      const arrival = new Date(data.arrivalDateTime);
      return !Number.isNaN(arrival.getTime()) && arrival.getTime() > Date.now();
    },
    {
      message: "Transfer tarihi gelecekte olmalıdır.",
      path: ["arrivalDateTime"],
    },
  )
  .refine(
    (data) => {
      const arrival = new Date(data.arrivalDateTime);
      const limit = new Date();
      limit.setMonth(limit.getMonth() + MAX_MONTHS_AHEAD);
      return arrival.getTime() <= limit.getTime();
    },
    {
      message: `Transfer tarihi en fazla ${MAX_MONTHS_AHEAD} ay ileride olabilir.`,
      path: ["arrivalDateTime"],
    },
  );

/**
 * Alan bazlı hata haritası.
 *
 * Anahtarlar `BookingInput` alan adlarıdır ama tip gevşek tutulur: zod'un
 * `flatten().fieldErrors` çıktısı bu şekle birebir uyar ve dönüştürme
 * gerektirmez.
 */
export type BookingFieldErrors = Record<string, string[] | undefined>;

/** Server action'ın döndürdüğü sonuç. */
export type BookingActionResult =
  | { ok: true; bookingCode: string }
  | {
      ok: false;
      /** Sihirbaz bunları ilgili input'un altına basar. */
      fieldErrors?: BookingFieldErrors;
      /** Alanla ilişkilendirilemeyen genel hata. */
      message?: string;
    };
