"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

/** Yazma durduktan sonra aramanın tetikleneceği süre (ms). */
const DEBOUNCE_MS = 300;

/**
 * Otel adı araması.
 *
 * DEBOUNCE: Her tuşta adres değiştirmek, her harfte bir sunucu render'ı
 * demek olurdu. 300 ms yazmayı bekleyip tek seferde gidiyoruz.
 *
 * `router.replace` kullanılır, `push` DEĞİL: aksi halde yazılan her kelime
 * tarayıcı geçmişine ayrı bir kayıt bırakır ve geri tuşu harf harf geri
 * sarardı.
 */
export function HotelSearchBar({ placeholder }: { placeholder: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const [value, setValue] = useState(params.get("search") ?? "");

  /**
   * Adres çubuğunun o anki hâli.
   *
   * Effect bağımlılığı olarak DİZE kullanılır: `useSearchParams()` her
   * render'da yeni bir nesne döndürür, nesneyi bağımlılık yapmak effect'i
   * boş yere yeniden kurardı.
   */
  const paramsString = params.toString();

  useEffect(() => {
    const current = new URLSearchParams(paramsString).get("search") ?? "";
    // Değer zaten adreste yazılı: gereksiz gezinme yapma.
    if (value === current) return;

    const timer = setTimeout(() => {
      const next = new URLSearchParams(paramsString);

      if (value) next.set("search", value);
      else next.delete("search");

      // Arama değişti: eski sayfa numarası artık anlamsız.
      next.delete("page");

      /*
       * `scroll: false` ŞART. Next.js App Router her gezinmede sayfayı
       * varsayılan olarak en üste kaydırır; arama kutusuna yazan kullanıcı
       * her 300 ms'de bir başa fırlar ve otel listesi ekrandan çıkar —
       * "arama çalışmıyor, oteller kayboluyor" hissi tam olarak budur.
       */
      router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [value, paramsString, pathname, router]);

  return (
    <search>
      <label className="sr-only" htmlFor="hotel-search">
        {placeholder}
      </label>
      <input
        id="hotel-search"
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-sm border border-noir-600 bg-noir-800 px-4 py-3 text-sm text-cream-50 outline-none transition-colors placeholder:text-cream-700 focus:border-gold-600"
      />
    </search>
  );
}
