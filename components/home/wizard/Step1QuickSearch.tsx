"use client";

import { useId, useMemo, useState } from "react";

import { BOOKING_FORM_ANCHOR } from "@/data/site";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { Field, controlClass, CountInput } from "@/components/home/wizard/fields";
import type { Step1Data } from "@/components/home/wizard/state";
import type { Locale } from "@/lib/i18n/config";
import {
  CURRENCIES,
  CURRENCY_LABELS,
  PASSENGER_LIMITS,
  buildRegionOptions,
  clampCount,
  type Currency,
  type Region,
} from "@/lib/regions";
import type { Dictionary } from "@/messages/tr";

/**
 * ADIM 1 — HIZLI ARAMA.
 *
 * Sihirbazın ilk adımı: rota, yolcu sayısı ve para birimi. Hiçbir veri
 * kaydetmez, sunucuya istek atmaz; yalnızca seçimi doğrulayıp üst bileşene
 * teslim eder.
 *
 * Kart, Hero görselinin alt kenarına binecek şekilde konumlanır (negatif üst
 * boşluk) — bu, adım 1'e özgüdür; sonraki adımlar Hero'nun YERİNE geçer.
 */
export function Step1QuickSearch({
  locale,
  labels,
  airportName,
  initial,
  onSubmit,
  overlapHero = true,
}: {
  locale: Locale;
  labels: Dictionary["quickBooking"];
  airportName: string;
  initial: Step1Data;
  onSubmit: (value: Step1Data) => void;
  /** false ise kart Hero'ya binmez (sade rezervasyon sayfası). */
  overlapHero?: boolean;
}) {
  // Bölge listesi dile göre sıralanır; her render'da yeniden kurulmasın.
  const regions = useMemo(
    () => buildRegionOptions(locale, airportName),
    [locale, airportName],
  );

  const fieldId = useId();
  const id = (name: string) => `${fieldId}-${name}`;

  // Adım 2'den geri dönüldüğünde önceki seçimler korunur.
  const [pickup, setPickup] = useState(initial.pickup);
  const [dropoff, setDropoff] = useState(initial.dropoff);
  const [adults, setAdults] = useState(initial.adults);
  const [children, setChildren] = useState(initial.children);
  const [currency, setCurrency] = useState<Currency>(initial.currency);

  const [invalidFields, setInvalidFields] = useState({
    pickup: false,
    dropoff: false,
  });
  const [error, setError] = useState<string | null>(null);
  /** Bir seçim, diğer alandaki aynı değeri düşürdüğünde gösterilir. */
  const [notice, setNotice] = useState<string | null>(null);

  /**
   * KARŞILIKLI DIŞLAMA.
   *
   * Bir alanda seçili olan bölge, DİĞER alanın listesinden çıkarılır. Aynı
   * yerden aynı yere transfer anlamsızdır ve gönderimde reddediliyordu; ama
   * kullanıcıya önce seçtirip sonra hata göstermek yerine, o seçeneği hiç
   * sunmamak daha doğru.
   *
   * Filtre TÜRETİLMİŞ bir değerdir, ayrı bir state DEĞİL: iki liste her zaman
   * güncel seçimlerle tutarlı kalır, senkronizasyon derdi olmaz.
   */
  const pickupOptions = useMemo(
    () => regions.filter((region) => region.slug !== dropoff),
    [regions, dropoff],
  );

  const dropoffOptions = useMemo(
    () => regions.filter((region) => region.slug !== pickup),
    [regions, pickup],
  );

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const missing = { pickup: pickup === "", dropoff: dropoff === "" };

    if (missing.pickup || missing.dropoff) {
      setInvalidFields(missing);
      setError(labels.errorRequired);
      return;
    }

    if (pickup === dropoff) {
      setInvalidFields({ pickup: true, dropoff: true });
      setError(labels.errorSameLocation);
      return;
    }

    setInvalidFields({ pickup: false, dropoff: false });
    setError(null);

    onSubmit({
      pickup,
      dropoff,
      adults: String(clampCount(adults, PASSENGER_LIMITS.adults)),
      children: String(clampCount(children, PASSENGER_LIMITS.children)),
      currency,
    });
  }

  function handleRegionChange(field: "pickup" | "dropoff", value: string) {
    /*
     * KENAR DURUMU: karşı alanda AYNI değer seçiliyse onu düşür.
     *
     * Filtreleme sayesinde arayüzden bu duruma girmek mümkün değil, ama
     * ön doldurmayla (otel/bölge sayfasından gelen `?pickup=&dropoff=`) ya
     * da tarayıcının form geri yüklemesiyle iki alan aynı değere düşebilir.
     * O zaman sessizce bırakmak yerine karşı seçimi temizleyip kullanıcıya
     * söylüyoruz — aksi hâlde ekranda görünmeyen bir değerle ilerlerdi.
     */
    const other = field === "pickup" ? dropoff : pickup;
    const cakisiyor = value !== "" && value === other;

    if (field === "pickup") {
      setPickup(value);
      if (cakisiyor) setDropoff("");
    } else {
      setDropoff(value);
      if (cakisiyor) setPickup("");
    }

    setNotice(cakisiyor ? labels.resetNotice : null);
    setInvalidFields((prev) => ({ ...prev, [field]: false }));
    setError(null);
  }

  return (
    /*
     * Negatif üst boşluk kartı Hero görselinin alt kenarına bindirir.
     * Mobilde efekt bilinçli olarak daha hafif (-mt-10): dar ekranda kart
     * uzun olduğu için fazla bindirme hero metnini kapatırdı.
     */
    <div
      className={`relative z-10 ${overlapHero ? "-mt-10 sm:-mt-16 lg:-mt-24" : ""}`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <form
          /* Header ve Hero'daki "Rezervasyon" butonlarının kaydırma hedefi.
             Sarmalayıcı değil BU form hedeftir; gerekçesi için bkz.
             data/site.ts → BOOKING_FORM_ANCHOR. `scroll-mt-24` sabit
             header'ın altında kalmasını engeller. */
          id={BOOKING_FORM_ANCHOR}
          onSubmit={handleSubmit}
          noValidate
          aria-label={labels.formLabel}
          className="scroll-mt-24 rounded-xl border border-noir-700 bg-noir-850/95 p-5 shadow-[0_24px_70px_-20px_rgba(0,0,0,0.85)] backdrop-blur-md sm:p-7"
        >
          {/* --- 1. satır: alış / varış ------------------------------------ */}
          <div className="grid gap-4 sm:grid-cols-2">
            <RegionField
              id={id("pickup")}
              label={labels.pickup}
              placeholder={labels.selectPlaceholder}
              regions={pickupOptions}
              value={pickup}
              invalid={invalidFields.pickup}
              onChange={(value) => handleRegionChange("pickup", value)}
            />

            <RegionField
              id={id("dropoff")}
              label={labels.dropoff}
              placeholder={labels.selectPlaceholder}
              regions={dropoffOptions}
              value={dropoff}
              invalid={invalidFields.dropoff}
              onChange={(value) => handleRegionChange("dropoff", value)}
            />
          </div>

          {/* --- 2. satır: yolcular / para birimi --------------------------- */}
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Field id={id("adults")} label={labels.adults}>
              <CountInput
                id={id("adults")}
                value={adults}
                limits={PASSENGER_LIMITS.adults}
                onChange={setAdults}
                onBlurClamp={(value) =>
                  setAdults(String(clampCount(value, PASSENGER_LIMITS.adults)))
                }
              />
            </Field>

            <Field id={id("children")} label={labels.children}>
              <CountInput
                id={id("children")}
                value={children}
                limits={PASSENGER_LIMITS.children}
                onChange={setChildren}
                onBlurClamp={(value) =>
                  setChildren(
                    String(clampCount(value, PASSENGER_LIMITS.children)),
                  )
                }
              />
            </Field>

            <Field id={id("currency")} label={labels.currency}>
              <select
                id={id("currency")}
                value={currency}
                onChange={(event) => setCurrency(event.target.value as Currency)}
                className={controlClass()}
              >
                {CURRENCIES.map((code) => (
                  <option key={code} value={code}>
                    {CURRENCY_LABELS[code]}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          {/* Karşı seçim düşürüldüğünde bilgilendirme; hata değil, uyarı. */}
          {notice && !error ? (
            <p
              role="status"
              className="mt-4 rounded-sm border border-gold-600/40 bg-gold-500/10 px-4 py-3 text-sm text-gold-200"
            >
              {notice}
            </p>
          ) : null}

          {/* role="alert" sayesinde ekran okuyucular mesajı anında duyurur. */}
          {error ? (
            <p
              role="alert"
              className="mt-4 rounded-sm border border-danger/40 bg-danger-bg px-4 py-3 text-sm text-danger"
            >
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            className="group mt-5 flex w-full items-center justify-center gap-2 rounded-sm bg-linear-to-r from-gold-300 via-gold-500 to-[#c87f2f] px-8 py-4 text-base font-medium text-noir-950 transition-opacity hover:opacity-90"
          >
            {labels.submit}
            <ArrowRightIcon className="size-5 transition-transform group-hover:translate-x-1" />
          </button>

          <p className="mt-3 text-center text-xs text-cream-700">{labels.note}</p>
        </form>
      </div>
    </div>
  );
}

/** Bölge seçimi — "Lütfen seçin" yer tutucusuyla başlar. */
function RegionField({
  id,
  label,
  placeholder,
  regions,
  value,
  invalid,
  onChange,
}: {
  id: string;
  label: string;
  placeholder: string;
  regions: readonly Region[];
  value: string;
  invalid: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <Field id={id} label={label}>
      <select
        id={id}
        value={value}
        aria-invalid={invalid || undefined}
        onChange={(event) => onChange(event.target.value)}
        className={controlClass(invalid)}
      >
        {/* Boş değer seçilebilir kalır: kullanıcı seçimini geri alabilmeli. */}
        <option value="">{placeholder}</option>

        {regions.map((region) => (
          <option key={region.slug} value={region.slug}>
            {region.name}
          </option>
        ))}
      </select>
    </Field>
  );
}
