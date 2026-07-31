import {
  emailShell,
  escapeHtml,
  escapeHtmlMultiline,
} from "@/lib/email/shell";

/**
 * YÖNETİCİNİN MÜŞTERİYE GÖNDERDİĞİ SERBEST YANIT.
 *
 * Durum bildirimlerinden (booking-status.ts) AYRI bir mekanizmadır: bunu
 * yönetici elle yazar ve elle gönderir, otomatik tetiklenmez.
 */
export type BookingResponseEmail = {
  bookingCode: string;
  customerName: string;
  message: string;
};

export function buildBookingResponseEmail(data: BookingResponseEmail) {
  return {
    subject: `Rezervasyonunuz Hakkında - ${data.bookingCode}`,
    html: emailShell(
      "Rezervasyonunuz hakkında",
      `Sayın ${escapeHtml(data.customerName)}, <strong style="color:#C9A55C;">${escapeHtml(
        data.bookingCode,
      )}</strong> kodlu rezervasyonunuzla ilgili bir mesajınız var.`,
      `<div style="border-top:1px solid #2a2a2f;padding-top:20px;">
         <p style="margin:0;font-size:15px;line-height:1.7;color:#FAF7F0;white-space:pre-wrap;">${escapeHtmlMultiline(
           data.message,
         )}</p>
       </div>
       <p style="margin:24px 0 0 0;font-size:13px;line-height:1.6;color:#6f6a60;">
         Bu e-postayı yanıtlayarak bize doğrudan ulaşabilirsiniz.
       </p>`,
    ),
    text: [
      `Kalypso Exclusive — Rezervasyonunuz hakkında (${data.bookingCode})`,
      "",
      `Sayın ${data.customerName},`,
      "",
      data.message,
      "",
      "Bu e-postayı yanıtlayarak bize doğrudan ulaşabilirsiniz.",
    ].join("\n"),
  };
}
