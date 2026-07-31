"use client";

import Link from "next/link";
import { useState, useTransition, type SubmitEvent } from "react";

import { sendContactMessage } from "@/app/actions/sendContactMessage";
import { pathFor, type Locale } from "@/lib/i18n/config";
import {
  contactSchema,
  type ContactInput,
} from "@/lib/validations/contact";
import type { Dictionary } from "@/messages/tr";

/** Formun boş hâli — gönderim sonrası buraya dönülür. */
const EMPTY = {
  fullName: "",
  email: "",
  phone: "",
  message: "",
  privacyAccepted: false,
};

type FieldErrors = Partial<Record<keyof ContactInput, string>>;

/**
 * İLETİŞİM FORMU — SAĞ SÜTUN.
 *
 * DOĞRULAMA İKİ KEZ: burada anlık geri bildirim için, server action içinde
 * güvenlik kararı olarak. İkisi de AYNI şemayı (lib/validations/contact.ts)
 * kullanır; kural iki yerde ayrı yazılmaz.
 *
 * HATA POLİTİKASI: mail gönderilemezse kullanıcıya AÇIKÇA söylenir. Bu form
 * mesajı hiçbir yere kaydetmiyor — "alındı" deyip iletmemek, cevap bekleyen
 * ama kimsenin dönmeyeceği bir ziyaretçi bırakırdı.
 */
export function ContactForm({
  locale,
  labels,
}: {
  locale: Locale;
  labels: Dictionary["contact"]["form"];
}) {
  const [values, setValues] = useState(EMPTY);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  function patch(next: Partial<typeof EMPTY>) {
    setValues((current) => ({ ...current, ...next }));
    setFormError(null);
    // Kullanıcı yazmaya başlayınca o alanın hatası kalkar.
    setFieldErrors((current) => {
      const cleaned = { ...current };
      for (const key of Object.keys(next)) delete cleaned[key as keyof ContactInput];
      return cleaned;
    });
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSuccess(false);

    const parsed = contactSchema.safeParse(values);

    if (!parsed.success) {
      const errors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof ContactInput | undefined;
        if (field && !errors[field]) errors[field] = issue.message;
      }
      setFieldErrors(errors);
      return;
    }

    startTransition(async () => {
      const result = await sendContactMessage(parsed.data);

      if (result.ok) {
        setSuccess(true);
        setValues(EMPTY);
        setFieldErrors({});
        return;
      }

      setFormError(result.message);
      setFieldErrors(result.fieldErrors ?? {});
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label={labels.formLabel}
      className="rounded-xl border border-noir-700 bg-noir-850 p-6 sm:p-8"
    >
      {success ? (
        <p
          role="status"
          className="mb-6 rounded-sm border border-success/40 bg-success-bg px-5 py-4 text-sm leading-relaxed text-success"
        >
          {labels.successMessage}
        </p>
      ) : null}

      {formError ? (
        <p
          role="alert"
          className="mb-6 rounded-sm border border-danger/40 bg-danger-bg px-5 py-4 text-sm leading-relaxed text-danger"
        >
          {formError}
        </p>
      ) : null}

      <div className="flex flex-col gap-5">
        <Field
          id="contact-fullName"
          label={labels.fullName}
          required
          error={fieldErrors.fullName}
        >
          <input
            id="contact-fullName"
            type="text"
            value={values.fullName}
            onChange={(event) => patch({ fullName: event.target.value })}
            disabled={isPending}
            autoComplete="name"
            aria-invalid={fieldErrors.fullName ? true : undefined}
            className={controlClass(Boolean(fieldErrors.fullName))}
          />
        </Field>

        <Field
          id="contact-email"
          label={labels.email}
          required
          error={fieldErrors.email}
        >
          <input
            id="contact-email"
            type="email"
            value={values.email}
            onChange={(event) => patch({ email: event.target.value })}
            disabled={isPending}
            autoComplete="email"
            aria-invalid={fieldErrors.email ? true : undefined}
            className={controlClass(Boolean(fieldErrors.email))}
          />
        </Field>

        <Field
          id="contact-phone"
          label={labels.phone}
          optional={labels.optional}
          error={fieldErrors.phone}
        >
          <input
            id="contact-phone"
            type="tel"
            value={values.phone}
            onChange={(event) => patch({ phone: event.target.value })}
            disabled={isPending}
            autoComplete="tel"
            className={controlClass(Boolean(fieldErrors.phone))}
          />
        </Field>

        <Field
          id="contact-message"
          label={labels.message}
          required
          error={fieldErrors.message}
        >
          <textarea
            id="contact-message"
            rows={6}
            value={values.message}
            onChange={(event) => patch({ message: event.target.value })}
            disabled={isPending}
            aria-invalid={fieldErrors.message ? true : undefined}
            className={`${controlClass(Boolean(fieldErrors.message))} resize-y`}
          />
        </Field>

        {/* --- Gizlilik onayı ------------------------------------------- */}
        <div>
          <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-cream-300">
            <input
              type="checkbox"
              checked={values.privacyAccepted}
              onChange={(event) =>
                patch({ privacyAccepted: event.target.checked })
              }
              disabled={isPending}
              className="mt-0.5 size-4 shrink-0 accent-gold-500"
            />
            <span>
              <Link
                href={pathFor("privacy", locale)}
                target="_blank"
                rel="noopener noreferrer"
                /* Bağlantı <label> içinde: tıklama kabarırsa onay kutusu
                   istemeden işaretlenirdi. */
                onClick={(event) => event.stopPropagation()}
                className="text-gold-400 underline underline-offset-2 hover:text-gold-300"
              >
                {labels.privacyLinkText}
              </Link>
              {labels.privacyAfter}
            </span>
          </label>

          {fieldErrors.privacyAccepted ? (
            <p className="mt-2 text-sm text-danger">
              {fieldErrors.privacyAccepted}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="mt-1 w-full rounded-sm bg-linear-to-r from-gold-300 via-gold-500 to-[#c87f2f] px-8 py-4 text-base font-medium text-noir-950 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? labels.sending : labels.submit}
        </button>
      </div>
    </form>
  );
}

function controlClass(invalid: boolean): string {
  return `w-full rounded-sm border bg-noir-900 px-4 py-3 text-cream-100 outline-none transition-colors placeholder:text-cream-700 focus:border-gold-500 disabled:opacity-60 ${
    invalid ? "border-danger" : "border-noir-600"
  }`;
}

function Field({
  id,
  label,
  required,
  optional,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  optional?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm text-cream-200">
        {label}
        {required ? <span className="ml-0.5 text-gold-500">*</span> : null}
        {optional ? (
          <span className="ml-1 text-xs text-cream-500">{optional}</span>
        ) : null}
      </label>

      {children}

      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
    </div>
  );
}
