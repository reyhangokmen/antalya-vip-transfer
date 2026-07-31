"use client";

import { useReducer, useRef, useTransition } from "react";

import { createBooking } from "@/app/actions/createBooking";
import { BookingConfirmation } from "@/components/home/wizard/BookingConfirmation";
import { Step1QuickSearch } from "@/components/home/wizard/Step1QuickSearch";
import { Step2VehicleSelection } from "@/components/home/wizard/Step2VehicleSelection";
import { Step3PersonalDetails } from "@/components/home/wizard/Step3PersonalDetails";
import {
  createInitialState,
  wizardReducer,
  type Step1Data,
  type Step3Data,
} from "@/components/home/wizard/state";
import { BOOKING_WIZARD_ANCHOR } from "@/data/site";
import type { Locale } from "@/lib/i18n/config";
import { t } from "@/lib/i18n/format";
import { regionName } from "@/lib/regions";
import type { Dictionary } from "@/messages/tr";

/** Toplam adım sayısı — "Adım 2 / 3" göstergesi için. */
const TOTAL_STEPS = 3;

/**
 * Rezervasyon kodunu adres çubuğuna yazar: /tr/rezervasyon?code=KE-XXXXXX
 *
 * NEDEN `history.replaceState`, Next router DEĞİL:
 *   • `router.replace` bir RSC isteği tetikler ve onay ekranını yeniden
 *     kurar — kullanıcı biraz önce gördüğü sayfanın yeniden yüklenmesini
 *     görürdü.
 *   • Ana sayfa STATİK üretiliyor; router üzerinden query param eklemek
 *     gereksiz bir sunucu turu demek. `replaceState` tamamen tarayıcıda kalır.
 *
 * `replaceState` (push değil): kullanıcı geri tuşuna bastığında forma değil,
 * geldiği sayfaya dönmeli — rezervasyon zaten tamamlandı.
 *
 * Bu, adresin YER İMİNE EKLENEBİLİR olmasını sağlar. Sade rezervasyon sayfası
 * (/rezervasyon) bu parametreyi okuyup kodu tekrar gösterir; ana sayfada
 * parametre yalnızca kaydedilebilir bir iz olarak kalır.
 */
function rememberCodeInUrl(bookingCode: string): void {
  if (typeof window === "undefined") return;

  const url = new URL(window.location.href);
  url.searchParams.set("code", bookingCode);
  window.history.replaceState(null, "", url.toString());
}

/**
 * 3 ADIMLI REZERVASYON SİHİRBAZI.
 *
 * MİMARİ KURAL: Adımlar AYRI SAYFALARA GİTMEZ. Hepsi bu bileşenin içinde,
 * client state ile değişir. Bu yüzden yalnızca Hero + widget bölgesi
 * değişir; ana sayfanın geri kalanı (sosyal medya, hizmetler, referanslar,
 * fiyat listesi, blog, footer) hiç yeniden render olmaz — onlar bu bileşenin
 * KARDEŞİDİR, çocuğu değil (bkz. app/[locale]/page.tsx).
 *
 * Hero bir SUNUCU bileşenidir ve buraya `children` olarak geçirilir. Böylece
 * adım 1'de Hero'yu gösterebiliyor, adım 2+'da yerine sihirbazı koyabiliyoruz
 * — Hero'yu client'a taşımadan.
 */
export function BookingWizard({
  locale,
  dict,
  children,
  initialPickup,
  initialDropoff,
}: {
  locale: Locale;
  /** Sihirbazın ihtiyaç duyduğu sözlük parçaları — tamamı değil. */
  dict: {
    quickBooking: Dictionary["quickBooking"];
    wizard: Dictionary["wizard"];
    common: Dictionary["common"];
  };
  /**
   * Adım 1'de gösterilen Hero bölümü (sunucu bileşeni).
   *
   * Ana sayfada doludur; sade rezervasyon sayfasında (/rezervasyon) YOKTUR —
   * o zaman form hero'ya binmez, kendi başına durur.
   */
  children?: React.ReactNode;
  /**
   * Alış noktasının bölge kimliği; adım 1'de ön seçili gelir.
   *
   * Bölge transfer sayfalarındaki "Hızlı Rezervasyon" butonu havalimanını
   * buradan taşır — o sayfa zaten "Antalya Havalimanı → bölge" rotasını
   * anlatıyor, ziyaretçiye aynı seçimi tekrar yaptırmıyoruz.
   */
  initialPickup?: string;
  /**
   * Varış noktasının bölge kimliği; adım 1'de ön seçili gelir.
   * Otel ve bölge detay sayfalarındaki "Hızlı Rezervasyon" butonu bunu taşır.
   */
  initialDropoff?: string;
}) {
  /*
   * Lazy başlatıcı: ön doldurma yalnızca ilk render'da hesaplanır.
   *
   * Nesne DOĞRUDAN `useReducer`'a verilmez, `useRef` ile de saklanmaz —
   * üçüncü argüman olarak geçen `init` fonksiyonu yalnızca ilk render'da
   * çalıştığı için her render'da yeni bir nesne oluşması sorun değildir.
   */
  const [state, dispatch] = useReducer(
    wizardReducer,
    { pickup: initialPickup, dropoff: initialDropoff },
    createInitialState,
  );
  const [isPending, startTransition] = useTransition();

  /**
   * Adım değişince sihirbazın üstüne kaydır.
   * Adım 2 ve 3 adım 1'den uzun olduğu için, kaydırmadan bırakırsak kullanıcı
   * sayfanın ortasında yeni bir ekranla karşılaşıyor.
   */
  const containerRef = useRef<HTMLDivElement>(null);

  const scrollToTop = () => {
    containerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  function goToStep2(value: Step1Data) {
    dispatch({ type: "step1:submit", value });
    scrollToTop();
  }

  function handleBack() {
    dispatch({ type: "back" });
    scrollToTop();
  }

  /**
   * Üç adımın verisini tek bir gövdeye çevirip server action'a gönderir.
   *
   * Fiyat GÖNDERİLMEZ: sunucu tutarı kendisi hesaplar
   * (bkz. app/actions/createBooking.ts). Tarayıcıdan gelen bir tutara
   * güvenmek, isteyenin 1 €'ya transfer ayırtabilmesi demek olurdu.
   */
  function handleSubmit() {
    if (!state.step2) return;

    const s3 = state.step3;

    const payload = {
      pickupLocation: state.step1.pickup,
      dropoffLocation: state.step1.dropoff,
      adultCount: Number(state.step1.adults),
      childCount: Number(state.step1.children),
      currency: state.step1.currency,

      vehicleType: state.step2.vehicleType,
      tripType: state.step2.tripType,

      fullName: s3.fullName,
      email: s3.email,
      phoneDialCode: s3.phoneDialCode,
      phoneNumber: s3.phoneNumber,
      notes: s3.notes,

      arrivalDateTime: buildArrivalDateTime(s3),
      flightNumber: s3.flightNumber,
      airlineOrDescription: s3.airline,
      dropoffAddress: s3.dropoffAddress,

      extras: s3.extras,
      privacyAccepted: s3.privacyAccepted,
    };

    startTransition(async () => {
      const result = await createBooking(payload);

      if (result.ok) {
        dispatch({ type: "confirmed", bookingCode: result.bookingCode });
        rememberCodeInUrl(result.bookingCode);
        scrollToTop();
        return;
      }

      dispatch({
        type: "errors",
        formError: result.message ?? dict.wizard.errors.generic,
        fieldErrors: result.fieldErrors ?? {},
      });
    });
  }

  const isStep1 = state.step === 1;

  return (
    /*
     * `id` Header'daki "Rezervasyon" butonunun kaydırma hedefidir
     * (bkz. data/site.ts → BOOKING_WIZARD_ANCHOR). `scroll-mt-24` sabit
     * header'ın yüksekliğini telafi eder, aksi hâlde sihirbazın üstü
     * menünün altında kalırdı.
     */
    <div
      id={BOOKING_WIZARD_ANCHOR}
      ref={containerRef}
      className="scroll-mt-24"
    >
      {/*
       * `key` adım numarasıdır: adım değişince React alt ağacı yeniden takar
       * ve CSS animasyonu baştan çalışır. Ani zıplama yerine yumuşak bir
       * geçiş elde ediyoruz (bkz. app/globals.css → .wizard-step).
       */}
      <div key={state.step} className="wizard-step">
        {isStep1 ? (
          <>
            {/* Hero — sunucu bileşeni, children olarak geliyor. */}
            {children}

            <Step1QuickSearch
              locale={locale}
              labels={dict.quickBooking}
              airportName={dict.common.airport}
              initial={state.step1}
              onSubmit={goToStep2}
              /* Hero yoksa (sade rezervasyon sayfası) kartın negatif üst
                 boşluğu anlamsız kalır — bindirecek bir görsel yok. */
              overlapHero={Boolean(children)}
            />
          </>
        ) : (
          /* Adım 2, 3 ve onay Hero'nun YERİNE geçer. Sabit header'ın altında
             kalmasınlar diye üstten boşluk veriliyor. */
          <section className="relative bg-noir-950 pt-28 pb-16 sm:pt-32 sm:pb-20">
            {/* Hero ile aynı dili konuşan hafif altın ışık. */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              <div className="absolute -top-40 left-1/2 h-[36rem] w-[36rem] -translate-x-1/2 rounded-full bg-gold-600/10 blur-[140px]" />
            </div>

            <div className="relative">
              {state.step !== 4 ? (
                <div className="mx-auto mb-6 max-w-7xl px-4 sm:px-6 lg:px-8">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="w-full rounded-sm bg-linear-to-r from-gold-300 via-gold-500 to-[#c87f2f] px-6 py-3 text-sm font-medium text-noir-950 transition-opacity hover:opacity-90"
                  >
                    {dict.wizard.back}
                  </button>

                  <p className="mt-3 text-center text-xs tracking-widest text-cream-700 uppercase">
                    {t(dict.wizard.stepLabel, {
                      current: state.step,
                      total: TOTAL_STEPS,
                    })}
                  </p>
                </div>
              ) : null}

              {state.step === 2 ? (
                <Step2VehicleSelection
                  locale={locale}
                  labels={dict.wizard}
                  airportName={dict.common.airport}
                  step1={state.step1}
                  onSubmit={(value) => {
                    dispatch({ type: "step2:submit", value });
                    scrollToTop();
                  }}
                />
              ) : null}

              {state.step === 3 && state.step2 ? (
                <Step3PersonalDetails
                  locale={locale}
                  labels={dict.wizard}
                  common={dict.common}
                  step1={state.step1}
                  step2={state.step2}
                  step3={state.step3}
                  dispatch={dispatch}
                  onSubmit={handleSubmit}
                  isSubmitting={isPending}
                  fieldErrors={state.fieldErrors}
                  formError={state.formError}
                />
              ) : null}

              {state.step === 4 && state.bookingCode ? (
                <BookingConfirmation
                  labels={dict.wizard.confirmation}
                  bookingCode={state.bookingCode}
                  email={state.step3.email}
                  /* Müşterinin WhatsApp mesajına girecek rota ve tarih.
                     Bunlar ZATEN client durumunda; veritabanına ikinci bir
                     sorgu atmaya gerek yok. */
                  route={t(dict.wizard.step2.route, {
                    pickup:
                      regionName(state.step1.pickup, dict.common.airport) ??
                      state.step1.pickup,
                    dropoff:
                      regionName(state.step1.dropoff, dict.common.airport) ??
                      state.step1.dropoff,
                  })}
                  date={formatArrivalForDisplay(state.step3)}
                  onNewBooking={() => {
                    dispatch({ type: "reset" });
                    scrollToTop();
                  }}
                />
              ) : null}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

/**
 * Beş ayrı dropdown'ı tek bir ISO tarihe çevirir: "2026-08-14T15:30".
 *
 * Eksik bir parça varsa boş dize döner — zod şeması bunu "tarih ve saat
 * seçin" hatasına çevirir. Burada sessizce bugünün tarihine düşmek, kullanıcı
 * fark etmeden yanlış güne rezervasyon yapması demek olurdu.
 */
function buildArrivalDateTime(step3: Step3Data): string {
  const { year, month, day, hour, minute } = step3;

  if (!year || !month || !day || !hour || !minute) return "";

  return `${year}-${month}-${day}T${hour}:${minute}`;
}

/**
 * Varış tarihini insan okunur biçime çevirir: "14.08.2026 15:30".
 *
 * `formatDate` (Intl) YERİNE elle biçimlendirme: alanlar zaten ayrı ayrı
 * string olarak duruyor, araya bir `Date` nesnesi sokmak saat dilimi
 * kaymasına yol açardı (kullanıcı 15:30 seçip mesajda 12:30 görmemeli).
 */
function formatArrivalForDisplay(step3: Step3Data): string {
  const { year, month, day, hour, minute } = step3;

  if (!year || !month || !day || !hour || !minute) return "";

  return `${day}.${month}.${year} ${hour}:${minute}`;
}
