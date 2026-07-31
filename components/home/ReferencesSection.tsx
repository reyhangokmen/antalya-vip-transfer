import Link from "next/link";

import { references } from "@/data/references";
import { pathFor, type Locale } from "@/lib/i18n/config";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { ReferenceGallery } from "@/components/home/ReferenceGallery";
import { SectionHeading } from "@/components/home/SectionHeading";
import type { Dictionary } from "@/messages/tr";

/**
 * Referans galerisi.
 *
 * Görseller data/references.ts'ten gelir; bu dosyada hiçbir görsel adı
 * geçmez. Yeni bir kare eklemek yalnızca o veri dosyasına bir satır eklemek
 * demektir.
 *
 * Izgara ve lightbox client tarafında çalıştığı için ayrı bir bileşende
 * (ReferenceGallery); bu bölüm sunucuda render edilir ve yalnızca seçili
 * dilin metinlerini aşağı geçirir.
 */
export function ReferencesSection({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const section = dict.references;

  return (
    <section
      aria-labelledby="referanslar-basligi"
      className="border-t border-noir-800 bg-noir-900 py-20 sm:py-28"
      id="referanslar"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="referanslar-basligi"
          eyebrow={section.eyebrow}
          title={section.title}
          description={section.description}
        />

        <Reveal className="mt-14">
          <ReferenceGallery
            locale={locale}
            images={references}
            closeLabel={section.closeLightbox}
          />
        </Reveal>

        <Reveal className="mt-14 text-center">
          <Link
            href={pathFor("references", locale)}
            className="group inline-flex items-center gap-2 rounded-sm border border-gold-600/60 px-8 py-4 text-base text-gold-400 transition-colors hover:border-gold-500 hover:bg-gold-500/10"
          >
            {section.cta}
            <ArrowRightIcon className="size-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
