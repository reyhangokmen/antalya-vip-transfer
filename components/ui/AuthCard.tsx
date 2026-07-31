import Link from "next/link";

/**
 * Dört auth sayfasının da paylaştığı kart kabuğu:
 * marka başlığı, altın ayraç, yumuşak gölge ve ortalanmış içerik.
 */
export function AuthCard({
  eyebrow = "Çalışan Portalı",
  title,
  description,
  children,
  footer,
  /** Marka kilidinin götüreceği adres — kapının kendi giriş sayfası. */
  homeHref = "/login",
}: {
  eyebrow?: string;
  title: string;
  description?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  homeHref?: string;
}) {
  return (
    <div className="w-full max-w-md">
      {/* Marka kilidi */}
      <div className="mb-8 text-center">
        <Link href={homeHref} className="inline-block">
          <p className="eyebrow">Antalya Privat</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-light tracking-[0.2em] text-cream-50">
            VIP TRANSFER
          </p>
        </Link>
      </div>

      <div className="rounded-2xl border border-noir-700/80 bg-noir-900/80 p-8 shadow-[0_24px_70px_-20px_rgba(0,0,0,0.9)] backdrop-blur-sm sm:p-10">
        <header className="text-center">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-normal text-cream-50">
            {title}
          </h1>
          <div className="rule-gold mx-auto mt-5 h-px w-24" />
          {description ? (
            <p className="mt-5 text-sm leading-relaxed text-cream-300">
              {description}
            </p>
          ) : null}
        </header>

        <div className="mt-8">{children}</div>

        {footer ? (
          <div className="mt-8 border-t border-noir-700/70 pt-6">{footer}</div>
        ) : null}
      </div>
    </div>
  );
}
