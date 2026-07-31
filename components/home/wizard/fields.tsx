"use client";

/**
 * Sihirbazın üç adımının paylaştığı form parçaları.
 *
 * Tek yerde toplanmalarının sebebi tutarlılık: koyu zemin, altın odak halkası
 * ve hata durumunda kırmızı çerçeve üç adımda da birebir aynı görünmeli.
 */

/** Tüm input, select ve textarea'ların paylaştığı görsel stil. */
export function controlClass(invalid = false): string {
  return [
    "w-full rounded-sm border bg-noir-800 px-4 py-3 text-sm text-cream-50",
    "transition-colors outline-none placeholder:text-cream-700",
    invalid
      ? "border-danger focus:border-danger"
      : "border-noir-600 focus:border-gold-600",
  ].join(" ");
}

/**
 * Etiket + alan + hata mesajı üçlüsü.
 *
 * Hata varsa `aria-describedby` ile alana bağlanır; ekran okuyucu alana
 * odaklandığında hatayı da okur.
 */
export function Field({
  id,
  label,
  required = false,
  optionalLabel,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  /** "(opsiyonel)" metni — zorunlu olmayan alanlarda gösterilir. */
  optionalLabel?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className="flex items-baseline gap-1.5 text-xs tracking-wider text-cream-500 uppercase"
      >
        {label}
        {required ? (
          <span className="text-gold-500" aria-hidden="true">
            *
          </span>
        ) : optionalLabel ? (
          <span className="text-[0.65rem] normal-case text-cream-700">
            {optionalLabel}
          </span>
        ) : null}
      </label>

      {children}

      {error ? (
        <p id={`${id}-error`} className="text-xs text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Bir alanın hata durumunda alması gereken erişilebilirlik öznitelikleri. */
export function errorProps(id: string, error?: string) {
  return {
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
  };
}

/** Adet alanı — yolcu sayısı ve çocuk koltuğu için. */
export function CountInput({
  id,
  value,
  limits,
  onChange,
  onBlurClamp,
}: {
  id: string;
  value: string;
  limits: { min: number; max: number };
  onChange: (value: string) => void;
  onBlurClamp: (value: string) => void;
}) {
  return (
    <input
      id={id}
      type="number"
      inputMode="numeric"
      min={limits.min}
      max={limits.max}
      step={1}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onBlur={(event) => onBlurClamp(event.target.value)}
      className={controlClass()}
    />
  );
}
