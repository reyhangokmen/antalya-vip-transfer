"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { ArrowRightIcon } from "@/components/ui/Icons";

/**
 * YATAY KAYDIRILABİLİR ŞERİT + NAVİGASYON OKLARI.
 *
 * Kaydırma NATIVE'dir: `overflow-x-auto` + CSS scroll-snap. Ekstra kütüphane
 * yok, dokunmatik cihazlarda parmakla kaydırma ve fare tekerleği kendiliğinden
 * çalışır. Oklar yalnızca bir kolaylık katmanıdır.
 *
 * Bileşen kartların KENDİSİNİ bilmez — `children` olarak alır. Bu sayede
 * kartlar SUNUCUDA render edilmeye devam eder (görseller, metinler tarayıcıya
 * JS olarak inmez) ve bileşen başka şeritlerde de kullanılabilir (örn.
 * ileride referans galerisi).
 *
 * ERİŞİLEBİLİRLİK: Şeride `tabIndex={0}` ve `role="group"` verilir; klavye
 * kullanıcısı ok tuşlarıyla kaydırabilir. Ok butonları ise yalnızca fareyle
 * çalışanlar için bir kısayol, tek erişim yolu değil.
 */
export function HorizontalScrollArrows({
  children,
  labels,
  className = "",
  as: Scroller = "div",
}: {
  children: React.ReactNode;
  labels: {
    /** Şeridin ekran okuyucu etiketi. */
    region: string;
    previous: string;
    next: string;
  };
  className?: string;
  /**
   * Şeridin HTML etiketi. İçerik gerçekten bir listeyse `ul` verin —
   * `li` çocukları geçerli bir liste içinde olmalıdır.
   */
  as?: "div" | "ul";
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  /**
   * Okların etkin olup olmadığını hesaplar.
   *
   * 1 piksellik tolerans şart: tarayıcılar `scrollLeft` değerini kesirli
   * döndürebiliyor ve tam sona gelindiğinde `scrollLeft + clientWidth`
   * `scrollWidth`'e birkaç ondalık kalabiliyor — toleranssız karşılaştırmada
   * sağ ok hiç kapanmazdı.
   */
  const updateArrows = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;

    setCanScrollLeft(el.scrollLeft > 1);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    updateArrows();

    // Pencere yeniden boyutlandığında kart genişlikleri değişir; ok
    // durumları da değişmeli.
    const observer = new ResizeObserver(updateArrows);
    observer.observe(el);

    return () => observer.disconnect();
  }, [updateArrows]);

  /** Bir kart genişliği kadar kaydırır. */
  function scrollByCard(direction: -1 | 1) {
    const el = scrollerRef.current;
    if (!el) return;

    // İlk kartın gerçek genişliği + aradaki boşluk. Sabit bir piksel değeri
    // yazmak, kırılım noktalarında yanlış mesafe verirdi.
    const firstCard = el.firstElementChild as HTMLElement | null;
    const step = firstCard
      ? firstCard.getBoundingClientRect().width + 24
      : el.clientWidth * 0.8;

    el.scrollBy({ left: direction * step, behavior: "smooth" });
  }

  return (
    <div className={`relative ${className}`}>
      <Scroller
        ref={scrollerRef as React.Ref<never>}
        onScroll={updateArrows}
        role="group"
        aria-label={labels.region}
        tabIndex={0}
        /*
         * `snap-mandatory` yerine `snap-proximity` DEĞİL, mandatory tercih
         * edildi: kartlar hep hizalı dursun. `pb-2` odak halkasının
         * kırpılmasını engeller.
         */
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-2 scrollbar-hide"
      >
        {children}
      </Scroller>

      {/* Oklar yalnızca masaüstünde: dokunmatik cihazda parmakla kaydırma
          zaten doğal ve oklar ekranda yer kaplıyor. */}
      <ArrowButton
        side="left"
        label={labels.previous}
        disabled={!canScrollLeft}
        onClick={() => scrollByCard(-1)}
      />
      <ArrowButton
        side="right"
        label={labels.next}
        disabled={!canScrollRight}
        onClick={() => scrollByCard(1)}
      />
    </div>
  );
}

function ArrowButton({
  side,
  label,
  disabled,
  onClick,
}: {
  side: "left" | "right";
  label: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={`absolute top-1/2 z-10 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-gold-500 text-noir-950 shadow-lg transition-all hover:bg-gold-400 disabled:pointer-events-none disabled:opacity-0 md:flex ${
        side === "left" ? "-left-4 lg:-left-5" : "-right-4 lg:-right-5"
      }`}
    >
      <ArrowRightIcon
        className={`size-5 ${side === "left" ? "rotate-180" : ""}`}
      />
    </button>
  );
}
