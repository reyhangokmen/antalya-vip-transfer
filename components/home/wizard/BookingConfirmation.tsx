"use client";

import { useState } from "react";

import { buildWhatsAppUrl } from "@/data/site";
import { CheckIcon } from "@/components/ui/Icons";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { t } from "@/lib/i18n/format";
import type { Dictionary } from "@/messages/tr";

/**
 * ONAY EKRANI — sihirbazın 4. adımı.
 *
 * Ayrı bir sayfaya gitmez: Hero'nun yerini alan görsel bir durumdur, alttaki
 * bölümler (sosyal medya, hizmetler, fiyatlar, blog) yerinde kalır.
 *
 * İKİ KULLANIM BİÇİMİ:
 *   1. Rezervasyon biter bitmez — rota ve tarih elimizde, WhatsApp mesajı
 *      dolu gider.
 *   2. `?code=` adresiyle geri dönüldüğünde — yalnızca kod bilinir
 *      (`route`/`date` verilmez), mesaj kısa biçimde kurulur. Veritabanından
 *      kod ile kayıt ÇEKİLMEZ: altı karakterlik bir kodla başkasının
 *      adı, telefonu ve adresi okunabilir hâle gelirdi.
 */
export function BookingConfirmation({
  labels,
  bookingCode,
  email,
  route,
  date,
  onNewBooking,
}: {
  labels: Dictionary["wizard"]["confirmation"];
  bookingCode: string;
  /** Yer imiyle dönüşte bilinmez. */
  email?: string;
  /** "Antalya Havalimanı → Lara" — yalnızca taze rezervasyonda bilinir. */
  route?: string;
  /** "14.08.2026 15:30" — yalnızca taze rezervasyonda bilinir. */
  date?: string;
  /** Yer imiyle dönüşte sihirbaz yok, dolayısıyla buton da gösterilmez. */
  onNewBooking?: () => void;
}) {
  const isFresh = Boolean(route && date);

  /*
   * Mesaj, elimizdeki bilgiye göre iki şablondan birinden kurulur. Eksik
   * alanı boş bırakıp "Rota: " yazmak, işletmeye yarım bir mesaj göndermek
   * olurdu.
   */
  const whatsappMessage = isFresh
    ? t(labels.whatsappMessage, {
        code: bookingCode,
        route: route ?? "",
        date: date ?? "",
      })
    : t(labels.whatsappMessageShort, { code: bookingCode });

  return (
    <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
      <span className="mx-auto flex size-16 items-center justify-center rounded-full border border-gold-600/50 bg-gold-500/10 text-gold-400">
        <CheckIcon className="size-8" />
      </span>

      <p className="eyebrow mt-8">{labels.eyebrow}</p>

      <h2 className="mt-4 font-display text-3xl leading-tight text-cream-50 text-balance sm:text-4xl">
        {isFresh ? labels.title : labels.savedTitle}
      </h2>

      <div aria-hidden="true" className="mx-auto mt-6 h-px w-24 rule-gold" />

      <p className="mt-6 text-base leading-relaxed text-cream-300 text-pretty">
        {isFresh ? labels.body : labels.savedBody}
      </p>

      {/*
       * UYARI ŞERİDİ kodun ÜSTÜNDE duruyor: okuyan göz koda inmeden önce
       * "bunu kaydet" mesajını alsın.
       */}
      <p
        role="alert"
        className="mt-8 rounded-sm border border-gold-600/40 bg-gold-500/10 px-5 py-4 text-sm leading-relaxed text-gold-200"
      >
        {labels.saveWarning}
      </p>

      <CodeBox
        bookingCode={bookingCode}
        codeLabel={labels.codeLabel}
        copyLabel={labels.copy}
        copiedLabel={labels.copied}
        failedLabel={labels.copyFailed}
      />

      {/* --- Müşteriden işletmeye WhatsApp ------------------------------- */}
      <div className="mt-8">
        <a
          href={buildWhatsAppUrl(whatsappMessage)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-3 rounded-sm bg-[#25D366] px-7 py-4 text-base font-medium text-white transition-transform duration-200 hover:scale-105"
        >
          <WhatsAppIcon className="size-5" />
          {labels.whatsappCta}
        </a>

        <p className="mt-3 text-xs leading-relaxed text-cream-500">
          {labels.whatsappNote}
        </p>
      </div>

      {email ? (
        <p className="mt-8 text-sm text-cream-500">
          {t(labels.emailNote, { email })}
        </p>
      ) : null}

      {onNewBooking ? (
        <button
          type="button"
          onClick={onNewBooking}
          className="mt-8 inline-flex items-center rounded-sm border border-gold-600/60 px-8 py-4 text-base text-gold-400 transition-colors hover:border-gold-500 hover:bg-gold-500/10"
        >
          {labels.newBooking}
        </button>
      ) : null}
    </div>
  );
}

/** Kod kutusu + panoya kopyalama. */
function CodeBox({
  bookingCode,
  codeLabel,
  copyLabel,
  copiedLabel,
  failedLabel,
}: {
  bookingCode: string;
  codeLabel: string;
  copyLabel: string;
  copiedLabel: string;
  failedLabel: string;
}) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    /*
     * `navigator.clipboard` HER ZAMAN VAR SAYILAMAZ: yalnızca güvenli
     * bağlamlarda (https / localhost) tanımlıdır ve kullanıcı izni
     * reddedebilir. Bu yüzden hem varlık kontrolü hem try/catch var —
     * kopyalanamazsa kullanıcıya kodu elle seçmesi söylenir.
     */
    try {
      if (!navigator.clipboard) throw new Error("clipboard yok");
      await navigator.clipboard.writeText(bookingCode);
      setState("copied");
    } catch {
      setState("failed");
    }

    // Geri bildirim kalıcı olmasın; kullanıcı tekrar kopyalamak isteyebilir.
    window.setTimeout(() => setState("idle"), 2500);
  }

  return (
    <div className="mx-auto mt-4 max-w-sm rounded-sm border border-gold-600/40 bg-noir-850 px-6 py-5">
      <p className="text-xs tracking-wider text-cream-500 uppercase">
        {codeLabel}
      </p>

      {/* `select-all` tek tıkla tüm kodu seçtirir — kopyalama çalışmasa bile
          kullanıcı kodu kolayca alabilir. */}
      <p className="mt-2 font-display text-4xl tracking-[0.2em] text-gold-400 select-all">
        {bookingCode}
      </p>

      <button
        type="button"
        onClick={copy}
        className="mt-4 inline-flex items-center gap-2 rounded-sm border border-gold-600/60 px-5 py-2 text-sm text-gold-400 transition-colors hover:bg-gold-500/10"
      >
        {state === "copied"
          ? copiedLabel
          : state === "failed"
            ? failedLabel
            : copyLabel}
      </button>

      {/* Ekran okuyucular durum değişimini duysun. */}
      <span aria-live="polite" className="sr-only">
        {state === "copied" ? copiedLabel : state === "failed" ? failedLabel : ""}
      </span>
    </div>
  );
}
