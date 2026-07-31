import { apiFailure, apiSuccess, readJsonBody, toFieldErrors } from "@/lib/api";
import { ROLE_HOME_PATH } from "@/lib/auth/roles";
import type { AuthScope } from "@/lib/auth/scopes";
import { createSession } from "@/lib/auth/session";
import {
  authenticateUser,
  consumePasswordReset,
  issuePasswordReset,
  registerUser,
} from "@/lib/auth/service";
import {
  RATE_LIMITED_MESSAGE,
  checkRateLimit,
  getClientIp,
} from "@/lib/rate-limit";
import { authSchemasFor, resetPasswordSchema } from "@/lib/validations/auth";

/**
 * AUTH ROUTE HANDLER FABRİKALARI.
 *
 * Çalışan ve müşteri API route'ları BU dosyadaki fabrikalardan üretilir:
 *
 *   app/api/auth/login/route.ts           → createLoginHandler("staff")
 *   app/api/auth/customer/login/route.ts  → createLoginHandler("customer")
 *
 * Böylece hız sınırları, doğrulama sırası, hata mesajları ve kullanıcı
 * numaralandırma korumaları iki taraf için TEK YERDE tanımlıdır. Bir güvenlik
 * düzeltmesi ikisini birden kapatır.
 *
 * Hız sınırı anahtarlarına scope eklenir: müşteri trafiği çalışanların
 * kotasını tüketemez, tersi de geçerlidir.
 */

/** Kimlik doğrulama hatalarının tamamı için kullanılan tek mesaj. */
const GENERIC_AUTH_ERROR = "E-posta veya şifre hatalı.";

/** Kullanıcı varlığından bağımsız, her zaman aynı olan nötr cevap. */
const NEUTRAL_RESET_RESPONSE =
  "Eğer bu e-posta sistemde kayıtlıysa, şifre sıfırlama linki gönderildi.";

/** Süresi dolmuş / kullanılmış / hiç var olmamış token için tek mesaj. */
const INVALID_TOKEN_ERROR =
  "Bu link geçersiz veya süresi dolmuş. Lütfen yeni bir sıfırlama talebi oluşturun.";

/** Hız sınırı aşıldığında dönülen 429 cevabı. */
function tooManyRequests(message: string, retryAfterSeconds: number) {
  return apiFailure(message, {
    status: 429,
    headers: { "Retry-After": String(retryAfterSeconds) },
  });
}

// ---------------------------------------------------------------------------
// POST /api/auth[/customer]/register
// ---------------------------------------------------------------------------

/**
 * Kayıt akışı:
 *  1. Hız sınırı (spam kayıt denemelerine karşı)
 *  2. zod ile doğrulama — SIRAYLA:
 *       a) e-posta domain kuralı   (scope'a göre: şirket domaini / şirket dışı)
 *       b) şifre güvenlik kuralları
 *       c) şifreler eşleşiyor mu
 *  3. e-posta zaten kayıtlı mı
 *  4. bcrypt ile hashleyip scope'un varsayılan rolüyle kaydet
 *
 * NOT: 2. adımdaki şema, kayıt formunun client tarafında kullandığı şemanın
 * TA KENDİSİDİR. Client doğrulaması devre dışı bırakılsa bile (devtools, curl)
 * bu kontroller uygulanır.
 */
export function createRegisterHandler(scope: AuthScope) {
  return async function POST(request: Request) {
    // Aynı IP'den saatte en fazla 5 kayıt denemesi.
    const rateLimit = await checkRateLimit({
      key: `register:${scope}:${getClientIp(request)}`,
      limit: 5,
      windowSeconds: 60 * 60,
    });

    if (!rateLimit.success) {
      return tooManyRequests(
        RATE_LIMITED_MESSAGE,
        rateLimit.retryAfterSeconds,
      );
    }

    const body = await readJsonBody(request);
    const parsed = authSchemasFor(scope).register.safeParse(body);

    if (!parsed.success) {
      return apiFailure("Lütfen formdaki hataları düzeltin.", {
        fieldErrors: toFieldErrors(parsed.error),
      });
    }

    /*
     * `requestedRole` müşteri kaydında `undefined` kalır; şema onu yalnızca
     * çalışan kapısında zorunlu tutar.
     */
    const { email, password, requestedRole } = parsed.data;

    try {
      const result = await registerUser({
        email,
        password,
        scope,
        requestedRole,
      });

      if (result.status === "email-taken") {
        const message = "Bu e-posta adresi ile zaten bir kayıt mevcut.";
        return apiFailure(message, {
          status: 409,
          fieldErrors: { email: message },
        });
      }

      return apiSuccess(
        scope === "staff"
          ? "Kaydınız alındı. Hesabınız süper yönetici tarafından onaylandıktan sonra giriş yapabilirsiniz."
          : "Kayıt başarılı, giriş yapabilirsiniz.",
        201,
      );
    } catch (error) {
      console.error(`[register:${scope}] Beklenmeyen hata:`, error);
      return apiFailure(
        "Kayıt sırasında bir hata oluştu. Lütfen daha sonra tekrar deneyin.",
        { status: 500 },
      );
    }
  };
}

// ---------------------------------------------------------------------------
// POST /api/auth[/customer]/login
// ---------------------------------------------------------------------------

/**
 * GÜVENLİK: Kimlik bilgileri hatalıysa hangi alanın yanlış olduğu ASLA
 * belirtilmez. "E-posta bulunamadı" demek, saldırgana hangi adreslerin sistemde
 * kayıtlı olduğunu tek tek doğrulama imkânı verir (user enumeration).
 * Tüm hatalı durumlar aynı mesajı döner.
 */
export function createLoginHandler(scope: AuthScope) {
  return async function POST(request: Request) {
    // Aynı IP'den dakikada en fazla 5 giriş denemesi.
    const rateLimit = await checkRateLimit({
      key: `login:${scope}:${getClientIp(request)}`,
      limit: 5,
      windowSeconds: 60,
    });

    if (!rateLimit.success) {
      return tooManyRequests(RATE_LIMITED_MESSAGE, rateLimit.retryAfterSeconds);
    }

    const body = await readJsonBody(request);
    const parsed = authSchemasFor(scope).login.safeParse(body);

    /**
     * Şema hatası burada iki farklı şey olabilir:
     *  • Domain kuralı ihlali → kullanıcıya net mesaj göstermek istiyoruz,
     *    çünkü bu bir kimlik bilgisi sızıntısı değil, herkesin bildiği bir kural.
     *  • Boş şifre → alan bazlı mesaj yeterli.
     */
    if (!parsed.success) {
      return apiFailure("Lütfen formdaki hataları düzeltin.", {
        status: 401,
        fieldErrors: toFieldErrors(parsed.error),
      });
    }

    const { email, password } = parsed.data;

    try {
      const result = await authenticateUser({ email, password, scope });

      if (result.status === "invalid") {
        return apiFailure(GENERIC_AUTH_ERROR, { status: 401 });
      }

      /*
       * ONAY BEKLEYEN HESAP: oturum AÇILMAZ, çerez yazılmaz.
       *
       * Burada net bir mesaj vermek kullanıcı numaralandırması SAYILMAZ:
       * bu noktaya ancak e-posta VE şifre doğru olduğunda gelinir, yani
       * saldırgan zaten hesabın var olduğunu biliyor. Mesajı gizlemek
       * yalnızca gerçek çalışanı "şifrem mi yanlış?" diye uğraştırırdı.
       */
      if (result.status === "pending-approval") {
        return apiFailure(
          "Hesabınız onay bekliyor, lütfen yöneticinizle iletişime geçin.",
          { status: 403 },
        );
      }

      // Oturumu başlat (httpOnly çerez); rol de token'a yazılır.
      await createSession(result.session);

      /**
       * Yönlendirme adresini SUNUCU belirler. Client'ın "ben ADMIN'im, beni
       * /admin/dashboard'a gönder" demesine izin verilseydi, adres çubuğu
       * üzerinden yetki denemesi kolaylaşırdı. (Yine de asıl koruma hedef
       * sayfadaki requireRole çağrısıdır.)
       */
      return apiSuccess("Giriş başarılı.", 200, {
        redirectTo: ROLE_HOME_PATH[result.session.role],
      });
    } catch (error) {
      console.error(`[login:${scope}] Beklenmeyen hata:`, error);
      return apiFailure(
        "Giriş sırasında bir hata oluştu. Lütfen daha sonra tekrar deneyin.",
        { status: 500 },
      );
    }
  };
}

// ---------------------------------------------------------------------------
// POST /api/auth[/customer]/forgot-password
// ---------------------------------------------------------------------------

/**
 * GÜVENLİK İLKESİ: Bu endpoint kullanıcı varlığını ASLA ifşa etmez.
 * E-posta sistemde kayıtlı olsun ya da olmasın cevap her zaman aynıdır.
 * Mail gönderimi başarısız olsa bile aynı mesaj döner; hata yalnızca sunucu
 * loguna yazılır.
 *
 * Tek istisna: e-posta bu kapının domain kuralına uymuyorsa net hata gösterilir —
 * bu bilgi kullanıcı varlığı hakkında hiçbir şey söylemez.
 */
export function createForgotPasswordHandler(scope: AuthScope) {
  return async function POST(request: Request) {
    /**
     * HIZ SINIRI — bu endpoint için kritik:
     *  • Yanıt süresi analiziyle kayıtlı adresleri bulmayı zorlaştırır.
     *  • Bir kullanıcının gelen kutusunun mail bombardımanına tutulmasını engeller.
     *  • Resend kotasının tüketilmesini önler.
     *
     * İki katmanlı: IP başına ve e-posta adresi başına ayrı sayaçlar.
     */
    // Aynı IP'den saatte en fazla 3 talep.
    const ipLimit = await checkRateLimit({
      key: `forgot-password:${scope}:ip:${getClientIp(request)}`,
      limit: 3,
      windowSeconds: 60 * 60,
    });

    if (!ipLimit.success) {
      return tooManyRequests(RATE_LIMITED_MESSAGE, ipLimit.retryAfterSeconds);
    }

    const body = await readJsonBody(request);
    const parsed = authSchemasFor(scope).forgotPassword.safeParse(body);

    if (!parsed.success) {
      return apiFailure("Lütfen formdaki hataları düzeltin.", {
        fieldErrors: toFieldErrors(parsed.error),
      });
    }

    const { email } = parsed.data;

    // Aynı adrese saatte en fazla 3 sıfırlama maili.
    const emailLimit = await checkRateLimit({
      key: `forgot-password:email:${email}`,
      limit: 3,
      windowSeconds: 60 * 60,
    });

    if (!emailLimit.success) {
      /**
       * Burada da nötr mesaj dönüyoruz. "Bu adres için çok fazla talep var"
       * demek, adresin kayıtlı olduğunu dolaylı olarak doğrulardı.
       */
      return apiSuccess(NEUTRAL_RESET_RESPONSE);
    }

    try {
      await issuePasswordReset({ email, scope });
    } catch (error) {
      /**
       * Mail gönderimi veya veritabanı hatası kullanıcıya yansıtılmaz:
       * farklı bir cevap dönmek, kayıtlı adresleri ele verirdi.
       * Hata operasyon ekibi için loglanır.
       */
      console.error(`[forgot-password:${scope}] Beklenmeyen hata:`, error);
    }

    return apiSuccess(NEUTRAL_RESET_RESPONSE);
  };
}

// ---------------------------------------------------------------------------
// POST /api/auth[/customer]/reset-password
// ---------------------------------------------------------------------------

/**
 * Akış:
 *  1. Hız sınırı (token tahmin denemelerine karşı)
 *  2. zod: şifre güvenlik kuralları + şifreler eşleşiyor mu
 *  3. Token doğrulama + şifre güncelleme (tek kullanımlık garantisi
 *     lib/auth/service.ts içindeki koşullu updateMany ile sağlanır)
 */
export function createResetPasswordHandler(scope: AuthScope) {
  return async function POST(request: Request) {
    const rateLimit = await checkRateLimit({
      key: `reset-password:${scope}:${getClientIp(request)}`,
      limit: 10,
      windowSeconds: 15 * 60,
    });

    if (!rateLimit.success) {
      return tooManyRequests(RATE_LIMITED_MESSAGE, rateLimit.retryAfterSeconds);
    }

    const body = await readJsonBody(request);
    const parsed = resetPasswordSchema.safeParse(body);

    if (!parsed.success) {
      return apiFailure("Lütfen formdaki hataları düzeltin.", {
        fieldErrors: toFieldErrors(parsed.error),
      });
    }

    const { token, password } = parsed.data;

    try {
      const result = await consumePasswordReset({
        rawToken: token,
        password,
        scope,
      });

      if (result.status === "invalid-token") {
        return apiFailure(INVALID_TOKEN_ERROR, { status: 400 });
      }

      return apiSuccess("Şifreniz güncellendi.");
    } catch (error) {
      console.error(`[reset-password:${scope}] Beklenmeyen hata:`, error);
      return apiFailure(
        "Şifre güncellenirken bir hata oluştu. Lütfen daha sonra tekrar deneyin.",
        { status: 500 },
      );
    }
  };
}
