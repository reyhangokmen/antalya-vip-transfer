import { MAP_LINK_URL, buildMapEmbedUrl } from "@/data/site";
import { ArrowRightIcon } from "@/components/ui/Icons";
import type { Locale } from "@/lib/i18n/config";

/**
 * GOOGLE HARİTALAR ÖNİZLEMESİ — Footer ve iletişim sayfasının PAYLAŞTIĞI blok.
 *
 * Daha önce yalnızca Footer'ın içinde satır içi duruyordu; iletişim sayfası da
 * aynı haritayı isteyince buraya taşındı. İki kopya olsaydı biri güncellenip
 * diğeri unutulurdu.
 *
 * Google'ın anahtarsız `output=embed` biçimi kullanılır: Maps JavaScript API'si
 * veya API anahtarı GEREKMEZ, ücretsizdir.
 */
export function MapEmbed({
  locale,
  title,
  linkLabel,
  /**
   * Çerçevenin yüksekliği (px).
   *
   * Sarmalayıcıya SABİT YÜKSEKLİK verilir: iframe'in varsayılan içsel boyutu
   * (300×150) yükleme anında düzeni oynatır, yükseklik dışarıdan sabitlenince
   * kayma olmaz.
   */
  height = 220,
}: {
  locale: Locale;
  /** iframe'in `title` özniteliği — ekran okuyucular bunu duyurur. */
  title: string;
  linkLabel: string;
  height?: number;
}) {
  return (
    <div>
      <div
        className="overflow-hidden rounded-lg border border-gold-500/30 bg-noir-800"
        style={{ height }}
      >
        <iframe
          src={buildMapEmbedUrl(locale)}
          width="100%"
          height={height}
          style={{ border: 0 }}
          allowFullScreen
          /* Harita görünür alana girmeden yüklenirse sayfanın en pahalı
             parçası hâline gelir. */
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title={title}
          className="block size-full"
        />
      </div>

      <a
        href={MAP_LINK_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="group mt-4 inline-flex items-center gap-2 text-sm text-gold-400 transition-colors hover:text-gold-300"
      >
        {linkLabel}
        <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" />
      </a>
    </div>
  );
}
