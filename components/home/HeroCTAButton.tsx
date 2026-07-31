"use client";

import { ArrowRightIcon } from "@/components/ui/Icons";
import { BOOKING_FORM_ANCHOR } from "@/data/site";
import { scrollToBookingWizard } from "@/lib/scrollToBookingWizard";

/**
 * Hero'daki "Hemen Rezervasyon Yap" butonu.
 *
 * NEDEN AYRI BİR BİLEŞEN?
 * `onClick` gerektirdiği için client olmak zorunda. HeroSection'a
 * `"use client"` eklemek, büyük arka plan görselini ve tüm metni de
 * tarayıcıya taşırdı; oysa sayfada değişen tek şey bu buton. Sadece butonu
 * ayırınca Hero sunucu bileşeni olarak kalıyor ve statik HTML'de üretiliyor.
 *
 * `<button>` değil `<a>` kullanılır: bağlantı gerçek bir çapa taşır, yani
 * orta tıkla yeni sekmede açma, "bağlantıyı kopyala" ve JavaScript yüklenmeden
 * önceki tıklamalar da çalışır. `onClick` yalnızca yumuşak kaydırmayı üstlenir
 * ve adres çubuğuna çapa yazılmasını engeller.
 */
export function HeroCTAButton({ label }: { label: string }) {
  return (
    <a
      href={`#${BOOKING_FORM_ANCHOR}`}
      onClick={(event) => {
        // Çapa zaten adresteyse tarayıcı ikinci tıklamada hiçbir şey yapmaz;
        // kaydırmayı kendimiz yaparak bu durumu da kapsıyoruz.
        event.preventDefault();
        scrollToBookingWizard();
      }}
      className="group inline-flex items-center justify-center gap-2 rounded-sm bg-gold-500 px-8 py-4 text-base font-medium text-noir-950 transition-colors hover:bg-gold-400"
    >
      {label}
      <ArrowRightIcon className="size-5 transition-transform group-hover:translate-x-1" />
    </a>
  );
}
