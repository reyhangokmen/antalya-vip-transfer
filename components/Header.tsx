"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { SITE_NAME } from "@/data/site";
import {
  bookingWizardHref,
  scrollToBookingWizard,
} from "@/lib/scrollToBookingWizard";
import {
  LOCALES,
  LOCALE_META,
  NAV_ROUTE_KEYS,
  pathFor,
  routeKeyFromPathname,
  switchLocalePath,
  type Locale,
} from "@/lib/i18n/config";
import { t } from "@/lib/i18n/format";
import { CloseIcon, MenuIcon } from "@/components/ui/Icons";
import { AccountMenu } from "@/components/AccountMenu";
import type { Dictionary } from "@/messages/tr";

/** Ziyaretçinin seçtiği dilin hatırlandığı çerez (proxy tarafından okunur). */
const LOCALE_COOKIE = "NEXT_LOCALE";

/**
 * Dil tercihini bir yıllığına çerezde saklar.
 *
 * Bileşen gövdesinin DIŞINDA tanımlıdır: React Compiler, render kapsamındaki
 * fonksiyonların dışarıdaki değerleri (burada `document`) değiştirmesine izin
 * vermez. Bu bir yan etki ve yeri modül kapsamı.
 *
 * Çerez kişisel veri içermez, yalnızca "de" | "tr" | "en" değerini tutar.
 */
function rememberLocaleChoice(target: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${target}; path=/; max-age=31536000; samesite=lax`;
}

type HeaderProps = {
  locale: Locale;
  nav: Dictionary["nav"];
  a11y: Dictionary["a11y"];
  account: Dictionary["account"];
};

/**
 * Halka açık sayfaların üst menüsü.
 *
 * Client bileşenidir çünkü üç şeyi tarayıcıda yapar:
 *   • scroll konumuna göre arka planı şeffaftan koyuya geçirir,
 *   • mobilde menüyü açıp kapatır,
 *   • aktif linki `usePathname` ile işaretler.
 */
export function Header({ locale, nav, a11y, account }: HeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // --- Scroll'da arka plan geçişi -------------------------------------------
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);

    onScroll(); // Sayfa ortadan (örn. #bağlantıyla) açıldıysa doğru durumla başla.
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Mobil menü açıkken arka planın kaymasını engelle.
  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  const homePath = pathFor("home", locale);

  /**
   * "Rezervasyon" butonunun hedefi.
   *
   * Rezervasyon akışı ayrı bir sayfa DEĞİL, ana sayfadaki sihirbazdır. Bu
   * yüzden buton ana sayfanın çapasına bakar:
   *   • başka bir sayfadaysak → Next.js ana sayfaya gider ve çapaya kaydırır,
   *   • ana sayfadaysak       → aşağıdaki handler doğrudan kaydırır.
   */
  const bookingHref = bookingWizardHref(homePath);

  /**
   * Ana sayfadayken kaydırmayı kendimiz yapıyoruz.
   *
   * Sebebi: adres zaten çapayla bitiyorsa tarayıcı ikinci tıklamada hiçbir
   * şey yapmaz (adres değişmediği için). Kaydırma mantığı Hero'daki butonla
   * ORTAKTIR (lib/scrollToBookingWizard.ts) ve sihirbazın DURUMUNU
   * DEĞİŞTİRMEZ — kullanıcı 2. adımdaysa girdiği veri korunur.
   */
  function handleBookingClick(event: React.MouseEvent<HTMLAnchorElement>) {
    closeMenu();

    if (pathname !== homePath) return; // Link kendi işini yapsın.

    event.preventDefault();
    scrollToBookingWizard();
  }

  /**
   * Aktif menü öğesi ADRES karşılaştırarak değil, ROTA KİMLİĞİ üzerinden
   * bulunur: sayfa klasör adı altında render edilip (/de/about) ziyaretçiye
   * rewrite ile (/de/ueber-uns) sunulduğu için ham adres sunucu ve tarayıcıda
   * farklıdır. Rota kimliği ikisinde de aynıdır.
   */
  const currentKey = routeKeyFromPathname(pathname);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,border-color,box-shadow] duration-500 ${
        scrolled || menuOpen
          ? "border-b border-noir-700/70 bg-noir-950/90 backdrop-blur-md shadow-[0_1px_40px_rgba(0,0,0,0.6)]"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* --- Logo ---------------------------------------------------------- */}
        <Link
          href={homePath}
          className="group flex shrink-0 items-center gap-3"
          aria-label={t(a11y.logo, { site: SITE_NAME })}
        >
          {/* TODO: Gerçek logo hazırlandığında bu monogramın yerine
              next/image ile SVG/PNG logo konulacak. */}
          <span
            aria-hidden="true"
            className="flex size-10 items-center justify-center rounded-sm border border-gold-600/60 font-display text-lg text-gold-400 transition-colors group-hover:border-gold-500"
          >
            KE
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-xl tracking-wide text-cream-50">
              {SITE_NAME}
            </span>
            <span className="mt-1 text-[0.6rem] tracking-[0.2em] text-cream-500 uppercase">
              Antalya VIP Transfer
            </span>
          </span>
        </Link>

        {/* --- Masaüstü menü ------------------------------------------------- */}
        <nav aria-label={a11y.mainMenu} className="hidden lg:block">
          <ul className="flex items-center gap-7">
            {NAV_ROUTE_KEYS.map((key) => {
              const href = pathFor(key, locale);
              const active = currentKey === key;

              return (
                <li key={key}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`relative text-sm transition-colors after:absolute after:-bottom-1.5 after:left-0 after:h-px after:bg-gold-500 after:transition-all ${
                      active
                        ? "text-gold-400 after:w-full"
                        : "text-cream-300 after:w-0 hover:text-cream-50 hover:after:w-full"
                    }`}
                  >
                    {nav[key]}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* --- Dil seçici + rezervasyon -------------------------------------- */}
        <div className="flex items-center gap-3">
          <LocaleSwitcher
            locale={locale}
            a11y={a11y}
            className="hidden lg:flex"
          />

          {/* Hesap erişimi — mevcut auth sistemine bağlanır. */}
          <div className="hidden md:block">
            <AccountMenu labels={account} />
          </div>

          <Link
            href={bookingHref}
            onClick={handleBookingClick}
            className="hidden rounded-sm bg-gold-500 px-5 py-2.5 text-sm font-medium text-noir-950 transition-colors hover:bg-gold-400 sm:inline-block"
          >
            {nav.booking}
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobil-menu"
            aria-label={menuOpen ? a11y.closeMenu : a11y.openMenu}
            className="flex size-10 items-center justify-center rounded-sm border border-noir-600 text-cream-100 transition-colors hover:border-gold-600 hover:text-gold-400 lg:hidden"
          >
            {menuOpen ? (
              <CloseIcon className="size-5" />
            ) : (
              <MenuIcon className="size-5" />
            )}
          </button>
        </div>
      </div>

      {/* --- Mobil menü ------------------------------------------------------ */}
      <div
        id="mobil-menu"
        hidden={!menuOpen}
        className="border-t border-noir-800 bg-noir-950/95 backdrop-blur-md lg:hidden"
      >
        {/* Menü, bir linke tıklandığında kapanır. Bu iş `pathname` değişimini
            izleyen bir effect ile de yapılabilirdi; olay temelli kapatma hem
            daha doğrudan hem de gereksiz bir render turu doğurmuyor. */}
        <nav aria-label={a11y.mobileMenu} className="px-4 py-6 sm:px-6">
          <ul className="flex flex-col gap-1">
            {NAV_ROUTE_KEYS.map((key) => {
              const href = pathFor(key, locale);
              const active = currentKey === key;

              return (
                <li key={key}>
                  <Link
                    href={href}
                    onClick={closeMenu}
                    aria-current={active ? "page" : undefined}
                    className={`block rounded-sm px-3 py-3 text-base transition-colors ${
                      active
                        ? "bg-noir-850 text-gold-400"
                        : "text-cream-300 hover:bg-noir-850 hover:text-cream-50"
                    }`}
                  >
                    {nav[key]}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Hesap seçenekleri, navigasyon linklerinden ince bir çizgiyle
              ayrılmış kendi bölümünde. */}
          <div className="mt-4 border-t border-noir-800 pt-4">
            <AccountMenu
              labels={account}
              variant="inline"
              onNavigate={closeMenu}
            />
          </div>

          <div className="mt-4 flex items-center justify-between gap-4 border-t border-noir-800 pt-6">
            <LocaleSwitcher locale={locale} a11y={a11y} />
            <Link
              href={bookingHref}
              onClick={handleBookingClick}
              className="rounded-sm bg-gold-500 px-5 py-2.5 text-sm font-medium text-noir-950 transition-colors hover:bg-gold-400"
            >
              {nav.booking}
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}

/**
 * Dil seçici.
 *
 * Aynı sayfanın hedef dildeki adresine gider: /de/ueber-uns → /tr/hakkimizda.
 * Adres çözülemezse hedef dilin ana sayfasına düşer — dil değiştirmek hiçbir
 * zaman 404 üretmemelidir (bkz. lib/i18n/config.ts → switchLocalePath).
 *
 * Seçim bir çerezde saklanır; böylece ziyaretçi bir daha köke (/) geldiğinde
 * proxy tarayıcı diline değil, kendi TERCİHİNE göre yönlendirir.
 */
function LocaleSwitcher({
  locale,
  a11y,
  className = "",
}: {
  locale: Locale;
  a11y: Dictionary["a11y"];
  className?: string;
}) {
  const pathname = usePathname();

  return (
    <div
      className={`items-center gap-1 rounded-sm border border-noir-700 p-1 ${className || "flex"}`}
      role="group"
      aria-label={a11y.languageGroup}
    >
      {LOCALES.map((code) => {
        const meta = LOCALE_META[code];
        const current = code === locale;

        return (
          <Link
            key={code}
            href={switchLocalePath(pathname, code)}
            hrefLang={meta.hrefLang}
            onClick={() => rememberLocaleChoice(code)}
            aria-current={current ? "true" : undefined}
            title={t(a11y.switchTo, { language: meta.name })}
            className={`rounded-[2px] px-2 py-1 text-xs tracking-widest transition-colors ${
              current
                ? "bg-gold-500/15 text-gold-400"
                : "text-cream-500 hover:bg-noir-800 hover:text-cream-100"
            }`}
          >
            {meta.label}
          </Link>
        );
      })}
    </div>
  );
}
