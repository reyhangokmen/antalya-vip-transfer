import Link from "next/link";

import { LogoutButton } from "@/components/auth/LogoutButton";
import { ROLE_LABELS, type Role } from "@/lib/auth/roles";
import { authScope, scopeForRole } from "@/lib/auth/scopes";

/**
 * Yönetim panelinin ortak kabuğu: üst şerit, sekmeler ve oturum bilgisi.
 *
 * `basePath` panelin kökünü belirler ("/admin" veya "/super-admin"), böylece
 * aynı bileşenler iki panelde de doğru adreslere link verir.
 */
export function AdminShell({
  basePath,
  email,
  role,
  active,
  title,
  children,
}: {
  basePath: string;
  email: string;
  role: Role;
  /** Vurgulanacak sekme. */
  active: "bookings" | "staff";
  title: string;
  children: React.ReactNode;
}) {
  const loginPath = authScope(scopeForRole(role)).loginPath;

  // Personel yönetimi yalnızca süper yöneticinin panelinde vardır.
  const tabs = [
    { key: "bookings" as const, href: `${basePath}/bookings`, label: "Rezervasyonlar" },
    ...(role === "SUPER_ADMIN"
      ? [
          {
            key: "staff" as const,
            href: "/super-admin/staff",
            label: "Personel Yönetimi",
          },
        ]
      : []),
  ];

  return (
    <div className="min-h-dvh bg-noir-950">
      <header className="border-b border-noir-800 bg-noir-900">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <p className="eyebrow">Antalya Privat VIP Transfer</p>
            <p className="mt-1 font-display text-xl text-cream-50">
              {ROLE_LABELS[role]} Paneli
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span className="text-xs break-all text-cream-500">{email}</span>
            <LogoutButton loginPath={loginPath} />
          </div>
        </div>

        <nav aria-label="Panel bölümleri" className="border-t border-noir-800">
          <ul className="mx-auto flex max-w-7xl gap-1 px-4 sm:px-6 lg:px-8">
            {tabs.map((tab) => (
              <li key={tab.key}>
                <Link
                  href={tab.href}
                  aria-current={active === tab.key ? "page" : undefined}
                  className={`inline-block border-b-2 px-4 py-3 text-sm transition-colors ${
                    active === tab.key
                      ? "border-gold-500 text-gold-400"
                      : "border-transparent text-cream-300 hover:text-cream-50"
                  }`}
                >
                  {tab.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="font-display text-2xl text-cream-50 sm:text-3xl">
          {title}
        </h1>
        <div className="mt-2 h-px w-16 rule-gold" />

        <div className="mt-8">{children}</div>
      </main>
    </div>
  );
}
