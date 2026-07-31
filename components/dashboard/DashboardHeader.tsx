import { LogoutButton } from "@/components/auth/LogoutButton";
import { ROLE_LABELS, type Role } from "@/lib/auth/roles";
import { authScope, scopeForRole } from "@/lib/auth/scopes";

/**
 * İçerikli panellerin üst şeridi (oturum bilgisi + çıkış).
 *
 * `DashboardPlaceholder`'dan ayrı tutuldu: o bileşen tüm sayfayı ortalayan
 * bir yer tutucudur ve gerçek içerik gelen sayfalarda kullanılamaz.
 */
export function DashboardHeader({
  email,
  role,
}: {
  email: string;
  role: Role;
}) {
  const loginPath = authScope(scopeForRole(role)).loginPath;

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-noir-800 pb-5">
      <div>
        <p className="eyebrow">Antalya Privat VIP Transfer</p>
        <p className="mt-1 text-sm break-all text-gold-400">{email}</p>
        <p className="text-xs text-cream-500">Yetki: {ROLE_LABELS[role]}</p>
      </div>

      <LogoutButton loginPath={loginPath} />
    </header>
  );
}
