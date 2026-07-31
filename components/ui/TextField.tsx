"use client";

import { useId, useState } from "react";

import { cn } from "@/lib/utils";

type TextFieldProps = {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  /** Alan bazlı hata mesajı (sunucudan veya client doğrulamasından). */
  error?: string;
  type?: "text" | "email" | "password";
  placeholder?: string;
  autoComplete?: string;
  disabled?: boolean;
  /** Şifre alanlarında göz ikonuyla gizle/göster desteği. */
  revealable?: boolean;
  /** Input'un hemen altında gösterilecek yardımcı içerik (örn. checklist). */
  hint?: React.ReactNode;
};

/**
 * Tüm auth formlarının kullandığı input bileşeni.
 * Etiket, hata durumu, erişilebilirlik bağlantıları (aria-describedby) ve
 * şifre göster/gizle davranışını tek yerde toplar.
 */
export function TextField({
  label,
  name,
  value,
  onChange,
  error,
  type = "text",
  placeholder,
  autoComplete,
  disabled = false,
  revealable = false,
  hint,
}: TextFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  const [revealed, setRevealed] = useState(false);
  const effectiveType = revealable && revealed ? "text" : type;

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-xs font-medium tracking-wide text-cream-300 uppercase"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          name={name}
          type={effectiveType}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={
            [error ? errorId : null, hint ? hintId : null]
              .filter(Boolean)
              .join(" ") || undefined
          }
          className={cn(
            "w-full rounded-xl border bg-noir-850 px-4 py-3 text-cream-50 placeholder:text-cream-700",
            "transition-colors duration-200 outline-none",
            "disabled:cursor-not-allowed disabled:opacity-60",
            revealable && "pr-12",
            error
              ? "border-[color:var(--color-danger)]/60 focus:border-[color:var(--color-danger)]"
              : "border-noir-700 hover:border-noir-600 focus:border-gold-500",
          )}
        />

        {revealable ? (
          <button
            type="button"
            onClick={() => setRevealed((current) => !current)}
            disabled={disabled}
            aria-label={revealed ? "Şifreyi gizle" : "Şifreyi göster"}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-cream-500 transition-colors hover:text-gold-400 disabled:opacity-60"
          >
            {revealed ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        ) : null}
      </div>

      {hint ? (
        <div id={hintId} className="mt-3">
          {hint}
        </div>
      ) : null}

      {error ? (
        <p
          id={errorId}
          className="mt-2 text-xs text-[color:var(--color-danger)]"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

function EyeIcon() {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.25 12S5.5 5.25 12 5.25 21.75 12 21.75 12 18.5 18.75 12 18.75 2.25 12 2.25 12Z"
      />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.98 8.22A10.5 10.5 0 0 0 2.25 12s3.25 6.75 9.75 6.75c1.32 0 2.5-.28 3.55-.73M6.53 6.53A10.2 10.2 0 0 1 12 5.25c6.5 0 9.75 6.75 9.75 6.75a12.5 12.5 0 0 1-2.9 3.72M9.88 9.88a3 3 0 1 0 4.24 4.24M3 3l18 18"
      />
    </svg>
  );
}
