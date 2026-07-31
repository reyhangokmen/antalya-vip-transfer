import { LogoutButton } from "@/components/auth/LogoutButton";
import { ROLE_LABELS, type Role } from "@/lib/auth/roles";
import { authScope, scopeForRole } from "@/lib/auth/scopes";

/**
 * Üç panelin de kullandığı placeholder kabuğu.
 *
 * Bu sürümün kapsamı yalnızca auth ve rol bazlı yönlendirmedir; rezervasyon
 * modülü bir sonraki adımda gelecek. Sayfaların tek işlevi doğru rolün doğru
 * panele düştüğünü doğrulayabilmek.
 */
export function DashboardPlaceholder({
  title,
  subtitle,
  email,
  role,
}: {
  title: string;
  subtitle: string;
  /** Giriş yapan kullanıcının e-postası. */
  email: string;
  /** Rozet olarak gösterilir; çıkış yönlendirmesini de belirler. */
  role: Role;
}) {
  const loginPath = authScope(scopeForRole(role)).loginPath;

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-noir-950 px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-noir-700/80 bg-noir-900/80 p-10 text-center shadow-[0_24px_70px_-20px_rgba(0,0,0,0.9)]">
        <p className="eyebrow">Antalya Privat VIP Transfer</p>

        <h1 className="mt-4 font-[family-name:var(--font-display)] text-4xl font-normal text-cream-50">
          {title}
        </h1>
        <div className="rule-gold mx-auto mt-5 h-px w-24" />

        <p className="mt-6 text-sm leading-relaxed text-cream-300">{subtitle}</p>

        <div className="mt-8 rounded-xl border border-noir-700/70 bg-noir-950/60 px-6 py-5">
          <p className="text-xs tracking-wide text-cream-500 uppercase">
            Oturum
          </p>
          <p className="mt-2 text-base break-all text-gold-400">{email}</p>
          <p className="mt-1 text-xs text-cream-500">
            Yetki: {ROLE_LABELS[role]}
          </p>
        </div>

        <p className="mt-8 text-xs leading-relaxed text-cream-500">
          Bu bölüm yakında aktif olacak.
        </p>

        <div className="mt-8">
          <LogoutButton loginPath={loginPath} />
        </div>
      </div>
    </main>
  );
}
