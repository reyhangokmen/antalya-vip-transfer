"use server";

import { CONTACT } from "@/data/site";
import {
  emailShell,
  escapeHtml,
  escapeHtmlMultiline,
  rowsToHtml,
  sendEmail,
  summaryTable,
} from "@/lib/email/shell";
import {
  RATE_LIMITED_MESSAGE,
  checkRateLimit,
  getClientIpFromHeaders,
} from "@/lib/rate-limit";
import {
  contactSchema,
  type ContactActionResult,
} from "@/lib/validations/contact";

/**
 * İLETİŞİM FORMU — MESAJI OFİSE MAİLLER.
 *
 * ⚠️ REZERVASYON AKIŞINDAN FARKLI HATA POLİTİKASI.
 *
 * Rezervasyonda mail bir YAN ETKİDİR: kayıt veritabanına yazıldığı için mail
 * gitmese de talep kaybolmaz, bu yüzden hata sessizce yutulur.
 *
 * BURADA MAİL TEK TAŞIYICIDIR. Mesaj hiçbir yere kaydedilmiyor; gönderim
 * başarısızsa ziyaretçinin yazdığı her şey kaybolur. Bu yüzden hata
 * YUTULMAZ, kullanıcıya açıkça söylenir ve alternatif kanal (telefon /
 * WhatsApp) önerilir. Aksi hâlde "mesajınız alındı" deyip hiçbir şey
 * iletmemiş oluruz — ziyaretçi cevap bekler, kimse dönmez.
 */

/** Aynı IP'den saatte en fazla kaç mesaj. */
const RATE_LIMIT = 5;

export async function sendContactMessage(
  input: unknown,
): Promise<ContactActionResult> {
  /*
   * Hız sınırı DOĞRULAMADAN ÖNCE: form oturum gerektirmiyor, dolayısıyla
   * tek koruma bu. Sıra tersine olsaydı saldırgan geçersiz gövdelerle zod'u
   * bedavaya çalıştırabilirdi.
   */
  const rateLimit = await checkRateLimit({
    key: `contact:${await getClientIpFromHeaders()}`,
    limit: RATE_LIMIT,
    windowSeconds: 60 * 60,
  });

  if (!rateLimit.success) {
    return { ok: false, message: RATE_LIMITED_MESSAGE };
  }

  const parsed = contactSchema.safeParse(input);

  if (!parsed.success) {
    /*
     * Alan bazlı hatalar tek tek toplanır ki form doğru alanın altını
     * işaretleyebilsin. Zod'un ham hata nesnesi cevaba KONMAZ.
     */
    const fieldErrors: Record<string, string> = {};

    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "");
      if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
    }

    return {
      ok: false,
      message: "Lütfen işaretli alanları kontrol edin.",
      fieldErrors,
    };
  }

  const { fullName, email, phone, message } = parsed.data;

  const { delivered } = await sendEmail({
    to: CONTACT.email,
    /*
     * `replyTo` ziyaretçinin adresi: ofis maile doğrudan "Yanıtla" diyerek
     * cevap verebilsin. Gönderen adresi kendi domainimiz olmak zorunda
     * (SPF/DKIM), bu yüzden ziyaretçinin adresi `from`'a konamaz.
     */
    replyTo: email,
    subject: `İletişim formu — ${fullName}`,
    html: buildHtml({ fullName, email, phone, message }),
    text: buildText({ fullName, email, phone, message }),
    context: "contact-form",
  });

  if (!delivered) {
    return {
      ok: false,
      message:
        "Mesajınız gönderilemedi. Lütfen doğrudan telefon veya WhatsApp ile bize ulaşın.",
    };
  }

  return { ok: true };
}

type MailData = {
  fullName: string;
  email: string;
  phone?: string;
  message: string;
};

function buildHtml({ fullName, email, phone, message }: MailData): string {
  const rows: [string, string][] = [
    ["Ad Soyad", fullName],
    ["E-posta", email],
  ];

  if (phone) rows.push(["Telefon", phone]);

  return emailShell(
    "Yeni iletişim mesajı",
    `<strong style="color:#FAF7F0;">${escapeHtml(fullName)}</strong> web sitesindeki iletişim formundan bir mesaj gönderdi.`,
    `${summaryTable(rowsToHtml(rows))}
     <p style="margin:24px 0 8px 0;font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#9A9285;">Mesaj</p>
     <p style="margin:0;font-size:15px;line-height:1.7;color:#FAF7F0;">${escapeHtmlMultiline(message)}</p>`,
  );
}

function buildText({ fullName, email, phone, message }: MailData): string {
  return [
    "Yeni iletişim mesajı",
    "",
    `Ad Soyad : ${fullName}`,
    `E-posta  : ${email}`,
    ...(phone ? [`Telefon  : ${phone}`] : []),
    "",
    "Mesaj:",
    message,
  ].join("\n");
}
