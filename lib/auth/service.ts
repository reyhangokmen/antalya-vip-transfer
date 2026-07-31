import { Prisma, type $Enums } from "@prisma/client";

import { getDummyPasswordHash, hashPassword, verifyPassword } from "@/lib/auth/password";
import { generateResetToken, hashResetToken } from "@/lib/auth/reset-token";
import type { RequestableRole, Role } from "@/lib/auth/roles";
import { authScope, type AuthScope } from "@/lib/auth/scopes";
import type { SessionPayload } from "@/lib/auth/jwt";
import { prisma } from "@/lib/prisma";
import { sendPasswordResetEmail } from "@/lib/resend";

/**
 * PAYLAŞILAN AUTH SERVİSİ.
 *
 * Çalışan (staff) ve müşteri (customer) akışları BU DOSYADAKİ AYNI
 * fonksiyonları çağırır; tek fark parametre olarak geçen `scope` değeridir
 * (bkz. lib/auth/scopes.ts). Böylece şifre hashleme, token üretimi, tek
 * kullanımlık token garantisi ve kullanıcı numaralandırma korumaları iki
 * tarafta da birebir aynı kodla çalışır — kopyalanmaz.
 *
 * Bu katman HTTP bilmez: NextResponse üretmez, status kodu seçmez. Sonuçları
 * ayrık (discriminated) tiplerle döner; HTTP'ye çeviren yer
 * lib/auth/route-handlers.ts dosyasıdır.
 */

/**
 * DERLEME ZAMANI GÜVENCESİ.
 *
 * lib/auth/roles.ts içindeki `Role` birleşimi Prisma'dan bağımsız yazılmıştır
 * (client bundle'a Prisma sızmasın diye). Aşağıdaki tip, o birleşim ile
 * şemadaki enum birbirinden ayrılırsa `npm run typecheck` sırasında hata verir.
 */
type Equals<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
type Assert<T extends true> = T;

/** İki tanım ayrışırsa BU SATIR derlenmez. Başka bir yerde kullanılması gerekmez. */
export type RolesMatchPrismaSchema = Assert<Equals<Role, $Enums.Role>>;

// ---------------------------------------------------------------------------
// Kayıt
// ---------------------------------------------------------------------------

export type RegisterResult =
  | { status: "created" }
  | { status: "email-taken" };

/**
 * Yeni kullanıcı oluşturur.
 *
 * ROL ATAMASI: rol YALNIZCA scope yapılandırmasından okunur, istekten değil.
 * Yani gövdeye `{"role":"SUPER_ADMIN"}` eklemek hiçbir işe yaramaz —
 * /register her zaman ADMIN, /customer/register her zaman CUSTOMER üretir.
 */
export async function registerUser(params: {
  email: string;
  password: string;
  scope: AuthScope;
  /** Çalışan kaydında seçilen pozisyon talebi. Müşteri kaydında yoktur. */
  requestedRole?: RequestableRole;
}): Promise<RegisterResult> {
  const { email, password, scope, requestedRole } = params;

  /*
   * ÇALIŞAN KAYDI YETKİ VERMEZ, TALEP OLUŞTURUR.
   *
   * Yeni çalışan hesabı EN DÜŞÜK rolle (CUSTOMER) ve `isApproved: false` ile
   * açılır. Kullanıcının seçtiği pozisyon yalnızca `requestedRole`'e yazılır.
   * Gerçek rolü SUPER_ADMIN onay ekranından atar.
   *
   * Bu iki katman birlikte çalışır: onay verilmeden giriş yapılamaz, giriş
   * yapılabilse bile rol CUSTOMER olduğu için panellere girilemez.
   *
   * MÜŞTERİ AKIŞI DEĞİŞMEZ: CUSTOMER kaydı anında onaylı gelir, aksi hâlde
   * rezervasyon yapan müşteri hesabına hiç giremezdi.
   */
  const isStaff = scope === "staff";
  const role = isStaff ? "CUSTOMER" : authScope(scope).defaultRole;
  const isApproved = !isStaff;

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existing) return { status: "email-taken" };

  const passwordHash = await hashPassword(password);

  try {
    await prisma.user.create({
      data: {
        email,
        passwordHash,
        role,
        isApproved,
        requestedRole: isStaff ? (requestedRole ?? null) : null,
      },
      select: { id: true },
    });
  } catch (error) {
    /**
     * findUnique ile create arasındaki yarış durumu (race condition):
     * iki istek aynı anda gelirse ikisi de "kayıt yok" görüp create çağırabilir.
     * Veritabanındaki unique kısıtı bunu P2002 hatasıyla yakalar — son savunma
     * hattı uygulama kodu değil, şemadır.
     */
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return { status: "email-taken" };
    }

    throw error;
  }

  return { status: "created" };
}

// ---------------------------------------------------------------------------
// Giriş
// ---------------------------------------------------------------------------

export type AuthenticateResult =
  | { status: "ok"; session: SessionPayload }
  | { status: "invalid" }
  /** Kimlik doğru ama hesap henüz SUPER_ADMIN tarafından onaylanmadı. */
  | { status: "pending-approval" };

/**
 * E-posta + şifre doğrular.
 *
 * Başarısız her durum (kullanıcı yok / şifre yanlış / rol bu kapıya ait değil)
 * ayrımsız `invalid` döner — çağıran taraf tek bir genel mesaj gösterir.
 */
export async function authenticateUser(params: {
  email: string;
  password: string;
  scope: AuthScope;
}): Promise<AuthenticateResult> {
  const { email, password, scope } = params;
  const { allowedRoles } = authScope(scope);

  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      passwordHash: true,
      role: true,
      isApproved: true,
    },
  });

  /**
   * Kullanıcı yoksa bile bcrypt karşılaştırması yapıyoruz. Böylece "kayıtlı
   * olmayan e-posta" ile "yanlış şifre" durumları arasında ölçülebilir bir
   * zaman farkı oluşmaz.
   */
  const passwordHash = user?.passwordHash ?? (await getDummyPasswordHash());
  const passwordMatches = await verifyPassword(password, passwordHash);

  if (!user || !passwordMatches) return { status: "invalid" };

  /**
   * İKİNCİ SAVUNMA HATTI: domain kuralı zaten müşteri ile çalışanı ayırır
   * (müşteri şirket domaini kullanamaz), ama rolü burada da doğruluyoruz.
   * Böylece domain kuralı ileride gevşetilse bile müşteri, çalışan girişinden
   * içeri giremez.
   */
  /*
   * ONAY KAPISI — OTURUM BURADA KESİLİR.
   *
   * Onaysız hesaba oturum VERİLMEZ. Bu yüzden onaysız bir kullanıcı hiçbir
   * panele giremez, hiçbir server action çağıramaz ve hiçbir rezervasyon
   * göremez; korumanın tek bir yere (proxy) bağlı kalmaması için kapı en
   * dipte, oturumun üretildiği noktadadır.
   *
   * SIRA ÖNEMLİ — İKİ YÖNLÜ:
   *
   *  • Şifre kontrolünden SONRA gelir: tersi olsaydı "onay bekliyor" mesajı
   *    yanlış şifreyle de görülür ve hangi e-postaların kayıtlı olduğunu ele
   *    verirdi.
   *
   *  • Rol kontrolünden ÖNCE gelir: onay bekleyen çalışan hesabı en düşük
   *    rolle (CUSTOMER) açılır ve çalışan kapısının izinli rolleri arasında
   *    değildir. Rol kontrolü önce çalışsaydı, gerçek çalışan doğru şifreyle
   *    "e-posta veya şifre hatalı" görür ve neden giremediğini anlayamazdı.
   */
  if (!user.isApproved) return { status: "pending-approval" };

  if (!allowedRoles.includes(user.role)) return { status: "invalid" };

  return {
    status: "ok",
    session: { sub: user.id, email: user.email, role: user.role },
  };
}

// ---------------------------------------------------------------------------
// Şifremi unuttum
// ---------------------------------------------------------------------------

/**
 * Kullanıcı varsa sıfırlama token'ı üretip mail gönderir.
 *
 * Kullanıcı YOKSA sessizce hiçbir şey yapar — çağıran taraf her iki durumda da
 * aynı nötr cevabı döndüğü için burada bir "bulunamadı" sonucu üretmenin
 * anlamı yok (user enumeration koruması).
 *
 * Mail linki scope'a göre değişir: çalışan /reset-password, müşteri
 * /customer/reset-password sayfasına yönlendirilir.
 */
export async function issuePasswordReset(params: {
  email: string;
  scope: AuthScope;
}): Promise<void> {
  const { email, scope } = params;
  const { allowedRoles } = authScope(scope);

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, role: true },
  });

  // Rolü bu kapıya ait olmayan bir kullanıcıya, bu kapının sıfırlama linki
  // gönderilmez.
  if (!user || !allowedRoles.includes(user.role)) return;

  // Kriptografik olarak güvenli token üret; DB'ye SHA-256 özetini yaz.
  const { rawToken, tokenHash, expiresAt } = generateResetToken();

  await prisma.user.update({
    where: { id: user.id },
    data: { resetToken: tokenHash, resetTokenExpiry: expiresAt },
  });

  // Ham token yalnızca mail içindeki linkte yer alır.
  await sendPasswordResetEmail(user.email, rawToken, scope);
}

// ---------------------------------------------------------------------------
// Yeni şifre belirleme
// ---------------------------------------------------------------------------

export type ResetPasswordResult =
  | { status: "ok" }
  | { status: "invalid-token" };

/**
 * Token doğrulanır; geçerliyse şifre güncellenir ve token TÜKETİLİR.
 *
 * TEK KULLANIMLIK GARANTİSİ: güncelleme tek bir `updateMany` sorgusudur ve
 * WHERE koşulu token'ın hâlâ geçerli olmasını şart koşar. Aynı token ile iki
 * eşzamanlı istek gelirse ikincisi 0 satır günceller ve reddedilir.
 */
export async function consumePasswordReset(params: {
  rawToken: string;
  password: string;
  scope: AuthScope;
}): Promise<ResetPasswordResult> {
  const { rawToken, password, scope } = params;
  const { allowedRoles } = authScope(scope);

  // Veritabanında ham token değil, SHA-256 özeti saklanır.
  const tokenHash = hashResetToken(rawToken);

  const user = await prisma.user.findUnique({
    where: { resetToken: tokenHash },
    select: { id: true, role: true, resetTokenExpiry: true },
  });

  const isExpired =
    !user?.resetTokenExpiry || user.resetTokenExpiry <= new Date();

  if (!user || isExpired || !allowedRoles.includes(user.role)) {
    return { status: "invalid-token" };
  }

  const passwordHash = await hashPassword(password);

  const result = await prisma.user.updateMany({
    where: {
      id: user.id,
      // Token hâlâ aynı ve hâlâ geçerli olmalı → yarış durumunda ikinci
      // istek 0 satır günceller.
      resetToken: tokenHash,
      resetTokenExpiry: { gt: new Date() },
    },
    data: {
      passwordHash,
      // Token TEK KULLANIMLIK: kullanıldı, artık geçersiz.
      resetToken: null,
      resetTokenExpiry: null,
    },
  });

  return result.count === 0 ? { status: "invalid-token" } : { status: "ok" };
}

/**
 * Sayfa açılırken yapılan ÖN KONTROL: token var mı, süresi geçmemiş mi ve
 * bu kapıya ait bir kullanıcıya mı ait?
 *
 * Asıl doğrulama şifre gönderildiğinde consumePasswordReset içinde tekrar
 * yapılır — arada geçen sürede token kullanılmış ya da süresi dolmuş olabilir.
 */
export async function isResetTokenValid(
  rawToken: string,
  scope: AuthScope,
): Promise<boolean> {
  if (!rawToken) return false;

  const user = await prisma.user.findUnique({
    where: { resetToken: hashResetToken(rawToken) },
    select: { role: true, resetTokenExpiry: true },
  });

  if (!user?.resetTokenExpiry) return false;
  if (!authScope(scope).allowedRoles.includes(user.role)) return false;

  return user.resetTokenExpiry > new Date();
}
