import { cn } from "@/lib/utils";

type AlertVariant = "success" | "error" | "info";

const VARIANT_STYLES: Record<AlertVariant, string> = {
  success: "border-[color:var(--color-success)]/30 bg-[color:var(--color-success-bg)] text-[color:var(--color-success)]",
  error: "border-[color:var(--color-danger)]/30 bg-[color:var(--color-danger-bg)] text-[color:var(--color-danger)]",
  info: "border-gold-600/30 bg-gold-500/5 text-gold-300",
};

const VARIANT_ICONS: Record<AlertVariant, string> = {
  success: "✓",
  error: "!",
  info: "i",
};

/**
 * Form üstünde gösterilen satır içi bildirim.
 *
 * Toast yerine inline mesaj tercih edildi: kullanıcı hatayı formla aynı görsel
 * bağlamda görür, ekran okuyucular için `role` ile doğru şekilde duyurulur ve
 * ek bir bağımlılık gerekmez.
 */
export function Alert({
  variant = "info",
  children,
  className,
}: {
  variant?: AlertVariant;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      // Hatalar anında duyurulur; bilgi/başarı mesajları kullanıcıyı kesmez.
      role={variant === "error" ? "alert" : "status"}
      aria-live={variant === "error" ? "assertive" : "polite"}
      className={cn(
        "flex items-start gap-3 rounded-xl border px-4 py-3 text-sm leading-relaxed",
        VARIANT_STYLES[variant],
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-[11px] font-semibold"
      >
        {VARIANT_ICONS[variant]}
      </span>
      <span>{children}</span>
    </div>
  );
}
