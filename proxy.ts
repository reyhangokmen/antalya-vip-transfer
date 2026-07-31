import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/jwt";
import { ROLE_HOME_PATH, findProtectedArea } from "@/lib/auth/roles";
import { AUTH_SCOPES } from "@/lib/auth/scopes";
import {
  LOCALES,
  findRouteKeyInAnyLocale,
  pathFor,
  type Locale,
} from "@/lib/i18n/config";
import { LOCALE_COOKIE, detectLocale } from "@/lib/i18n/detect";

/**
 * Proxy — Next.js 16'da `middleware.ts` bu isme taşındı (middleware konvansiyonu
 * bu sürümde deprecated'dır) ve varsayılan olarak Node.js runtime'ında çalışır.
 *
 * İKİ AYRI İŞİ VAR ve ikisi birbirine karışmaz:
 *
 *  1. DİL YÖNLENDİRMESİ (halka açık site)
 *     Dil öneki olmayan bir adrese gelen ziyaretçi ( / veya /kontakt gibi )
 *     kendi diline yönlendirilir: /de, /tr, /en.
 *
 *  2. ROL BAZLI ROTA KORUMASI (portal)
 *     Bu kontrol İYİMSERDİR (optimistic): amacı kullanıcıyı gereksiz bir sayfa
 *     yüklemesinden kurtarmaktır. GÜVENLİK KARARI BURADA VERİLMEZ; her korumalı
 *     sayfa oturumu ve rolü kendi içinde tekrar doğrular
 *     (bkz. lib/auth/session.ts → requireRole).
 *
 * Rol → adres eşlemesinin tek kaynağı lib/auth/roles.ts, dil → adres
 * eşlemesinin tek kaynağı lib/i18n/config.ts dosyasıdır.
 */

/**
 * Oturum açıkken girilmesi anlamsız olan auth sayfaları.
 * Her iki kapının (staff / customer) login, register ve forgot-password
 * sayfaları scope yapılandırmasından türetilir.
 *
 * NOT: reset-password sayfaları bilerek listede yok — kullanıcı oturumu açıkken
 * de mailindeki linkle şifresini değiştirebilmelidir.
 */
const AUTH_ROUTES: readonly string[] = Object.values(AUTH_SCOPES).flatMap(
  (config) => [config.loginPath, config.registerPath, config.forgotPasswordPath],
);

/**
 * Portala ait adres önekleri — DİL YÖNLENDİRMESİNDEN MUAF.
 * Portal çok dilli değildir; /login adresine /de eklenmesi onu bozar.
 */
const PORTAL_PREFIXES: readonly string[] = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/admin",
  "/super-admin",
  /*
   * Şoför paneli ve onay bekleme sayfası da PORTALDIR.
   *
   * Bu listede olmayan her adres "halka açık, dil öneki almalı" sayılır ve
   * /tr/... adresine yönlendirilir — panel sayfaları için tamamen yanlış
   * davranış. Yeni bir portal bölümü eklenirken buraya da yazılmalıdır.
   */
  "/driver",
  "/onay-bekliyor",
  "/customer",
  "/dashboard",
  "/403",
];

function isPortalPath(pathname: string): boolean {
  return PORTAL_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/** Adres zaten /de, /tr veya /en ile mi başlıyor? */
function hasLocalePrefix(pathname: string): boolean {
  return LOCALES.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
}

/**
 * Dil öneki olmayan bir adresi, seçilen dildeki karşılığına çevirir.
 *
 * Sadece başa "/de" eklemek yetmez: ziyaretçi Almanca bir linke ("/kontakt")
 * tıklayıp tarayıcısı Türkçe ise "/tr/kontakt" diye var olmayan bir adrese
 * düşerdi. Parçayı ÜÇ DİLDE birden arayıp hangi sayfa olduğunu buluyor ve
 * hedef dildeki doğru adresine gönderiyoruz: /tr/iletisim.
 *
 * Tanınmayan bir adres olduğu gibi taşınır ve 404'e düşer — olması gereken de
 * budur, uydurma bir sayfaya yönlendirmek daha kötü olurdu.
 */
function localeLessPathTo(pathname: string, locale: Locale): string {
  const [, segment = "", ...deeper] = pathname.split("/");
  const key = findRouteKeyInAnyLocale(segment);

  if (!key) return `/${locale}${pathname}`;

  const base = pathFor(key, locale);
  return deeper.length > 0 ? `${base}/${deeper.join("/")}` : base;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // === 1. DİL YÖNLENDİRMESİ ================================================
  // Yalnızca halka açık, dil öneki olmayan adresler için.
  if (!isPortalPath(pathname) && !hasLocalePrefix(pathname)) {
    const locale = detectLocale({
      cookieValue: request.cookies.get(LOCALE_COOKIE)?.value,
      acceptLanguage: request.headers.get("accept-language"),
    });

    const target = request.nextUrl.clone();
    target.pathname = localeLessPathTo(pathname, locale);

    // 307: geçici. Ziyaretçinin dili değişebilir, bu eşleme kalıcı değildir.
    return NextResponse.redirect(target, 307);
  }

  // === 2. ROTA KORUMASI ====================================================
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  // --- Oturumlu kullanıcı auth sayfasına gitmeye çalışıyor -----------------
  // Rolüne ait panele gönderilir.
  if (session && AUTH_ROUTES.includes(pathname)) {
    return NextResponse.redirect(
      new URL(ROLE_HOME_PATH[session.role], request.url),
    );
  }

  const area = findProtectedArea(pathname);

  // Korumalı bir alan değilse dokunma.
  if (!area) return NextResponse.next();

  // --- Oturumsuz ziyaretçi korumalı bir sayfaya gitmeye çalışıyor ----------
  // Alanın kendi giriş sayfasına yönlendirilir: müşteri alanında çalışan
  // giriş formunu göstermek anlamsız olurdu.
  if (!session) {
    return NextResponse.redirect(new URL(area.loginPath, request.url));
  }

  // --- Oturumlu ama YETKİSİZ ------------------------------------------------
  // Örn. bir ADMIN /super-admin/... adresine girmeye çalışıyor.
  if (!area.allow.includes(session.role)) {
    return NextResponse.redirect(new URL("/403", request.url));
  }

  return NextResponse.next();
}

export const config = {
  /**
   * Statik dosyalar ve API route'ları proxy'den muaf tutulur:
   *  • API route'ları kendi yetkilendirmesini yapar ve yönlendirme değil
   *    JSON hata dönmelidir.
   *  • Statik varlıklarda JWT doğrulaması boşuna maliyet olurdu.
   *
   * `sitemap.xml` ve `robots.txt` de nokta içerdikleri için bu desenin dışında
   * kalır — dil öneki almazlar, olması gereken de budur.
   */
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.).*)"],
};
