"use client";

import { useId, useState } from "react";

import { ChevronDownIcon } from "@/components/ui/Icons";

/**
 * AÇILIR-KAPANIR LİSTE (accordion).
 *
 * Projede shadcn/ui kurulu değil ve Radix gibi bir bağımlılık yok; bu bileşen
 * ihtiyaç duyulan davranışı ~60 satırda karşılıyor.
 *
 * DAVRANIŞ: Aynı anda YALNIZCA BİR başlık açık kalır. Sık sorulan sorularda
 * bu, listenin uzayıp kullanıcıyı kaybettirmemesi için tercih edilen düzendir.
 *
 * ANİMASYON: Yükseklik `grid-template-rows: 0fr → 1fr` geçişiyle
 * animasyonlanır. Klasik `max-height` numarasının aksine gerçek içerik
 * yüksekliğini bildiği için uzun cevaplarda ne kesilme ne de bekleme olur.
 * (Next.js 16'nın hedeflediği tarayıcıların tamamı destekliyor.)
 *
 * ERİŞİLEBİLİRLİK: Başlıklar gerçek `<button>`, panelle `aria-controls` ve
 * `aria-expanded` üzerinden bağlı; kapalı panel `hidden` DEĞİL, yalnızca
 * görsel olarak sıfır yükseklikte — bu yüzden `inert` ile klavye ve ekran
 * okuyucudan da çıkarılır.
 */

export type AccordionItem = {
  id: string;
  question: string;
  answer: string;
};

export function Accordion({ items }: { items: readonly AccordionItem[] }) {
  const baseId = useId();
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => {
        const isOpen = openId === item.id;
        const panelId = `${baseId}-${item.id}-panel`;
        const buttonId = `${baseId}-${item.id}-button`;

        return (
          <li
            key={item.id}
            className={`overflow-hidden rounded-sm border transition-colors ${
              isOpen
                ? "border-gold-600/60 bg-noir-850"
                : "border-noir-700 bg-noir-900 hover:border-gold-600/40"
            }`}
          >
            <h3>
              <button
                type="button"
                id={buttonId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
              >
                <span
                  className={`text-base transition-colors ${
                    isOpen ? "text-gold-400" : "text-cream-100"
                  }`}
                >
                  {item.question}
                </span>

                <ChevronDownIcon
                  aria-hidden="true"
                  className={`size-5 shrink-0 text-gold-500 transition-transform duration-300 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
            </h3>

            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              inert={!isOpen}
              className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              {/* `min-h-0` şart: grid öğesi varsayılan olarak içeriğinden
                  daha kısa olamaz ve 0fr satırı çalışmazdı. */}
              <div className="min-h-0">
                <p className="px-5 pb-5 text-sm leading-relaxed text-cream-300 sm:px-6 sm:pb-6">
                  {item.answer}
                </p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
