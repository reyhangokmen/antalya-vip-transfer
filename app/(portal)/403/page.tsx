import type { Metadata } from "next";
import Link from "next/link";

import { AuthShell } from "@/components/ui/AuthShell";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { getSession, homePathFor } from "@/lib/auth/session";
import { authScope } from "@/lib/auth/scopes";

export const metadata: Metadata = {
  title: "Yetkisiz Erişim",
};

/**
 * 403 — oturumu olan ama yetkisi yetmeyen kullanıcı.
 *
 * Örn. bir ADMIN /super-admin/... adresine girmeye çalıştığında proxy.ts
 * buraya yönlendirir.
 *
 * NOT: Bu sayfa neyin var olduğu hakkında bilgi vermez ("böyle bir panel var
 * ama giremezsiniz" demez); yalnızca yetkinin yetmediğini söyler ve kullanıcıyı
 * kendi paneline geri gönderir.
 */
export default async function ForbiddenPage() {
  const session = await getSession();

  const backHref = session
    ? homePathFor(session.role)
    : authScope("staff").loginPath;

  const backLabel = session ? "Kendi panelime dön" : "Giriş sayfasına dön";

  return (
    <AuthShell>
      <div className="w-full max-w-md rounded-2xl border border-noir-700/80 bg-noir-900/80 p-10 text-center shadow-[0_24px_70px_-20px_rgba(0,0,0,0.9)]">
        <p className="eyebrow">403 · Yetkisiz Erişim</p>

        <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-normal text-cream-50">
          Bu Sayfaya Erişiminiz Yok
        </h1>
        <div className="rule-gold mx-auto mt-5 h-px w-24" />

        <p className="mt-6 text-sm leading-relaxed text-cream-300">
          Bu bölüm için gereken yetkiye sahip değilsiniz.
          {session ? (
            <>
              {" "}
              Mevcut yetkiniz:{" "}
              <span className="text-gold-400">{ROLE_LABELS[session.role]}</span>.
            </>
          ) : null}
        </p>

        <Link
          href={backHref}
          className="mt-8 flex w-full items-center justify-center rounded-xl border border-gold-600/50 px-6 py-3.5 text-sm font-semibold tracking-wide text-gold-400 uppercase transition-colors hover:border-gold-500 hover:bg-gold-500/10"
        >
          {backLabel}
        </Link>
      </div>
    </AuthShell>
  );
}
