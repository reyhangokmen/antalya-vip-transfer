"use client";

import { DEFAULT_COUNTRY_ISO, findCountry } from "@/data/country-codes";
import {
  DEFAULT_CURRENCY,
  PASSENGER_LIMITS,
  bookableRegionSlug,
  type Currency,
} from "@/lib/regions";
import type { TripType } from "@/lib/booking/pricing";

/**
 * SİHİRBAZIN ORTAK DURUMU.
 *
 * Üç adım da kendi verisini burada tutar. `useState` yerine `useReducer`
 * seçilmesinin sebebi: adım geçişleri veriyi de değiştiriyor ("Devam Et"
 * hem step1'i kaydediyor hem adımı ilerletiyor). Bunu iki ayrı setState ile
 * yapmak, geçiş kurallarını bileşenlere dağıtırdı; reducer hepsini tek yerde
 * ve okunabilir tutuyor.
 *
 * Sayısal alanlar STRING tutulur (adet, gün, saat…): kullanıcı yazarken alanı
 * geçici olarak boş bırakabilmeli. Sayıya çevirme yalnızca gönderim anında,
 * tek yerde yapılır.
 */

export type WizardStep = 1 | 2 | 3 | 4;

export type Step1Data = {
  pickup: string;
  dropoff: string;
  adults: string;
  children: string;
  currency: Currency;
};

export type Step2Data = {
  vehicleType: string;
  tripType: TripType;
};

export type Step3Data = {
  fullName: string;
  email: string;
  phoneDialCode: string;
  phoneCountryIso: string;
  phoneNumber: string;
  notes: string;

  day: string;
  month: string;
  year: string;
  hour: string;
  minute: string;

  flightNumber: string;
  airline: string;
  dropoffAddress: string;

  privacyAccepted: boolean;
  /** { "child-seat": 2, "champagne": 1 } */
  extras: Record<string, number>;
};

export type WizardState = {
  step: WizardStep;
  step1: Step1Data;
  step2: Step2Data | null;
  step3: Step3Data;
  /** Başarılı gönderimden sonra dolar. */
  bookingCode: string | null;
  /** Sunucudan dönen, alana bağlanamayan genel hata. */
  formError: string | null;
  /** Sunucudan dönen alan bazlı hatalar. */
  fieldErrors: Record<string, string[] | undefined>;
};

export const INITIAL_STEP1: Step1Data = {
  pickup: "",
  dropoff: "",
  adults: String(PASSENGER_LIMITS.adults.min),
  children: String(PASSENGER_LIMITS.children.min),
  currency: DEFAULT_CURRENCY,
};

export const INITIAL_STEP3: Step3Data = {
  fullName: "",
  email: "",
  phoneDialCode: findCountry(DEFAULT_COUNTRY_ISO)?.dial ?? "+49",
  phoneCountryIso: DEFAULT_COUNTRY_ISO,
  phoneNumber: "",
  notes: "",
  day: "",
  month: "",
  year: "",
  hour: "",
  minute: "",
  flightNumber: "",
  airline: "",
  dropoffAddress: "",
  privacyAccepted: false,
  extras: {},
};

export const INITIAL_STATE: WizardState = {
  step: 1,
  step1: INITIAL_STEP1,
  step2: null,
  step3: INITIAL_STEP3,
  bookingCode: null,
  formError: null,
  fieldErrors: {},
};

/** `createInitialState`'in ön doldurma girdisi. Her iki alan da isteğe bağlı. */
export type WizardPrefill = {
  /** Alış noktasının bölge kimliği. Bölge sayfaları havalimanını taşır. */
  pickup?: string;
  /** Varış noktasının bölge kimliği. */
  dropoff?: string;
};

/**
 * Başlangıç durumunu ön doldurmayla kurar.
 *
 * `/rezervasyon?pickup=…&dropoff=…` ile gelen ziyaretçinin rotası hazır
 * seçili gelsin diye. Tanınmayan bir değer sessizce yok sayılır: adres
 * çubuğu kullanıcı tarafından değiştirilebilir, ona güvenilmez.
 *
 * DOĞRULAMA BURADA DA YAPILIR (çağıran taraf zaten doğruluyor olsa bile):
 * seçicide karşılığı olmayan bir kimlik, alanı BOŞ gösterip durumu DOLU
 * tutar — kullanıcı hiç seçmediği bir varış noktasıyla ilerler ve zorunlu
 * alan denetimine takılmaz. Bu sessiz tutarsızlığı en baştan engelliyoruz.
 *
 * ALIŞ = VARIŞ gelirse alış noktası düşürülür: adım 1 bu ikisinin aynı
 * olmasını zaten reddediyor, forma açılır açılmaz hatalı bir durum
 * yüklemenin anlamı yok.
 */
export function createInitialState(prefill?: WizardPrefill): WizardState {
  const pickup = bookableRegionSlug(prefill?.pickup) ?? "";
  const dropoff = bookableRegionSlug(prefill?.dropoff) ?? "";

  if (!pickup && !dropoff) return INITIAL_STATE;

  return {
    ...INITIAL_STATE,
    step1: {
      ...INITIAL_STEP1,
      pickup: pickup === dropoff ? "" : pickup,
      dropoff,
    },
  };
}

export type WizardAction =
  | { type: "step1:submit"; value: Step1Data }
  | { type: "step2:submit"; value: Step2Data }
  | { type: "step3:patch"; value: Partial<Step3Data> }
  | { type: "extra:set"; id: string; quantity: number }
  | { type: "back" }
  | { type: "errors"; formError: string | null; fieldErrors: Record<string, string[] | undefined> }
  | { type: "confirmed"; bookingCode: string }
  | { type: "reset" };

export function wizardReducer(
  state: WizardState,
  action: WizardAction,
): WizardState {
  switch (action.type) {
    case "step1:submit":
      return { ...state, step1: action.value, step: 2 };

    case "step2:submit":
      return { ...state, step2: action.value, step: 3 };

    case "step3:patch":
      return {
        ...state,
        step3: { ...state.step3, ...action.value },
        // Kullanıcı bir alanı düzeltince o alanın sunucu hatası kalkmalı.
        fieldErrors: clearTouchedErrors(state.fieldErrors, action.value),
        formError: null,
      };

    case "extra:set": {
      const extras = { ...state.step3.extras };

      if (action.quantity <= 0) delete extras[action.id];
      else extras[action.id] = action.quantity;

      return { ...state, step3: { ...state.step3, extras } };
    }

    case "back":
      // 4. adım (onay) geri dönülebilir bir durum değildir.
      if (state.step === 1 || state.step === 4) return state;
      return { ...state, step: (state.step - 1) as WizardStep, formError: null };

    case "errors":
      return {
        ...state,
        formError: action.formError,
        fieldErrors: action.fieldErrors,
      };

    case "confirmed":
      return { ...state, step: 4, bookingCode: action.bookingCode };

    case "reset":
      return INITIAL_STATE;

    default:
      return state;
  }
}

/** Düzeltilen alanların hata mesajlarını haritadan çıkarır. */
function clearTouchedErrors(
  fieldErrors: Record<string, string[] | undefined>,
  patch: Partial<Step3Data>,
): Record<string, string[] | undefined> {
  const touched = Object.keys(patch);
  if (touched.length === 0) return fieldErrors;

  const next = { ...fieldErrors };

  for (const key of touched) {
    delete next[key];
    // Tarih/saat parçaları tek bir sunucu alanına (arrivalDateTime) karşılık gelir.
    if (["day", "month", "year", "hour", "minute"].includes(key)) {
      delete next.arrivalDateTime;
    }
    if (key === "phoneNumber" || key === "phoneDialCode") {
      delete next.phone;
    }
  }

  return next;
}
