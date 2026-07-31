"use client";

import { useEffect, useRef, useState } from "react";

import {
  ABOUT_STATS,
  COUNTER_DURATION_MS,
  COUNTER_TICK_MS,
} from "@/data/aboutStats";
import { formatNumber } from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/messages/tr";

/**
 * İSTATİSTİK SAYAÇLARI.
 *
 * Davranış:
 *   • Animasyon sayfa yüklenince DEĞİL, bölüm görünür alana girince başlar
 *     (IntersectionObserver).
 *   • YALNIZCA BİR KEZ çalışır: kullanıcı aşağı-yukarı gezinip geri dönerse
 *     sayaçlar 0'dan başlamaz, son değerinde kalır. Bunu `observer.disconnect()`
 *     ve tek yönlü `started` bayrağı garanti eder.
 *   • Süre ~1,8 sn; güncellemeler ~25 ms'de bir (bkz. data/aboutStats.ts).
 *
 * "+" işareti sayının parçası değildir: animasyon yalnızca rakamı sayar,
 * son ek her zaman statik olarak yanında durur.
 */
export function AboutStats({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const stats = dict.about.stats;
  const sectionRef = useRef<HTMLElement>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const element = sectionRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setStarted(true);
        // Tek seferlik: bir daha tetiklenmesin.
        observer.disconnect();
      },
      { threshold: 0.3 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="istatistik-basligi"
      className="border-y border-noir-800 bg-noir-900 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="eyebrow text-center">{stats.eyebrow}</p>
        <h2
          id="istatistik-basligi"
          className="mt-3 text-center font-display text-3xl text-cream-50 sm:text-4xl"
        >
          {stats.title}
        </h2>

        <ul className="mt-12 grid grid-cols-2 gap-8 lg:grid-cols-4">
          {ABOUT_STATS.map((stat) => (
            <li key={stat.key} className="text-center">
              <p className="font-display text-4xl text-gold-400 sm:text-5xl">
                <CountUp
                  target={stat.value}
                  locale={locale}
                  started={started}
                />
                {/* Statik son ek — animasyona dahil değil. */}
                <span aria-hidden="true">{stat.suffix}</span>
              </p>

              <p className="mt-3 text-sm leading-snug text-cream-300 text-balance">
                {stats.labels[stat.key]}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * 0'dan hedefe sayan rakam.
 *
 * `requestAnimationFrame` ile ilerler ama ekrana yazma COUNTER_TICK_MS'ten
 * sık yapılmaz: 60 fps'te her karede güncellemek 1000 gibi sayılarda gözü
 * yoran bir titreşim üretiyor. Yumuşak bitiş için ease-out uygulanır.
 *
 * Animasyon çalışmadan önce de hedef değer DOM'dadır (`started` false iken
 * 0 değil, hedef gösterilir) — böylece JavaScript hiç çalışmasa bile
 * ziyaretçi ve arama motoru gerçek rakamı görür.
 */
function CountUp({
  target,
  locale,
  started,
}: {
  target: number;
  locale: Locale;
  started: boolean;
}) {
  const [value, setValue] = useState<number | null>(null);

  useEffect(() => {
    if (!started) return;

    let frame = 0;
    let lastPaint = 0;
    const startedAt = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startedAt;
      const progress = Math.min(elapsed / COUNTER_DURATION_MS, 1);
      // ease-out cubic: hızlı başlar, hedefe yaklaşırken yavaşlar.
      const eased = 1 - Math.pow(1 - progress, 3);

      if (progress === 1 || now - lastPaint >= COUNTER_TICK_MS) {
        lastPaint = now;
        setValue(Math.round(eased * target));
      }

      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [started, target]);

  // `value === null`: animasyon hiç başlamadı → hedef değeri göster.
  return <>{formatNumber(value ?? target, locale)}</>;
}
