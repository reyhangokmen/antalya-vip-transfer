"use client";

import { evaluatePassword } from "@/lib/validations/password";
import { cn } from "@/lib/utils";

/**
 * Kullanıcı şifresini yazarken kuralların durumunu anlık gösterir.
 *
 * Kural listesi lib/validations/password.ts içindeki PASSWORD_RULES'tan gelir —
 * yani sunucunun uyguladığı kurallarla birebir aynıdır. Bu bir kolaylık
 * katmanıdır; asıl doğrulama her zaman sunucuda tekrar yapılır.
 */
export function PasswordChecklist({ value }: { value: string }) {
  const rules = evaluatePassword(value);

  return (
    <ul className="space-y-1.5" aria-label="Şifre gereksinimleri">
      {rules.map((rule) => (
        <li
          key={rule.id}
          className={cn(
            "flex items-center gap-2 text-xs transition-colors duration-200",
            rule.passed ? "text-[color:var(--color-success)]" : "text-cream-500",
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[10px] leading-none transition-colors duration-200",
              rule.passed
                ? "border-[color:var(--color-success)] bg-[color:var(--color-success)]/15"
                : "border-noir-600",
            )}
          >
            {rule.passed ? "✓" : ""}
          </span>
          <span>{rule.label}</span>
          {/* Ekran okuyucular için durum bilgisi. */}
          <span className="sr-only">
            {rule.passed ? "koşul sağlandı" : "koşul sağlanmadı"}
          </span>
        </li>
      ))}
    </ul>
  );
}
