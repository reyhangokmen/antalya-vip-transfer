import Link from "next/link";

import { authScope, type AuthScope } from "@/lib/auth/scopes";

/**
 * İki giriş kapısı arasında geçiş linki.
 *
 * Çalışan giriş sayfasında  → "Müşteri misiniz? Buradan giriş yapın"
 * Müşteri giriş sayfasında  → "Şirket çalışanı mısınız? Buradan giriş yapın"
 *
 * Metinler ve adresler lib/auth/scopes.ts içindeki crossLink alanından gelir;
 * yeni bir adres eklendiğinde iki sayfayı ayrı ayrı güncellemek gerekmez.
 */
export function ScopeSwitchLink({ scope }: { scope: AuthScope }) {
  const { crossLink } = authScope(scope);

  return (
    <p className="text-center text-sm text-cream-500">
      {crossLink.question}{" "}
      <Link
        href={crossLink.href}
        className="font-medium text-gold-500 underline-offset-4 transition-colors hover:text-gold-400 hover:underline"
      >
        {crossLink.action}
      </Link>
    </p>
  );
}
