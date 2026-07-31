import { emailShell, escapeHtml, rowsToHtml, summaryTable } from "@/lib/email/shell";

/**
 * DURUM DEĞİŞİKLİĞİ BİLDİRİMLERİ — OTOMATİK.
 *
 * Yalnızca CONFIRMED ve CANCELLED için gönderilir; yöneticinin elle yazdığı
 * yanıtlardan (booking-response.ts) tamamen ayrı bir mekanizmadır.
 *
 * TODO: COMPLETED için "Transferiniz tamamlandı, teşekkürler" şeklinde bir
 * teşekkür maili de eklenebilir. Şimdilik bilinçli olarak gönderilmiyor —
 * transferin bittiğini müşteri zaten biliyor, gereksiz mail olurdu.
 */

export type BookingStatusEmailData = {
  bookingCode: string;
  customerName: string;
  routeLabel: string;
  /** "14.08.2026 15:30" biçiminde. */
  dateTimeLabel: string;
  vehicleLabel: string;
  totalLabel: string;
};

/** Otomatik bildirim gönderilen durumlar. */
export type NotifiableStatus = "CONFIRMED" | "CANCELLED";

export function buildBookingStatusEmail(
  status: NotifiableStatus,
  data: BookingStatusEmailData,
) {
  const rows = summaryTable(
    rowsToHtml([
      ["Rezervasyon kodu", data.bookingCode],
      ["Rota", data.routeLabel],
      ["Tarih / saat", data.dateTimeLabel],
      ["Araç", data.vehicleLabel],
      ["Toplam", data.totalLabel],
    ]),
  );

  if (status === "CONFIRMED") {
    return {
      subject: `Rezervasyonunuz Onaylandı - ${data.bookingCode}`,
      html: emailShell(
        "Rezervasyonunuz onaylandı",
        `Sayın ${escapeHtml(data.customerName)}, transferiniz onaylandı. Şoförümüz
         belirtilen tarih ve saatte sizi karşılamak üzere hazır olacak.`,
        rows +
          `<p style="margin:24px 0 0 0;font-size:13px;line-height:1.6;color:#6f6a60;">
             Uçuşunuzda değişiklik olursa lütfen bize haber verin.
           </p>`,
      ),
      text: [
        `Kalypso Exclusive — Rezervasyonunuz onaylandı (${data.bookingCode})`,
        "",
        `Sayın ${data.customerName}, transferiniz onaylandı.`,
        "",
        `Rota: ${data.routeLabel}`,
        `Tarih / saat: ${data.dateTimeLabel}`,
        `Araç: ${data.vehicleLabel}`,
        `Toplam: ${data.totalLabel}`,
        "",
        "Uçuşunuzda değişiklik olursa lütfen bize haber verin.",
      ].join("\n"),
    };
  }

  return {
    subject: `Rezervasyonunuz İptal Edildi - ${data.bookingCode}`,
    html: emailShell(
      "Rezervasyonunuz iptal edildi",
      `Sayın ${escapeHtml(data.customerName)}, aşağıdaki transfer kaydınız iptal
       edilmiştir. Bir yanlışlık olduğunu düşünüyorsanız lütfen bizimle
       iletişime geçin.`,
      rows,
    ),
    text: [
      `Kalypso Exclusive — Rezervasyonunuz iptal edildi (${data.bookingCode})`,
      "",
      `Sayın ${data.customerName}, aşağıdaki transfer kaydınız iptal edilmiştir.`,
      "",
      `Rota: ${data.routeLabel}`,
      `Tarih / saat: ${data.dateTimeLabel}`,
      "",
      "Bir yanlışlık olduğunu düşünüyorsanız lütfen bizimle iletişime geçin.",
    ].join("\n"),
  };
}
