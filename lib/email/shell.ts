import { Resend } from "resend";

import { optionalEnv, requireEnv } from "@/lib/env";

/**
 * PAYLAŞILAN E-POSTA ALTYAPISI.
 *
 * Resend istemcisi, gönderen adresi ve koyu temalı HTML kabuğu burada tek
 * yerde durur; rezervasyon onayı, yönetici yanıtı ve durum bildirimi
 * şablonlarının hepsi bunu kullanır.
 */

let resendClient: Resend | null = null;

/**
 * Resend istemcisi — ilk gönderimde (lazy) oluşturulur.
 *
 * Böylece RESEND_API_KEY tanımlı olmasa bile uygulamanın geri kalanı
 * çalışmaya devam eder; hata yalnızca mail göndermeye çalışıldığında çıkar.
 */
export function getResendClient(): Resend {
  resendClient ??= new Resend(requireEnv("RESEND_API_KEY"));
  return resendClient;
}

/**
 * GÖNDEREN ADRESİ — TEK KAYNAK.
 *
 * İki ayrı değişkenden kurulur:
 *   EMAIL_FROM_NAME     Gelen kutusunda görünen ad
 *   EMAIL_FROM_ADDRESS  Gerçek gönderen adresi
 *
 * NEDEN İKİYE BÖLÜNDÜ: domain doğrulaması tamamlandığında yapılacak tek şey
 * .env içinde ADRESİ değiştirmek olsun. Ad aynı kalır, kod hiç açılmaz.
 *
 * VARSAYILAN `onboarding@resend.dev` BİLİNÇLİDİR: Resend'in her hesapta
 * çalışan test adresidir. Değişken tanımsız kalırsa mail gönderimi
 * "domain doğrulanmadı" hatasıyla tamamen durmaz.
 *
 * ⚠️ resend.dev SINIRLIDIR: Resend bu adresten YALNIZCA hesap sahibinin
 * e-postasına gönderime izin verir. Müşterilere gerçekten mail gitmesi için
 * domain doğrulanmalı ve EMAIL_FROM_ADDRESS güncellenmelidir.
 */
export function getFromAddress(): string {
  const name = optionalEnv("EMAIL_FROM_NAME", "Kalypso Exclusive");
  const address = optionalEnv("EMAIL_FROM_ADDRESS", "onboarding@resend.dev");

  return `${name} <${address}>`;
}

/** Müşteriye giden yönetici yanıtlarında kullanılan gönderen adı. */
export function getBookingTeamFrom(): string {
  const address = optionalEnv("EMAIL_FROM_ADDRESS", "onboarding@resend.dev");
  return `Kalypso Exclusive Rezervasyon Ekibi <${address}>`;
}

/** `sendEmail` sonucunun tek biçimi. */
export type EmailResult = { delivered: boolean; error?: string };

type SendParams = {
  to: string;
  subject: string;
  html: string;
  text: string;
  /** Gönderen adını özelleştirmek isteyen çağıranlar için. */
  from?: string;
  replyTo?: string;
  /** Log satırlarında hangi akışın başarısız olduğunu göstermek için. */
  context: string;
};

/**
 * TEK MAİL GÖNDERME NOKTASI — ASLA HATA FIRLATMAZ.
 *
 * KURAL: mail gönderimi bir YAN ETKİDİR, ana işlemin şartı değildir.
 * Rezervasyon kaydedildikten sonra mail gidemezse rezervasyon geçerlidir;
 * şifre sıfırlama token'ı yazıldıktan sonra mail gidemezse kullanıcı tekrar
 * deneyebilir. Bu yüzden hata BURADA yutulur ve `{ delivered: false }`
 * olarak bildirilir — her çağıranın try/catch yazmayı hatırlamasına
 * güvenmek yerine, kural altyapıya gömülüdür.
 *
 * Yutulan hata SESSİZ DEĞİLDİR: sunucu loguna bağlamıyla birlikte yazılır.
 */
export async function sendEmail(params: SendParams): Promise<EmailResult> {
  const { to, subject, html, text, from, replyTo, context } = params;

  try {
    const { error } = await getResendClient().emails.send({
      from: from ?? getFromAddress(),
      to,
      subject,
      html,
      text,
      ...(replyTo ? { replyTo } : {}),
    });

    if (error) {
      console.error(`[email:${context}] Resend reddetti:`, error.message);
      return { delivered: false, error: error.message };
    }

    return { delivered: true };
  } catch (error) {
    /*
     * Buraya ağ hatası, eksik RESEND_API_KEY veya Resend istemcisinin
     * kendi fırlattığı hatalar düşer. Hepsi aynı şekilde ele alınır:
     * loglanır, çağırana "gönderilemedi" denir, uygulama akışı sürer.
     */
    console.error(`[email:${context}] gönderim başarısız:`, error);
    return {
      delivered: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

/**
 * Kullanıcı girdisini HTML'e basmadan önce kaçırır.
 *
 * Müşteri adı, adres ve yönetici mesajı serbest metindir; kaçırılmadan
 * gövdeye konursa alıcının mail istemcisinde HTML enjeksiyonu yapılabilir.
 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Satır sonlarını <br> yapar (yönetici mesajı çok satırlı olabilir). */
export function escapeHtmlMultiline(value: string): string {
  return escapeHtml(value).replace(/\r?\n/g, "<br />");
}

/** Etiket/değer çiftlerini tablo satırlarına çevirir. */
export function rowsToHtml(rows: readonly (readonly [string, string])[]): string {
  return rows
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:8px 0;font-size:14px;color:#9A9285;">${escapeHtml(label)}</td>
          <td style="padding:8px 0;font-size:14px;color:#FAF7F0;text-align:right;">${escapeHtml(value)}</td>
        </tr>`,
    )
    .join("");
}

/**
 * Koyu/altın temalı e-posta kabuğu.
 *
 * @param title Başlık — HTML olarak DEĞİL, düz metin olarak verilir.
 * @param intro Giriş paragrafı — HTML İÇEREBİLİR, çağıran taraf kaçırmakla
 *              yükümlüdür (vurgu etiketleri kullanılabilsin diye).
 * @param body  Kabuğun içine giren serbest HTML (tablo satırları vb.).
 */
export function emailShell(title: string, intro: string, body: string): string {
  return `<!doctype html>
<html lang="tr">
  <body style="margin:0;padding:0;background-color:#0a0a0b;font-family:Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#0a0a0b;padding:40px 16px;">
      <tr><td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background-color:#111113;border:1px solid #2a2a2f;border-radius:16px;overflow:hidden;">
          <tr><td style="padding:32px 32px 8px 32px;text-align:center;">
            <p style="margin:0;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#C9A55C;">Kalypso Exclusive</p>
            <h1 style="margin:16px 0 0 0;font-size:22px;font-weight:600;color:#FAF7F0;">${escapeHtml(title)}</h1>
          </td></tr>
          <tr><td style="padding:16px 32px 0 32px;">
            <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#B9B1A2;">${intro}</p>
          </td></tr>
          <tr><td style="padding:8px 32px 32px 32px;">
            ${body}
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}

/** `rowsToHtml` çıktısını saran tablo. */
export function summaryTable(body: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #2a2a2f;">${body}</table>`;
}
