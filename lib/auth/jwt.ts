import { SignJWT, jwtVerify } from "jose";

import { isRole, type Role } from "@/lib/auth/roles";
import { requireEnv } from "@/lib/env";

/**
 * ============================================================================
 * OTURUM YÖNETİMİ TERCİHİ: NextAuth.js yerine kendi JWT tabanlı session'ımız
 * ============================================================================
 *
 * Neden NextAuth.js (Auth.js) kullanmadık?
 *
 *  1. Bu projede tek bir kimlik doğrulama yöntemi var: e-posta + şifre
 *     (Credentials Provider). NextAuth'un asıl değeri OAuth sağlayıcılarını
 *     (Google, GitHub, Apple...) tek çatı altında toplamasıdır; burada
 *     kullanılmayacak bir soyutlama katmanı için bağımlılık eklemiş oluruz.
 *
 *  2. NextAuth Credentials Provider zaten kendi kullanıcı doğrulama mantığınızı
 *     yazmanızı ister (authorize()). Yani bcrypt karşılaştırmasını, kullanıcı
 *     sorgusunu ve hata mesajlarını yine biz yazıyoruz — kazanç sadece çerez
 *     yönetimi oluyor. Bu dosya + session.ts tam olarak onu yapıyor, ~150 satır.
 *
 *  3. App Router ile uyumlu sürüm (next-auth v5) uzun süredir beta; API'si
 *     sürümler arasında değişiyor. Şifre sıfırlama gibi kritik bir akışı beta
 *     bir bağımlılığa bağlamak istemedik.
 *
 *  4. `jose` Web Crypto API üzerine kuruludur; hem Node.js runtime'ında hem de
 *     proxy (Next.js 16 öncesindeki adıyla middleware) katmanında çalışır.
 *
 * Ne zaman NextAuth'a geçilmeli? Google Workspace SSO, Microsoft Entra ID veya
 * benzeri bir kurumsal oturum açma yöntemi eklenirse — o noktada NextAuth'un
 * sağlayıcı ekosistemi bu dosyayı bakımda tutmaktan daha avantajlı olur.
 * ============================================================================
 *
 * NOT: Bu dosya bilerek `next/headers` import ETMEZ. Böylece hem route
 * handler'lardan hem de çerez API'sinin bulunmadığı proxy.ts içinden
 * güvenle kullanılabilir.
 */

/** Oturum çerezinin adı. */
export const SESSION_COOKIE_NAME = "apvt_session";

/** Oturum süresi: 7 gün (saniye cinsinden). */
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

/** JWT'de taşınan veri. Hassas bilgi (şifre hash'i vb.) ASLA konulmaz. */
export type SessionPayload = {
  /** User.id */
  sub: string;
  email: string;
  /**
   * Kullanıcının rolü.
   *
   * NEDEN TOKEN'IN İÇİNDE? proxy.ts her istekte rol kontrolü yapar; rolü
   * token'dan okumak, her sayfa geçişinde bir veritabanı sorgusu yapmaktan
   * çok daha ucuzdur. Bedeli: rol değiştiğinde (örn. ADMIN → SUPER_ADMIN)
   * kullanıcının token'ı hâlâ eski rolü taşır.
   *
   * TODO(rol yükseltme): "Rolü Yükselt" özelliği eklendiğinde, yükseltilen
   * kullanıcının oturumu sonlandırılmalı (veya tokenVersion alanı eklenip
   * eski token'lar geçersiz kılınmalı) ki yeni rol hemen etkili olsun.
   */
  role: Role;
};

/**
 * İmzalama anahtarı. NEXTAUTH_SECRET eksikse burada hata fırlatılır —
 * sessizce zayıf bir token üretmektense uygulamanın durması daha güvenlidir.
 */
function getSecretKey(): Uint8Array {
  return new TextEncoder().encode(requireEnv("NEXTAUTH_SECRET"));
}

/** Verilen kullanıcı için imzalı bir oturum JWT'si üretir. */
export async function createSessionToken(
  payload: SessionPayload,
): Promise<string> {
  return new SignJWT({ email: payload.email, role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getSecretKey());
}

/**
 * Bir oturum token'ını doğrular. İmza geçersizse veya süresi dolmuşsa
 * `null` döner (hata fırlatmaz), böylece çağıran taraf sadece null kontrolü yapar.
 *
 * NOT: Rol alanı taşımayan ESKİ token'lar (3 rollü yapıdan önce üretilenler)
 * burada geçersiz sayılır ve kullanıcı yeniden giriş yapmak zorunda kalır.
 * Bu bilinçli bir tercihtir: rolü bilinmeyen bir oturuma varsayılan bir rol
 * atamak, yetki kontrolünü tahmine dayandırmak olurdu.
 */
export async function verifySessionToken(
  token: string | undefined,
): Promise<SessionPayload | null> {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      algorithms: ["HS256"],
    });

    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      !isRole(payload.role)
    ) {
      return null;
    }

    return { sub: payload.sub, email: payload.email, role: payload.role };
  } catch {
    // Geçersiz imza, bozuk token veya süresi dolmuş oturum.
    return null;
  }
}
