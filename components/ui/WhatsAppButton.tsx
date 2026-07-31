import { buildWhatsAppUrl } from "@/data/site";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

/**
 * SABİT WHATSAPP BUTONU — sağ alt köşe.
 *
 * SUNUCU BİLEŞENİDİR: adres build sırasında üretilir, tarayıcıya hiç JavaScript
 * inmez. Sabit bir bağlantı için client bileşeni gereksiz olurdu.
 *
 * Konum `fixed`: sayfa kaydırıldıkça yerinde kalır. `z-40` bilinçlidir —
 * Header `z-50` taşır, yani mobil menü açıldığında buton onun ALTINDA kalır ve
 * menü linklerini kapatmaz.
 *
 * Boyut en az 56×56 px (`size-14`): Apple ve Google'ın dokunma hedefi
 * önerilerinin (44/48 px) üzerinde, eldiven veya sarsıntılı araç içi
 * kullanımda bile rahat basılır.
 */
export function WhatsAppButton({ label }: { label: string }) {
  return (
    <a
      href={buildWhatsAppUrl()}
      target="_blank"
      /*
       * `noopener` GÜVENLİK GEREĞİ: bu olmadan açılan sekme `window.opener`
       * üzerinden bizim sayfamızı başka bir adrese yönlendirebilir.
       */
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="fixed right-5 bottom-5 z-40 flex size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_8px_24px_-4px_rgba(0,0,0,0.6)] transition-transform duration-200 hover:scale-110 focus-visible:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366] sm:right-6 sm:bottom-6"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  );
}

