import "server-only";

import { getSession, type SessionPayload } from "@/lib/auth/session";
import type { Role } from "@/lib/auth/roles";

/**
 * SERVER ACTION'LAR İÇİN ROL KAPISI.
 *
 * NEDEN AYRI BİR DOSYA: lib/auth/session.ts içindeki `requireRole` SAYFALAR
 * içindir ve yetkisiz ziyaretçiyi `redirect()` ile giriş sayfasına yollar.
 * Bir server action'da yönlendirme YANLIŞ davranıştır — action bir HTTP
 * ucudur, kullanıcı zaten bir sayfadadır ve ona hata mesajı göstermek
 * isteriz. Bu yüzden buradaki sürüm yönlendirmez, HATA FIRLATIR.
 *
 * TEHDİT MODELİ: proxy.ts yalnızca SAYFA gezinmelerini süzer. Server
 * action'lar ise POST istekleriyle DOĞRUDAN çağrılabilir — saldırgan panel
 * sayfasını hiç açmadan action'ın uç noktasına istek atabilir. Bu yüzden rol
 * kontrolü action'ın kendi içinde, ilk satırda tekrarlanır. Aynı mantık
 * sayfalarda da (requireRole) vardır; ikisi birbirinin yedeğidir.
 */

/** Yetkisiz erişimde fırlatılan hata. Mesajı kullanıcıya gösterilebilir. */
export class UnauthorizedError extends Error {
  constructor(message = UNAUTHORIZED_MESSAGE) {
    super(message);
    this.name = "UnauthorizedError";
  }
}

/**
 * Yetkisizlik durumunda kullanıcıya gösterilen TEK mesaj.
 *
 * "Oturumunuz yok" ile "rolünüz yetersiz" bilerek AYRILMAZ: ikisini ayırmak,
 * saldırgana hangi uçların hangi rolü istediğini haritalama imkânı verir.
 */
export const UNAUTHORIZED_MESSAGE = "Bu işlem için yetkiniz yok.";

/**
 * Oturumu doğrular ve rolün izinli olduğundan emin olur.
 *
 * @throws {UnauthorizedError} Oturum yoksa veya rol listede değilse.
 */
export async function requireRole(
  allowedRoles: readonly Role[],
): Promise<SessionPayload> {
  const session = await getSession();

  if (!session || !allowedRoles.includes(session.role)) {
    throw new UnauthorizedError();
  }

  return session;
}

/**
 * `requireRole`'ü action'ların döndürdüğü tipli sonuca çevirir.
 *
 * Server action'larda ham hata fırlatmak, tarayıcıda genel bir React hata
 * ekranı üretir ve panelin kendi hata şeridini atlar. Bu sarmalayıcı hatayı
 * yakalayıp `{ ok: false, message }` biçimine dönüştürür — kullanıcı
 * "Bu işlem için yetkiniz yok." mesajını olması gereken yerde görür.
 *
 * BEKLENMEYEN hatalar yutulmaz, olduğu gibi yeniden fırlatılır: yalnızca
 * yetki hatası sonuca çevrilir.
 */
export async function authorize(
  allowedRoles: readonly Role[],
): Promise<
  { ok: true; session: SessionPayload } | { ok: false; message: string }
> {
  try {
    return { ok: true, session: await requireRole(allowedRoles) };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { ok: false, message: error.message };
    }
    throw error;
  }
}

/** Yönetici panelindeki eylemlerin tamamı bu iki rolden birini ister. */
export const STAFF_ROLES: readonly Role[] = ["ADMIN", "SUPER_ADMIN"];
