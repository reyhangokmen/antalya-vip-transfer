"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Scroll ile ekrana girdiğinde içeriği yumuşakça belirten sarmalayıcı.
 *
 * Framer Motion yerine IntersectionObserver + CSS geçişi kullanılır:
 * ek bir paket yüklenmez, JS maliyeti birkaç satırdır ve `prefers-reduced-
 * motion: reduce` tercihi globals.css içinde otomatik olarak animasyonu
 * kapatır (bkz. `@utility reveal`).
 *
 * Erişilebilirlik notu: içerik BAŞTAN DOM'dadır ve `opacity` ile gizlenir —
 * arama motorları ve ekran okuyucular her zaman tam metni görür.
 */
export function Reveal({
  children,
  className = "",
  /** Aynı bölümdeki kartları sırayla belirtmek için gecikme (ms). */
  delay = 0,
  /** Sarmalayıcının render edileceği HTML etiketi. */
  as: Tag = "div",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "li" | "section" | "article";
}) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setVisible(true);
        // Tek seferlik: göründükten sonra izlemeye gerek yok.
        observer.disconnect();
      },
      // Bölüm ekranın alt kenarını biraz geçtiğinde tetiklenir.
      { rootMargin: "0px 0px -10% 0px", threshold: 0.05 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref as React.Ref<never>}
      className={`reveal ${visible ? "reveal-visible" : ""} ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Tag>
  );
}
