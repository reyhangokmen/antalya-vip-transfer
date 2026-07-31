import { FAQ_ITEMS } from "@/data/faq";
import { Accordion } from "@/components/ui/Accordion";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/home/SectionHeading";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/messages/tr";

/**
 * Sıkça sorulan sorular.
 *
 * Sorular data/faq.ts'ten gelir; buraya soru eklemek için bileşene
 * dokunmak gerekmez. Açılır-kapanır davranış components/ui/Accordion.tsx
 * içindedir (client bileşeni); bu bölüm sunucuda render edilir ve yalnızca
 * seçili dilin metinlerini aşağı geçirir.
 */
export function AboutFAQ({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const faq = dict.about.faq;

  const items = FAQ_ITEMS.map((item) => ({
    id: item.id,
    question: item.question[locale],
    answer: item.answer[locale],
  }));

  return (
    <section
      aria-labelledby="sss-basligi"
      className="border-t border-noir-800 bg-noir-900 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="sss-basligi"
          eyebrow={faq.eyebrow}
          title={faq.title}
          description={faq.description}
        />

        <Reveal className="mt-12">
          <Accordion items={items} />
        </Reveal>
      </div>
    </section>
  );
}
