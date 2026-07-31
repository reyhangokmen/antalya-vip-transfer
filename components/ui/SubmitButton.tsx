"use client";

import { Spinner } from "@/components/ui/Spinner";
import { cn } from "@/lib/utils";

/**
 * Formların ana aksiyon butonu.
 * Yükleme durumunda spinner gösterir ve çift gönderimi engellemek için
 * kendini devre dışı bırakır.
 */
export function SubmitButton({
  children,
  loading = false,
  loadingLabel,
  disabled = false,
  className,
}: {
  children: React.ReactNode;
  loading?: boolean;
  loadingLabel?: string;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="submit"
      disabled={loading || disabled}
      aria-busy={loading}
      className={cn(
        "flex w-full items-center justify-center gap-2.5 rounded-xl px-6 py-3.5",
        "bg-gradient-to-b from-gold-400 to-gold-600 text-noir-950",
        "text-sm font-semibold tracking-wide uppercase",
        "shadow-[0_10px_30px_-12px_rgba(201,165,92,0.7)]",
        "transition-all duration-200",
        "hover:from-gold-300 hover:to-gold-500 hover:shadow-[0_14px_36px_-12px_rgba(201,165,92,0.85)]",
        "active:translate-y-px",
        "disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none disabled:hover:from-gold-400 disabled:hover:to-gold-600",
        className,
      )}
    >
      {loading ? <Spinner /> : null}
      <span>{loading ? (loadingLabel ?? children) : children}</span>
    </button>
  );
}
