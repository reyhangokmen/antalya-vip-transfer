"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { ChevronDownIcon, UserIcon } from "@/components/ui/Icons";
import { postJson } from "@/lib/client/post-json";
import type { Role } from "@/lib/auth/roles";
import type { Dictionary } from "@/messages/tr";

/**
 * Header'daki hesap / giriş menüsü.
 *
 * MEVCUT AUTH SİSTEMİNE BAĞLANIR, YENİSİNİ KURMAZ. Oturum bilgisi sunucuda
 * okunur (bkz. app/[locale]/layout.tsx → getSession) ve buraya düz veri
 * olarak geçirilir; bu bileşen yalnızca menüyü açıp kapatır ve doğru adrese
 * yönlendirir.
 *
 * Üç durum vardır:
 *   • oturum yok   → "Rezervasyonumu Görüntüle" (müşteri) / "Personel Girişi"
 *   • CUSTOMER     → "Rezervasyonlarım" + "Çıkış Yap"
 *   • ADMIN / SUPER_ADMIN → "Personel Paneli" + "Çıkış Yap"
 */

export type AccountSession = {
  email: string;
  role: Role;
  /** Rolüne ait panel adresi. */
  homePath: string;
};

export function AccountMenu({
  labels,
  /** Mobil menüde açılır kutu yerine düz liste gösterilir. */
  variant = "dropdown",
  onNavigate,
}: {
  labels: Dictionary["account"];
  variant?: "dropdown" | "inline";
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  /**
   * Oturum SUNUCUDAN DEĞİL, yüklendikten sonra bu uçtan okunur.
   *
   * Sebebi: `getSession()` çerez okur ve bir sunucu bileşeninde çağrılırsa
   * TÜM halka açık sayfalar statik üretimden çıkardı. Menü, sayfa statik
   * kalsın diye oturumu sonradan öğrenir; ilk anda "Giriş Yap" görünür,
   * oturum varsa hemen ardından güncellenir.
   */
  const [session, setSession] = useState<AccountSession | null>(null);

  useEffect(() => {
    // İstek yarıda kalırsa (kullanıcı sayfadan ayrıldı) state güncellenmesin.
    const controller = new AbortController();

    fetch("/api/auth/session", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { session: AccountSession | null } | null) => {
        setSession(data?.session ?? null);
      })
      .catch(() => {
        // Ağ hatası: menü oturumsuz görünür. Giriş linkleri yine çalışır.
      });

    return () => controller.abort();
  }, []);

  // --- Dışarı tıklama ve Esc ile kapat --------------------------------------
  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  async function handleLogout() {
    setLoggingOut(true);
    await postJson("/api/auth/logout", {});
    setSession(null);
    setOpen(false);
    setLoggingOut(false);
    onNavigate?.();
    // Panel sayfaları sunucuda oturum doğruluyor; çıkıştan sonra açık kalan
    // bir panel sekmesinin kendini yenilemesi için.
    router.refresh();
  }

  const isStaff = session?.role === "ADMIN" || session?.role === "SUPER_ADMIN";

  /** Menüdeki bağlantılar — üç duruma göre değişir. */
  const links = session
    ? [
        {
          href: session.homePath,
          label: isStaff ? labels.staffPanel : labels.myBookingsShort,
        },
      ]
    : [
        { href: "/customer/login", label: labels.myBookings },
        { href: "/login", label: labels.staffLogin },
      ];

  /** Butonda görünen metin. */
  const triggerLabel = session
    ? isStaff
      ? labels.staffPanel
      : session.email
    : labels.signIn;

  // --- Mobil menü: açılır kutu yerine düz liste -----------------------------
  if (variant === "inline") {
    return (
      <div className="flex flex-col gap-1">
        <p className="flex items-center gap-2 px-3 py-2 text-xs tracking-wider text-cream-700 uppercase">
          <UserIcon className="size-4" />
          <span className="truncate">{triggerLabel}</span>
        </p>

        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            className="block rounded-sm px-3 py-3 text-base text-cream-300 transition-colors hover:bg-noir-850 hover:text-gold-400"
          >
            {link.label}
          </Link>
        ))}

        {session ? (
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="rounded-sm px-3 py-3 text-left text-base text-cream-300 transition-colors hover:bg-noir-850 hover:text-gold-400 disabled:opacity-60"
          >
            {labels.logout}
          </button>
        ) : null}
      </div>
    );
  }

  // --- Masaüstü: açılır kutu -------------------------------------------------
  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={labels.menuLabel}
        className="flex items-center gap-2 rounded-sm border border-noir-700 px-3 py-2 text-sm text-cream-300 transition-colors hover:border-gold-600/60 hover:text-gold-400"
      >
        <UserIcon className="size-4 shrink-0" />
        <span className="hidden max-w-32 truncate xl:inline">
          {triggerLabel}
        </span>
        <ChevronDownIcon
          className={`size-3.5 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-sm border border-noir-700 bg-noir-900 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.9)]"
        >
          {session ? (
            <p className="truncate border-b border-noir-800 px-4 py-3 text-xs text-cream-700">
              {session.email}
            </p>
          ) : null}

          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onNavigate?.();
              }}
              className="block px-4 py-3 text-sm text-cream-300 transition-colors hover:bg-noir-850 hover:text-gold-400"
            >
              {link.label}
            </Link>
          ))}

          {session ? (
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              disabled={loggingOut}
              className="block w-full border-t border-noir-800 px-4 py-3 text-left text-sm text-cream-300 transition-colors hover:bg-noir-850 hover:text-gold-400 disabled:opacity-60"
            >
              {labels.logout}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
