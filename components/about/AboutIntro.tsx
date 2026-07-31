import { Reveal } from "@/components/ui/Reveal";
import type { Dictionary } from "@/messages/tr";

/**
 * Hakkımızda sayfasının ana metni — üç paragraf.
 *
 * Ayrı bir bileşen olmasının sebebi sayfanın okunabilirliği: metin uzun ve
 * page.tsx'i şişirmesin.
 */
export function AboutIntro({ dict }: { dict: Dictionary }) {
  const intro = dict.about.intro;

  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col gap-6 text-base leading-relaxed text-cream-300 text-pretty sm:text-lg">
          {/* İlk paragrafın açılışı bilinçli olarak daha aydınlık: sayfaya
              giren gözün ilk tutunduğu yer burası. */}
          <p className="text-cream-100">{intro.p1}</p>
          <p>{intro.p2}</p>
          <p>{intro.p3}</p>
        </Reveal>
      </div>
    </section>
  );
}
