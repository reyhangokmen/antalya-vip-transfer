import { getAppUrl } from "@/lib/env";
import { sendEmail } from "@/lib/email/shell";
import { RESET_TOKEN_TTL_MINUTES } from "@/lib/auth/reset-token";
import { authScope, type AuthScope } from "@/lib/auth/scopes";

/**
 * Şifre sıfırlama e-postası.
 *
 * Resend istemcisi ve gönderen adresi lib/email/shell.ts'ten gelir — bu dosya
 * yalnızca kendi metnini kurar.
 */

/**
 * Şifre sıfırlama e-postası gönderir.
 *
 * HATA FIRLATMAZ. Eskiden gönderim başarısız olduğunda hata fırlatıyordu ve
 * çağıran zincirdeki her katmanın bunu yakalaması gerekiyordu. Artık sonuç
 * bir değer olarak dönüyor: token zaten veritabanına yazılmış durumda,
 * kullanıcı isterse talebi tekrarlayabilir; mail hatası akışı bozmamalı.
 *
 * @param to        Alıcı e-posta adresi
 * @param rawToken  Ham sıfırlama token'ı — linkte taşınır, veritabanında
 *                  yalnızca SHA-256 özeti saklanır.
 * @param scope     Linkin işaret edeceği sayfayı belirler: çalışan
 *                  /reset-password, müşteri /customer/reset-password.
 * @returns         Mailin gerçekten gönderilip gönderilmediği.
 */
export async function sendPasswordResetEmail(
  to: string,
  rawToken: string,
  scope: AuthScope,
): Promise<boolean> {
  const { resetPasswordPath } = authScope(scope);
  const resetUrl = `${getAppUrl()}${resetPasswordPath}?token=${encodeURIComponent(rawToken)}`;

  const { delivered } = await sendEmail({
    to,
    subject: "Şifre sıfırlama talebiniz — Antalya Privat VIP Transfer",
    html: buildResetEmailHtml(resetUrl),
    text: buildResetEmailText(resetUrl),
    context: `password-reset:${scope}`,
  });

  return delivered;
}

/** Kurumsal görünümlü, koyu temalı HTML mail gövdesi. */
function buildResetEmailHtml(resetUrl: string): string {
  return `<!doctype html>
<html lang="tr">
  <body style="margin:0;padding:0;background-color:#0a0a0b;font-family:Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#0a0a0b;padding:40px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background-color:#111113;border:1px solid #2a2a2f;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="padding:32px 32px 8px 32px;text-align:center;">
                <p style="margin:0;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#C9A55C;">
                  Antalya Privat VIP Transfer
                </p>
                <h1 style="margin:16px 0 0 0;font-size:22px;font-weight:600;color:#FAF7F0;">
                  Şifre Sıfırlama
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 32px 0 32px;">
                <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#B9B1A2;">
                  Hesabınız için bir şifre sıfırlama talebi aldık. Yeni şifrenizi
                  belirlemek için aşağıdaki butona tıklayın.
                </p>
                <p style="margin:0 0 24px 0;font-size:15px;line-height:1.6;color:#B9B1A2;">
                  Bu link <strong style="color:#FAF7F0;">${RESET_TOKEN_TTL_MINUTES} dakika</strong> boyunca
                  ve yalnızca <strong style="color:#FAF7F0;">bir kez</strong> geçerlidir.
                </p>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding:0 32px 24px 32px;">
                <a href="${resetUrl}"
                   style="display:inline-block;background-color:#C9A55C;color:#0a0a0b;text-decoration:none;font-weight:600;font-size:15px;padding:14px 32px;border-radius:9999px;">
                  Şifremi Sıfırla
                </a>
              </td>
            </tr>
            <tr>
              <td style="padding:0 32px 32px 32px;">
                <p style="margin:0 0 8px 0;font-size:12px;line-height:1.6;color:#6f6a60;">
                  Buton çalışmıyorsa bu adresi tarayıcınıza yapıştırın:
                </p>
                <p style="margin:0;font-size:12px;line-height:1.6;color:#C9A55C;word-break:break-all;">
                  ${resetUrl}
                </p>
                <hr style="border:none;border-top:1px solid #2a2a2f;margin:24px 0;" />
                <p style="margin:0;font-size:12px;line-height:1.6;color:#6f6a60;">
                  Bu talebi siz yapmadıysanız bu e-postayı yok sayabilirsiniz;
                  şifreniz değişmeden kalır.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

/** HTML desteklemeyen istemciler için düz metin alternatifi. */
function buildResetEmailText(resetUrl: string): string {
  return [
    "Antalya Privat VIP Transfer — Şifre Sıfırlama",
    "",
    "Hesabınız için bir şifre sıfırlama talebi aldık.",
    "Yeni şifrenizi belirlemek için aşağıdaki adresi ziyaret edin:",
    "",
    resetUrl,
    "",
    `Bu link ${RESET_TOKEN_TTL_MINUTES} dakika boyunca ve yalnızca bir kez geçerlidir.`,
    "Bu talebi siz yapmadıysanız bu e-postayı yok sayabilirsiniz.",
  ].join("\n");
}
