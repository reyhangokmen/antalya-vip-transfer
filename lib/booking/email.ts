import { CONTACT } from "@/data/site";
import { sendEmail } from "@/lib/email/shell";

/**
 * Rezervasyon bildirim e-postaları.
 *
 * Gönderen adresi ve Resend istemcisi BURADA TANIMLANMAZ; ikisi de
 * lib/email/shell.ts içindeki tek kaynaktan gelir. Daha önce bu dosya kendi
 * kopyasını taşıyordu ve üç farklı yerde üç ayrı `getFromAddress` vardı —
 * adresi değiştirmek üç dosya açmayı gerektiriyordu.
 *
 * ÖNEMLİ: Bu modüldeki hiçbir hata rezervasyon kaydını engellemez. Kayıt
 * veritabanına yazıldıktan SONRA çağrılır ve `sendEmail` zaten hata
 * fırlatmaz. Müşteri mailini alamasa bile rezervasyonu kaybolmaz.
 */

export type BookingEmailData = {
  bookingCode: string;
  fullName: string;
  email: string;
  phone: string;
  pickupLabel: string;
  dropoffLabel: string;
  vehicleLabel: string;
  tripTypeLabel: string;
  adultCount: number;
  childCount: number;
  arrivalDateTime: Date;
  flightNumber?: string;
  dropoffAddress: string;
  notes?: string;
  extras: { label: string; quantity: number; totalPrice: number }[];
  basePrice: number;
  totalPrice: number;
  currency: string;
};

/**
 * Müşteriye onay, ofise bildirim maili gönderir.
 *
 * İki mail PARALEL gönderilir ve `allSettled` ile beklenir: birinin hatası
 * diğerini iptal etmesin. Sonuç yine de çağırana bildirilir ki loglanabilsin.
 */
export async function sendBookingEmails(
  data: BookingEmailData,
): Promise<{ customer: boolean; office: boolean }> {
  /*
   * İki mail PARALEL gönderilir: birinin yavaşlığı diğerini bekletmesin.
   * `sendEmail` hata fırlatmadığı için `Promise.allSettled`'a da gerek yok —
   * ikisi de her hâlükârda bir sonuç nesnesi döner.
   */
  const [customer, office] = await Promise.all([
    sendEmail({
      to: data.email,
      subject: `Rezervasyon talebiniz alındı — ${data.bookingCode}`,
      html: buildCustomerHtml(data),
      text: buildPlainText(data, "customer"),
      context: "booking-customer",
    }),
    sendEmail({
      to: CONTACT.email,
      replyTo: data.email,
      subject: `Yeni rezervasyon — ${data.bookingCode} · ${data.pickupLabel} → ${data.dropoffLabel}`,
      html: buildOfficeHtml(data),
      text: buildPlainText(data, "office"),
      context: "booking-office",
    }),
  ]);

  return { customer: customer.delivered, office: office.delivered };
}

/** Tarihi "14.08.2026 15:30" biçiminde yazar. */
function formatDateTime(value: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(value.getUTCDate())}.${pad(value.getUTCMonth() + 1)}.${value.getUTCFullYear()} ${pad(value.getUTCHours())}:${pad(value.getUTCMinutes())}`;
}

/** Özet satırlarını hem müşteri hem ofis maili paylaşır. */
function summaryRows(data: BookingEmailData): [string, string][] {
  const rows: [string, string][] = [
    ["Rezervasyon kodu", data.bookingCode],
    ["Rota", `${data.pickupLabel} → ${data.dropoffLabel}`],
    ["Araç", data.vehicleLabel],
    ["Transfer türü", data.tripTypeLabel],
    ["Yolcu", `${data.adultCount} yetişkin, ${data.childCount} çocuk`],
    ["Tarih / saat", formatDateTime(data.arrivalDateTime)],
    ["Varış adresi", data.dropoffAddress],
  ];

  if (data.flightNumber) rows.push(["Uçuş no", data.flightNumber]);

  for (const extra of data.extras) {
    rows.push([
      `Ekstra · ${extra.label}`,
      `${extra.quantity} × — ${extra.totalPrice} ${data.currency}`,
    ]);
  }

  rows.push(["Araç ücreti", `${data.basePrice} ${data.currency}`]);
  rows.push(["Toplam", `${data.totalPrice} ${data.currency}`]);

  return rows;
}

function rowsToHtml(rows: [string, string][]): string {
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
 * Mail gövdesine giren her değer kullanıcı girdisidir (ad, adres, notlar).
 * HTML'e basmadan önce kaçırılır; aksi hâlde bir müşteri adına script
 * yazarak ofisin mail istemcisinde HTML enjeksiyonu yapabilirdi.
 */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function shell(title: string, intro: string, body: string): string {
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
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #2a2a2f;">
              ${body}
            </table>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}

function buildCustomerHtml(data: BookingEmailData): string {
  return shell(
    "Rezervasyon talebiniz alındı",
    `Sayın ${escapeHtml(data.fullName)}, talebinizi aldık. Ekibimiz kısa süre içinde
     onaylayıp size dönecek. Rezervasyon kodunuz
     <strong style="color:#C9A55C;">${escapeHtml(data.bookingCode)}</strong>.`,
    rowsToHtml(summaryRows(data)),
  );
}

function buildOfficeHtml(data: BookingEmailData): string {
  const contactRows: [string, string][] = [
    ["Ad soyad", data.fullName],
    ["E-posta", data.email],
    ["Telefon", data.phone],
  ];

  if (data.notes) contactRows.push(["Notlar", data.notes]);

  return shell(
    "Yeni rezervasyon talebi",
    "Ana sayfadaki rezervasyon sihirbazından yeni bir talep geldi.",
    rowsToHtml([...contactRows, ...summaryRows(data)]),
  );
}

/** HTML desteklemeyen istemciler için düz metin alternatifi. */
function buildPlainText(
  data: BookingEmailData,
  audience: "customer" | "office",
): string {
  const header =
    audience === "customer"
      ? [
          "Kalypso Exclusive — Rezervasyon talebiniz alındı",
          "",
          `Sayın ${data.fullName}, talebinizi aldık.`,
        ]
      : [
          "Kalypso Exclusive — Yeni rezervasyon talebi",
          "",
          `${data.fullName} · ${data.email} · ${data.phone}`,
        ];

  return [
    ...header,
    "",
    ...summaryRows(data).map(([label, value]) => `${label}: ${value}`),
  ].join("\n");
}
