import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/home/SectionHeading";
import type { Dictionary } from "@/messages/tr";

/**
 * Araç tanıtım videosu.
 *
 * `autoPlay` + `muted` + `playsInline` üçlüsü zorunludur: tarayıcılar sesli
 * otomatik oynatmayı engeller, `playsInline` olmadan iOS videoyu tam ekrana
 * açar. `loop` ile kısa klip kesintisiz döner.
 *
 * Dosya kendi sunucumuzdan servis edilir (public/videos/). Yol "/videos/..."
 * ile başlar, "/public/videos/..." DEĞİL: Next.js `public` klasörünü sitenin
 * kök dizini sayar.
 */
const VIDEO_SRC = "/videos/arac-tanitim.mp4";

export function AboutVideo({ dict }: { dict: Dictionary }) {
  const video = dict.about.video;

  return (
    <section aria-labelledby="video-basligi" className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="video-basligi"
          eyebrow={video.eyebrow}
          title={video.title}
          description={video.description}
        />

        <Reveal className="mt-12">
          <div className="overflow-hidden rounded-lg border border-gold-500/30 bg-noir-900">
            <video
              autoPlay
              muted
              loop
              playsInline
              /* Dekoratif bir tanıtım klibi: kontrol çubuğu göstermiyoruz,
                 bu yüzden ekran okuyucular için de gizleniyor. */
              aria-hidden="true"
              className="block w-full"
            >
              <source src={VIDEO_SRC} type="video/mp4" />
              {video.fallback}
            </video>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
