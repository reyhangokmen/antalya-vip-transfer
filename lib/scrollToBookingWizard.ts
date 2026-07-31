import { BOOKING_FORM_ANCHOR, BOOKING_WIZARD_ANCHOR } from "@/data/site";

/**
 * Rezervasyon sihirbazına yumuşak kaydırma — HEADER VE HERO'NUN ORTAK
 * FONKSİYONU.
 *
 * HEDEF SEÇİMİ ÖNEMLİDİR:
 * Sihirbazın sarmalayıcısı (#booking-wizard) 1. adımda Hero'yu da içerir ve
 * sayfanın en tepesinde (y=0) durur. Ona kaydırmak, Hero'yu okuyan — yani
 * zaten tepede olan — bir ziyaretçi için HİÇBİR ŞEY YAPMAZ. Bu yüzden önce
 * asıl formu (#booking-wizard-form) arıyoruz.
 *
 * Form yoksa (kullanıcı 2., 3. adımda ya da onay ekranındadır) sarmalayıcıya
 * düşeriz; orada sihirbaz zaten Hero'nun yerini almıştır ve sarmalayıcı
 * doğru hedeftir.
 *
 * Sihirbazın DURUMU DEĞİŞTİRİLMEZ: bu fonksiyon yalnızca kaydırır, adımı
 * sıfırlamaz. Kullanıcı 2. adımdayken butona basarsa girdiği veri korunur.
 */
export function scrollToBookingWizard(): void {
  const target =
    document.getElementById(BOOKING_FORM_ANCHOR) ??
    document.getElementById(BOOKING_WIZARD_ANCHOR);

  target?.scrollIntoView({ behavior: "smooth", block: "start" });
}

/**
 * Butonların `href` değeri.
 *
 * Kaydırmayı JavaScript yapsa da bağlantı GERÇEK bir adres taşımalı:
 * orta tıkla yeni sekmede açma, "bağlantıyı kopyala" ve JavaScript yüklenmeden
 * önceki tıklamalar da çalışsın. Başka bir sayfadan tıklandığında Next.js bu
 * adrese gidip çapaya kendisi kaydırır.
 */
export function bookingWizardHref(homePath: string): string {
  return `${homePath}#${BOOKING_FORM_ANCHOR}`;
}
