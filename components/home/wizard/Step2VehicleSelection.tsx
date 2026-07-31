"use client";

import Image from "next/image";
import { useState } from "react";

import { formatEuro } from "@/data/prices";
import { VEHICLES, oneWayPrice, roundTripPrice } from "@/data/vehicles";
import { CheckIcon } from "@/components/ui/Icons";
import type { Step1Data, Step2Data } from "@/components/home/wizard/state";
import type { Locale } from "@/lib/i18n/config";
import { t } from "@/lib/i18n/format";
import { routeBasePriceEur, type TripType } from "@/lib/booking/pricing";
import { regionName } from "@/lib/regions";
import type { Dictionary } from "@/messages/tr";

/**
 * ADIM 2 — ARAÇ SEÇİMİ.
 *
 * Her araç kartı kendi transfer türü seçimini (tek yön / gidiş-dönüş) tutar;
 * "ŞİMDİ REZERVASYON" butonuna basıldığında o kartın seçimi üst bileşene
 * gider. Böylece kullanıcı iki aracın fiyatlarını yan yana karşılaştırırken
 * seçimini kaybetmez.
 *
 * Rota fiyatlandırılamıyorsa (iki ucu da fiyat listesinde olmayan transfer)
 * radio butonları devre dışı kalır ve "fiyat için iletişime geçin" gösterilir.
 */
export function Step2VehicleSelection({
  locale,
  labels,
  airportName,
  step1,
  onSubmit,
}: {
  locale: Locale;
  labels: Dictionary["wizard"];
  airportName: string;
  step1: Step1Data;
  onSubmit: (value: Step2Data) => void;
}) {
  const step2 = labels.step2;

  const pickupLabel = regionName(step1.pickup, airportName) ?? step1.pickup;
  const dropoffLabel = regionName(step1.dropoff, airportName) ?? step1.dropoff;

  const basePrice = routeBasePriceEur(step1.pickup, step1.dropoff);

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
      <h2 className="font-display text-3xl leading-tight text-cream-50 text-balance sm:text-4xl">
        {step2.title}
      </h2>

      <p className="mt-3 text-base text-gold-400">
        {t(step2.route, { pickup: pickupLabel, dropoff: dropoffLabel })}
      </p>

      {/* Para birimi EUR değilse fiyatın hangi para biriminde olduğunu söyle. */}
      {step1.currency !== "EUR" ? (
        <p className="mt-3 rounded-sm border border-noir-700 bg-noir-850 px-4 py-3 text-xs text-cream-500">
          {t(step2.currencyNote, { currency: step1.currency })}
        </p>
      ) : null}

      <ul className="mt-8 flex flex-col gap-6">
        {VEHICLES.map((vehicle) => (
          <li key={vehicle.id}>
            <VehicleCard
              locale={locale}
              step2Labels={step2}
              vehicle={vehicle}
              basePrice={basePrice}
              onSubmit={onSubmit}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

function VehicleCard({
  locale,
  step2Labels,
  vehicle,
  basePrice,
  onSubmit,
}: {
  locale: Locale;
  step2Labels: Dictionary["wizard"]["step2"];
  vehicle: (typeof VEHICLES)[number];
  basePrice: number | undefined;
  onSubmit: (value: Step2Data) => void;
}) {
  const [tripType, setTripType] = useState<TripType>("ONE_WAY");

  const oneWay = oneWayPrice(basePrice, vehicle);
  const priceUnavailable = oneWay === undefined;

  return (
    <article className="overflow-hidden rounded-sm border border-noir-700 bg-noir-900">
      {/* --- Gri başlık çubuğu ---------------------------------------------- */}
      <header className="flex flex-wrap items-baseline gap-x-2 border-b border-noir-700 bg-noir-800 px-5 py-3">
        <h3 className="font-display text-lg text-cream-50">{vehicle.name}</h3>
        <span className="text-sm text-cream-500">
          ({vehicle.capacity[locale]})
        </span>
      </header>

      <div className="grid gap-6 p-5 sm:p-6 md:grid-cols-2">
        {/* --- Araç görseli ------------------------------------------------- */}
        {/*
         * `bg-noir-800` basit bir yükleme durumudur: fotoğraf inene kadar
         * kutu boş beyaz değil, temaya uygun koyu bir yüzey görünür. Oran
         * `aspect-16/10` ile sabitlendiği için yükleme sırasında yerleşim
         * kaymaz (CLS yok).
         */}
        <div className="relative aspect-16/10 overflow-hidden rounded-sm border border-noir-700 bg-noir-800">
          <Image
            src={vehicle.image}
            alt={vehicle.imageAlt[locale]}
            fill
            sizes="(min-width: 768px) 24rem, 92vw"
            className="object-cover"
          />
        </div>

        {/* --- Dahil hizmetler ---------------------------------------------- */}
        <div>
          <h4 className="text-sm font-medium tracking-wide text-gold-400 uppercase">
            {step2Labels.includedServices}
          </h4>

          <ul className="mt-4 flex flex-col gap-2.5">
            {vehicle.includedServices.map((service) => (
              <li
                key={service.en}
                className="flex items-start gap-2 text-sm text-cream-300"
              >
                <CheckIcon className="mt-0.5 size-4 shrink-0 text-gold-500" />
                {service[locale]}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* --- Fiyat seçenekleri ---------------------------------------------- */}
      <div className="border-t border-noir-800 px-5 pb-5 sm:px-6 sm:pb-6">
        {priceUnavailable ? (
          <div className="mt-5 rounded-sm border border-noir-700 bg-noir-850 px-4 py-4">
            <p className="font-display text-lg text-gold-400">
              {step2Labels.priceOnRequest}
            </p>
            <p className="mt-2 text-sm text-cream-500">
              {step2Labels.priceOnRequestNote}
            </p>
          </div>
        ) : (
          <>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <TripTypeOption
                name={`${vehicle.id}-trip`}
                value="ONE_WAY"
                checked={tripType === "ONE_WAY"}
                onSelect={setTripType}
                label={t(step2Labels.oneWay, {
                  price: formatEuro(oneWay, locale),
                })}
              />
              <TripTypeOption
                name={`${vehicle.id}-trip`}
                value="ROUND_TRIP"
                checked={tripType === "ROUND_TRIP"}
                onSelect={setTripType}
                label={t(step2Labels.roundTrip, {
                  price: formatEuro(roundTripPrice(oneWay), locale),
                })}
              />
            </div>

            <p className="mt-3 text-xs text-cream-700">
              {step2Labels.priceNote}
            </p>
          </>
        )}

        <button
          type="button"
          disabled={priceUnavailable}
          onClick={() => onSubmit({ vehicleType: vehicle.id, tripType })}
          className="mt-5 w-full rounded-sm bg-linear-to-r from-gold-300 via-gold-500 to-[#c87f2f] px-8 py-4 text-base font-medium text-noir-950 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {step2Labels.bookNow}
        </button>
      </div>
    </article>
  );
}

/**
 * Tek yön / gidiş-dönüş seçeneği.
 *
 * Görünürde bir kart, altta gerçek bir radio input var: klavye ile gezinme,
 * ok tuşlarıyla seçim ve ekran okuyucu desteği tarayıcıdan hazır gelsin diye.
 */
function TripTypeOption({
  name,
  value,
  checked,
  label,
  onSelect,
}: {
  name: string;
  value: TripType;
  checked: boolean;
  label: string;
  onSelect: (value: TripType) => void;
}) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-3 rounded-sm border px-4 py-3.5 text-sm transition-colors ${
        checked
          ? "border-gold-500 bg-gold-500/10 text-cream-50"
          : "border-noir-600 text-cream-300 hover:border-noir-600 hover:bg-noir-850"
      }`}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onSelect(value)}
        className="size-4 accent-gold-500"
      />
      {label}
    </label>
  );
}
