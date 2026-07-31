import { SITE_NAME } from "@/data/site";
import { SectionHeading } from "@/components/home/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import type { Dictionary } from "@/messages/tr";

/**
 * Blog sayfasının üst bölümü.
 *
 * Başlık bloğu sitedeki ORTAK `SectionHeading` bileşenini kullanır — font,
 * boyut, altın ayraç ve boşluklar diğer bölümlerle birebir aynı kalsın diye.
 * Tek fark: burası sayfanın tepesi olduğu için başlık `h1` olarak render
 * edilir (SectionHeading `as` prop'uyla).
 */
export function BlogHero({ dict }: { dict: Dictionary }) {
  const labels = dict.blogPage;

  return (
    <section className="border-b border-noir-800 bg-noir-900 pt-32 pb-14 sm:pt-40">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          as="h1"
          /* Marka adı çevrilmez ve zaten büyük harfle gönderilir: <html lang="tr">
             altında CSS `uppercase`, "Exclusive" kelimesini "EXCLUSİVE" yapardı. */
          eyebrow={SITE_NAME.toUpperCase()}
          title={labels.title}
        />

        <Reveal className="mx-auto mt-8 flex max-w-3xl flex-col gap-5 text-center text-base leading-relaxed text-cream-300 text-pretty">
          <p>{labels.intro1}</p>
          <p>{labels.intro2}</p>
        </Reveal>
      </div>
    </section>
  );
}
