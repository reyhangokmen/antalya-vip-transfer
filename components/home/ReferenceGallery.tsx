"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { CloseIcon } from "@/components/ui/Icons";
import type { Locale } from "@/lib/i18n/config";
import type { ReferenceImage } from "@/data/references";

/**
 * REFERANS GALERİSİ + LIGHTBOX.
 *
 * Client bileşenidir çünkü bir kareye tıklandığında büyütülmüş görünümü
 * (lightbox) açıp kapatır. Yeni bir kütüphane eklenmedi: ihtiyaç duyulan
 * "tıkla–büyüt–kapat" davranışı React state ile birkaç satırda karşılanıyor.
 *
 * IZGARA: Kareler `aspect-square` içinde `object-cover` ile kırpılır. Kare
 * seçilmesinin sebebi kaynakların karışık oranlı olması (dikey telefon
 * fotoğrafları ve yatay kareler bir arada): kare kırpma her iki yönü de
 * merkezden alır, böylece tüm kutular aynı boyutta ve hiçbiri esnemiş
 * görünmez. Dikey karelerdeki siyah bantlar da bu sayede kırpılıp gider.
 */
export function ReferenceGallery({
  locale,
  images,
  closeLabel,
}: {
  locale: Locale;
  images: readonly ReferenceImage[];
  /** Lightbox kapatma butonunun erişilebilirlik etiketi. */
  closeLabel: string;
}) {
  /** Açık olan karenin dizideki sırası; kapalıysa null. */
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const isOpen = openIndex !== null;
  const active = isOpen ? images[openIndex] : null;

  // Lightbox açıkken Esc ile kapat ve arka planın kaymasını engelle.
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenIndex(null);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  return (
    <>
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {images.map((image, index) => (
          <li key={image.id}>
            <button
              type="button"
              onClick={() => setOpenIndex(index)}
              className="group relative block aspect-square w-full overflow-hidden rounded-sm border border-noir-700 bg-noir-800 transition-colors hover:border-gold-600/60"
            >
              <Image
                src={image.src}
                alt={image.alt[locale]}
                fill
                sizes="(min-width: 1024px) 16rem, (min-width: 768px) 30vw, 45vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </button>
          </li>
        ))}
      </ul>

      {/* --- Lightbox ------------------------------------------------------- */}
      {active ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={active.alt[locale]}
          /* Karartılmış zemine tıklamak da kapatır — büyütülmüş görselden
             çıkmanın en beklenen yolu. */
          onClick={() => setOpenIndex(null)}
          className="fixed inset-0 z-100 flex items-center justify-center bg-noir-950/95 p-4 backdrop-blur-sm sm:p-8"
        >
          <button
            type="button"
            onClick={() => setOpenIndex(null)}
            aria-label={closeLabel}
            autoFocus
            className="absolute top-4 right-4 flex size-11 items-center justify-center rounded-sm border border-noir-600 text-cream-100 transition-colors hover:border-gold-600 hover:text-gold-400 sm:top-6 sm:right-6"
          >
            <CloseIcon className="size-6" />
          </button>

          {/* Görselin kendisine tıklamak kapatmasın. */}
          <figure
            onClick={(event) => event.stopPropagation()}
            className="relative flex max-h-full w-full max-w-4xl flex-col items-center gap-4"
          >
            <Image
              src={active.src}
              alt={active.alt[locale]}
              width={1200}
              height={1200}
              sizes="(min-width: 640px) 56rem, 92vw"
              /* `h-auto max-h-[80svh] w-auto`: görsel kendi oranını korur ve
                 hiçbir zaman ekrandan taşmaz — dikey ve yatay kareler aynı
                 kurala uyar. */
              className="h-auto max-h-[80svh] w-auto rounded-sm object-contain"
            />

            <figcaption className="max-w-2xl text-center text-sm text-cream-300">
              {active.alt[locale]}
            </figcaption>
          </figure>
        </div>
      ) : null}
    </>
  );
}
