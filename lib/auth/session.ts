import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  createSessionToken,
  verifySessionToken,
  type SessionPayload,
} from "@/lib/auth/jwt";
import { ROLE_HOME_PATH, type Role } from "@/lib/auth/roles";

/**
 * Çerez tabanlı oturum yardımcıları.
 *
 * Token üretme/doğrulama mantığı lib/auth/jwt.ts içindedir (oradaki uzun
 * yorum, NextAuth yerine neden kendi çözümümüzü yazdığımızı açıklar).
 * Bu dosya yalnızca o token'ı httpOnly bir çereze bağlar ve `next/headers`
 * gerektirdiği için sadece sunucu bileşenlerinden / route handler'lardan
 * çağrılabilir.
 */

export { SESSION_COOKIE_NAME, type SessionPayload };

/** Oturum çerezini httpOnly olarak yazar. */
export async function createSession(payload: SessionPayload): Promise<void> {
  const token = await createSessionToken(payload);
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    // JavaScript'ten okunamaz → XSS ile token çalınamaz.
    httpOnly: true,
    // Production'da yalnızca HTTPS üzerinden gönderilir.
    secure: process.env.NODE_ENV === "production",
    // CSRF'e karşı temel koruma.
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

/** Aktif oturumu döndürür; oturum yoksa null. */
export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  return verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
}

/** Oturumu sonlandırır (çıkış yap). */
export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

/**
 * KORUMALI SAYFALARIN GİRİŞ KAPISI.
 *
 * proxy.ts zaten rol kontrolü yapar; ORASI İYİMSER BİR KATMANDIR (yalnızca
 * gereksiz sayfa yüklemesini önler). Güvenlik kararı burada, sayfanın kendi
 * içinde verilir — bir matcher değişikliği veya refactor proxy korumasını
 * sessizce devre dışı bırakırsa sayfa yine de korunmuş kalır.
 *
 * @param allowedRoles Sayfaya girebilecek roller.
 * @param loginPath    Oturumu olmayan ziyaretçinin gideceği giriş sayfası.
 */
export async function requireRole(
  allowedRoles: readonly Role[],
  loginPath = "/login",
): Promise<SessionPayload> {
  const session = await getSession();

  if (!session) redirect(loginPath);
  if (!allowedRoles.includes(session.role)) redirect("/403");

  return session;
}

/** Kullanıcının rolüne ait panel adresi. */
export function homePathFor(role: Role): string {
  return ROLE_HOME_PATH[role];
}
