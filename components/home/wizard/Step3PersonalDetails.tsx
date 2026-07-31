"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useMemo, useState } from "react";

import { COUNTRY_CODES, findCountry } from "@/data/country-codes";
import { ONBOARD_EXTRAS, SEAT_EXTRAS } from "@/data/extras";
import { formatEuro } from "@/data/prices";
import { findVehicle } from "@/data/vehicles";
import { MapPinIcon } from "@/components/ui/Icons";
import {
  Field,
  controlClass,
  errorProps,
} from "@/components/home/wizard/fields";
import type {
  Step1Data,
  Step2Data,
  Step3Data,
  WizardAction,
} from "@/components/home/wizard/state";
import { calculatePrice } from "@/lib/booking/pricing";
import { pathFor, type Locale } from "@/lib/i18n/config";
import { t } from "@/lib/i18n/format";
import { regionName } from "@/lib/regions";
import type { Dictionary } from "@/messages/tr";

/** Dakika seçenekleri — 5'er dakika yeterli, 60 satırlık liste gereksiz. */
const MINUTE_STEP = 5;

/** Rezervasyon kaç yıl ileriye açılabilir. */
const YEARS_AHEAD = 2;

/**
 * ADIM 3 — KİŞİSEL BİLGİLER, UÇUŞ BİLGİLERİ VE ONAY.
 *
 * Alanlar üst bileşenin reducer'ında tutulur (dispatch ile güncellenir).
 * Sebebi: gönderim sunucudan hata dönerse kullanıcı hiçbir veri kaybetmeden
 * düzeltip tekrar deneyebilmeli — state bu bileşenin içinde olsaydı da
 * korunurdu, ama ekstraların özet tutarını etkilemesi ve sunucu hatalarının
 * alanlara bağlanması tek bir durum kaynağıyla çok daha okunaklı.
 */
export function Step3PersonalDetails({
  locale,
  labels,
  common,
  step1,
  step2,
  step3,
  dispatch,
  onSubmit,
  isSubmitting,
  fieldErrors,
  formError,
}: {
  locale: Locale;
  labels: Dictionary["wizard"];
  common: Dictionary["common"];
  step1: Step1Data;
  step2: Step2Data;
  step3: Step3Data;
  dispatch: React.Dispatch<WizardAction>;
  onSubmit: () => void;
  isSubmitting: boolean;
  fieldErrors: Record<string, string[] | undefined>;
  formError: string | null;
}) {
  const s3 = labels.step3;
  const fieldId = useId();
  const id = (name: string) => `${fieldId}-${name}`;

  const [seatPanelOpen, setSeatPanelOpen] = useState(false);
  const [onboardPanelOpen, setOnboardPanelOpen] = useState(false);

  const vehicle = findVehicle(step2.vehicleType);
  const airportName = common.airport;

  const pickupLabel = regionName(step1.pickup, airportName) ?? step1.pickup;
  const dropoffLabel = regionName(step1.dropoff, airportName) ?? step1.dropoff;

  const price = calculatePrice({
    pickupLocation: step1.pickup,
    dropoffLocation: step1.dropoff,
    vehicleType: step2.vehicleType,
    tripType: step2.tripType,
    extras: step3.extras,
  });

  const patch = (value: Partial<Step3Data>) =>
    dispatch({ type: "step3:patch", value });

  const firstError = (key: string) => fieldErrors[key]?.[0];

  // --- Tarih/saat seçenekleri ------------------------------------------------
  const now = new Date();
  const years = Array.from({ length: YEARS_AHEAD + 1 }, (_, i) =>
    String(now.getFullYear() + i),
  );

  /** Ay adları ziyaretçinin dilinde ("Ağustos" / "August" / "August"). */
  const months = useMemo(() => {
    const formatter = new Intl.DateTimeFormat(locale, { month: "long" });
    return Array.from({ length: 12 }, (_, i) => ({
      value: String(i + 1).padStart(2, "0"),
      label: formatter.format(new Date(Date.UTC(2000, i, 1))),
    }));
  }, [locale]);

  /**
   * Gün listesi seçilen ay/yıla göre kısalır: Şubat'ta 30 ve 31 hiç
   * görünmez, böylece kullanıcı var olmayan bir tarih seçemez.
   */
  const daysInMonth = useMemo(() => {
    const year = Number(step3.year);
    const month = Number(step3.month);
    if (!year || !month) return 31;
    return new Date(year, month, 0).getDate();
  }, [step3.year, step3.month]);

  const canSubmit = step3.privacyAccepted && !isSubmitting;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      {/* --- Bilgilendirme banner'ı ------------------------------------------ */}
      {/* TODO: Kullanıcı tarih/saat girdikten sonra iniş saatine 12 saatten az
          kaldıysa bu banner kırmızıya dönecek şekilde geliştirilebilir. */}
      <p className="rounded-sm border border-gold-600/40 bg-gold-200/90 px-5 py-4 text-sm leading-relaxed text-noir-900">
        {s3.warningBanner}
      </p>

      {formError ? (
        <p
          role="alert"
          className="mt-4 rounded-sm border border-danger/40 bg-danger-bg px-4 py-3 text-sm text-danger"
        >
          {formError}
        </p>
      ) : null}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
        noValidate
        className="mt-6 grid gap-6 lg:grid-cols-3"
      >
        {/* ================= SOL: KİŞİSEL BİLGİLER ========================= */}
        <section className="rounded-sm border border-noir-700 bg-noir-900 p-6">
          <h3 className="font-display text-xl text-cream-50">
            {s3.personalHeading}
          </h3>
          <div className="mt-2 h-px w-12 rule-gold" />

          <div className="mt-6 flex flex-col gap-5">
            <Field
              id={id("fullName")}
              label={s3.fullName}
              required
              error={firstError("fullName")}
            >
              <input
                id={id("fullName")}
                type="text"
                autoComplete="name"
                value={step3.fullName}
                onChange={(e) => patch({ fullName: e.target.value })}
                className={controlClass(Boolean(firstError("fullName")))}
                {...errorProps(id("fullName"), firstError("fullName"))}
              />
            </Field>

            <Field
              id={id("email")}
              label={s3.email}
              required
              error={firstError("email")}
            >
              <input
                id={id("email")}
                type="email"
                autoComplete="email"
                value={step3.email}
                onChange={(e) => patch({ email: e.target.value })}
                className={controlClass(Boolean(firstError("email")))}
                {...errorProps(id("email"), firstError("email"))}
              />
            </Field>

            {/* Ülke kodu ve numara tek bir mantıksal alandır. */}
            <Field
              id={id("phoneNumber")}
              label={s3.phone}
              required
              error={firstError("phoneNumber") ?? firstError("phoneDialCode")}
            >
              <div className="grid grid-cols-[minmax(0,11rem)_1fr] gap-2">
                <select
                  aria-label={s3.phoneCountry}
                  value={step3.phoneCountryIso}
                  onChange={(e) => {
                    const country = findCountry(e.target.value);
                    patch({
                      phoneCountryIso: e.target.value,
                      phoneDialCode: country?.dial ?? step3.phoneDialCode,
                    });
                  }}
                  className={controlClass()}
                >
                  {COUNTRY_CODES.map((country) => (
                    <option key={country.iso} value={country.iso}>
                      {country.flag} {country.dial} {country.name}
                    </option>
                  ))}
                </select>

                <input
                  id={id("phoneNumber")}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  placeholder="555 000 00 00"
                  value={step3.phoneNumber}
                  onChange={(e) => patch({ phoneNumber: e.target.value })}
                  className={controlClass(Boolean(firstError("phoneNumber")))}
                  {...errorProps(id("phoneNumber"), firstError("phoneNumber"))}
                />
              </div>
            </Field>

            <Field
              id={id("notes")}
              label={s3.notes}
              optionalLabel={common.optional}
              error={firstError("notes")}
            >
              <textarea
                id={id("notes")}
                rows={4}
                value={step3.notes}
                onChange={(e) => patch({ notes: e.target.value })}
                className={`${controlClass()} resize-y`}
              />
            </Field>
          </div>
        </section>

        {/* ================= ORTA: UÇUŞ BİLGİLERİ ========================== */}
        <section className="rounded-sm border border-noir-700 bg-noir-900 p-6">
          <h3 className="font-display text-xl text-cream-50">
            {s3.flightHeading}
          </h3>
          <div className="mt-2 h-px w-12 rule-gold" />

          <div className="mt-6 flex flex-col gap-5">
            {/* --- Tarih: gün / ay / yıl ---------------------------------- */}
            <Field
              id={id("day")}
              label={s3.arrivalDate}
              required
              error={firstError("arrivalDateTime")}
            >
              <div className="grid grid-cols-3 gap-2">
                <select
                  id={id("day")}
                  aria-label={s3.day}
                  value={step3.day}
                  onChange={(e) => patch({ day: e.target.value })}
                  className={controlClass(
                    Boolean(firstError("arrivalDateTime")),
                  )}
                >
                  <option value="">{s3.day}</option>
                  {Array.from({ length: daysInMonth }, (_, i) => {
                    const value = String(i + 1).padStart(2, "0");
                    return (
                      <option key={value} value={value}>
                        {i + 1}
                      </option>
                    );
                  })}
                </select>

                <select
                  aria-label={s3.month}
                  value={step3.month}
                  onChange={(e) => patch({ month: e.target.value })}
                  className={controlClass(
                    Boolean(firstError("arrivalDateTime")),
                  )}
                >
                  <option value="">{s3.month}</option>
                  {months.map((month) => (
                    <option key={month.value} value={month.value}>
                      {month.label}
                    </option>
                  ))}
                </select>

                <select
                  aria-label={s3.year}
                  value={step3.year}
                  onChange={(e) => patch({ year: e.target.value })}
                  className={controlClass(
                    Boolean(firstError("arrivalDateTime")),
                  )}
                >
                  <option value="">{s3.year}</option>
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>
            </Field>

            {/* --- Saat: saat / dakika ------------------------------------ */}
            <Field id={id("hour")} label={s3.arrivalTime} required>
              <div className="grid grid-cols-2 gap-2">
                <select
                  id={id("hour")}
                  aria-label={s3.hour}
                  value={step3.hour}
                  onChange={(e) => patch({ hour: e.target.value })}
                  className={controlClass(
                    Boolean(firstError("arrivalDateTime")),
                  )}
                >
                  <option value="">{s3.hour}</option>
                  {Array.from({ length: 24 }, (_, i) => {
                    const value = String(i).padStart(2, "0");
                    return (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    );
                  })}
                </select>

                <select
                  aria-label={s3.minute}
                  value={step3.minute}
                  onChange={(e) => patch({ minute: e.target.value })}
                  className={controlClass(
                    Boolean(firstError("arrivalDateTime")),
                  )}
                >
                  <option value="">{s3.minute}</option>
                  {Array.from({ length: 60 / MINUTE_STEP }, (_, i) => {
                    const value = String(i * MINUTE_STEP).padStart(2, "0");
                    return (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    );
                  })}
                </select>
              </div>
            </Field>

            <Field
              id={id("flightNumber")}
              label={s3.flightNumber}
              optionalLabel={common.optional}
              error={firstError("flightNumber")}
            >
              <input
                id={id("flightNumber")}
                type="text"
                placeholder="TK 2416"
                value={step3.flightNumber}
                onChange={(e) => patch({ flightNumber: e.target.value })}
                className={controlClass()}
              />
            </Field>

            <Field
              id={id("airline")}
              label={s3.airline}
              optionalLabel={common.optional}
              error={firstError("airlineOrDescription")}
            >
              <input
                id={id("airline")}
                type="text"
                value={step3.airline}
                onChange={(e) => patch({ airline: e.target.value })}
                className={controlClass()}
              />
            </Field>

            <Field
              id={id("dropoffAddress")}
              label={s3.dropoffAddress}
              required
              error={firstError("dropoffAddress")}
            >
              <input
                id={id("dropoffAddress")}
                type="text"
                autoComplete="street-address"
                value={step3.dropoffAddress}
                onChange={(e) => patch({ dropoffAddress: e.target.value })}
                className={controlClass(Boolean(firstError("dropoffAddress")))}
                {...errorProps(
                  id("dropoffAddress"),
                  firstError("dropoffAddress"),
                )}
              />
            </Field>
          </div>
        </section>

        {/* ================= SAĞ: ÖZET VE ONAY ============================= */}
        <section className="flex flex-col rounded-sm border border-noir-700 bg-noir-850 p-6">
          <h3 className="font-display text-xl text-cream-50">
            {s3.summaryHeading}
          </h3>
          <div className="mt-2 h-px w-12 rule-gold" />

          {vehicle ? (
            <div className="relative mt-5 aspect-16/10 overflow-hidden rounded-sm border border-noir-700">
              <Image
                src={vehicle.image}
                alt={vehicle.imageAlt[locale]}
                fill
                sizes="(min-width: 1024px) 22rem, 92vw"
                className="object-cover"
              />
            </div>
          ) : null}

          <dl className="mt-5 flex flex-col gap-3 text-sm">
            <SummaryRow
              label={s3.vehicle}
              value={
                vehicle
                  ? `${vehicle.name} (${vehicle.capacity[locale]})`
                  : step2.vehicleType
              }
            />
            <SummaryRow
              label={s3.route}
              value={`${pickupLabel} → ${dropoffLabel}`}
              icon
            />
            <SummaryRow
              label={s3.passengers}
              value={t(s3.passengersValue, {
                adults: step1.adults,
                children: step1.children,
              })}
            />
            <SummaryRow
              label={s3.tripType}
              value={
                step2.tripType === "ROUND_TRIP"
                  ? s3.tripRoundTrip
                  : s3.tripOneWay
              }
            />
            <SummaryRow
              label={s3.vehiclePrice}
              value={price ? formatEuro(price.basePrice, locale) : "—"}
            />
          </dl>

          {/* --- Ekstralar ---------------------------------------------------- */}
          <div className="mt-6 border-t border-noir-800 pt-5">
            <h4 className="text-xs tracking-wider text-cream-500 uppercase">
              {s3.extrasHeading}
            </h4>

            <div className="mt-3 flex flex-col gap-2">
              <ExtrasToggle
                label={s3.addChildSeat}
                open={seatPanelOpen}
                onToggle={() => setSeatPanelOpen((open) => !open)}
              />

              {seatPanelOpen ? (
                <div className="flex flex-col gap-3 rounded-sm border border-noir-700 bg-noir-900 p-4">
                  {SEAT_EXTRAS.map((extra) => (
                    <div
                      key={extra.id}
                      className="flex items-center justify-between gap-3"
                    >
                      <label
                        htmlFor={id(extra.id)}
                        className="flex flex-col text-sm text-cream-300"
                      >
                        {extra.label[locale]}
                        <span className="text-xs text-cream-700">
                          {t(s3.extraUnitPrice, {
                            price: formatEuro(extra.unitPriceEur, locale),
                          })}
                        </span>
                      </label>

                      <input
                        id={id(extra.id)}
                        type="number"
                        min={0}
                        max={extra.maxQuantity ?? 10}
                        step={1}
                        value={step3.extras[extra.id] ?? 0}
                        onChange={(e) =>
                          dispatch({
                            type: "extra:set",
                            id: extra.id,
                            quantity: Number(e.target.value) || 0,
                          })
                        }
                        className="w-20 rounded-sm border border-noir-600 bg-noir-800 px-3 py-2 text-sm text-cream-50 outline-none focus:border-gold-600"
                      />
                    </div>
                  ))}
                </div>
              ) : null}

              <ExtrasToggle
                label={s3.addOnboard}
                open={onboardPanelOpen}
                onToggle={() => setOnboardPanelOpen((open) => !open)}
              />

              {onboardPanelOpen ? (
                <div className="flex flex-col gap-3 rounded-sm border border-noir-700 bg-noir-900 p-4">
                  {ONBOARD_EXTRAS.map((extra) => (
                    <label
                      key={extra.id}
                      className="flex items-center justify-between gap-3 text-sm text-cream-300"
                    >
                      <span className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={Boolean(step3.extras[extra.id])}
                          onChange={(e) =>
                            dispatch({
                              type: "extra:set",
                              id: extra.id,
                              quantity: e.target.checked ? 1 : 0,
                            })
                          }
                          className="size-4 accent-gold-500"
                        />
                        {extra.label[locale]}
                      </span>
                      <span className="text-cream-500">
                        {formatEuro(extra.unitPriceEur, locale)}
                      </span>
                    </label>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          {/* --- Toplam ------------------------------------------------------- */}
          <div className="mt-6 flex items-baseline justify-between gap-4 border-t border-noir-800 pt-5">
            <span className="text-sm text-cream-300">{s3.total}</span>
            <span className="font-display text-2xl text-gold-400">
              {price ? formatEuro(price.totalPrice, locale) : "—"}
            </span>
          </div>

          {/* --- Onay ve gönderim ---------------------------------------------- */}
          <label className="mt-6 flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-cream-300">
            <input
              type="checkbox"
              checked={step3.privacyAccepted}
              onChange={(e) => patch({ privacyAccepted: e.target.checked })}
              className="mt-0.5 size-4 shrink-0 accent-gold-500"
            />
            {/*
             * Onay metnindeki bağlantı YENİ SEKMEDE açılır: kullanıcı üç adım
             * doldurduğu formu terk etmek zorunda kalmasın. `stopPropagation`
             * şart — bağlantı bir <label> içinde ve tıklama olayı label'a
             * kabarırsa onay kutusu istemeden işaretlenirdi.
             */}
            <span>
              {s3.privacyBefore}
              <Link
                href={pathFor("privacy", locale)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(event) => event.stopPropagation()}
                className="text-gold-400 underline underline-offset-2 hover:text-gold-300"
              >
                {s3.privacyLinkText}
              </Link>
              {s3.privacyAfter}
            </span>
          </label>

          {firstError("privacyAccepted") ? (
            <p className="mt-2 text-xs text-danger">
              {firstError("privacyAccepted")}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={!canSubmit}
            className="mt-5 w-full rounded-sm bg-linear-to-r from-gold-300 via-gold-500 to-[#c87f2f] px-8 py-4 text-base font-medium text-noir-950 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isSubmitting ? s3.submitting : s3.submit}
          </button>
        </section>
      </form>
    </div>
  );
}

function SummaryRow({
  label,
  value,
  icon = false,
}: {
  label: string;
  value: string;
  icon?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-noir-800 pb-3 last:border-0 last:pb-0">
      <dt className="shrink-0 text-cream-500">{label}</dt>
      <dd className="flex items-center gap-1.5 text-right text-cream-100">
        {icon ? <MapPinIcon className="size-3.5 shrink-0 text-gold-500" /> : null}
        {value}
      </dd>
    </div>
  );
}

/** Ekstra panelini açıp kapatan buton. */
function ExtrasToggle({
  label,
  open,
  onToggle,
}: {
  label: string;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className={`flex w-full items-center justify-between rounded-sm border px-4 py-3 text-sm transition-colors ${
        open
          ? "border-gold-600/60 bg-gold-500/10 text-gold-400"
          : "border-noir-600 text-cream-300 hover:border-gold-600/50 hover:text-gold-400"
      }`}
    >
      {label}
    </button>
  );
}
