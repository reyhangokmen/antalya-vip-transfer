"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Spinner } from "@/components/ui/Spinner";
import { postJson } from "@/lib/client/post-json";

/**
 * Oturumu sonlandırıp giriş sayfasına döner.
 *
 * @param loginPath Çıkıştan sonra gidilecek giriş sayfası. Müşteriyi çalışan
 *                  giriş formuna düşürmemek için panel sayfası kendi kapısının
 *                  adresini geçer (bkz. lib/auth/scopes.ts).
 */
export function LogoutButton({ loginPath = "/login" }: { loginPath?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    await postJson("/api/auth/logout", {});
    router.replace(loginPath);
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="inline-flex items-center justify-center gap-2 rounded-xl border border-noir-600 px-6 py-3 text-sm font-medium tracking-wide text-cream-300 uppercase transition-colors hover:border-gold-600/60 hover:text-gold-400 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? <Spinner /> : null}
      Çıkış Yap
    </button>
  );
}
