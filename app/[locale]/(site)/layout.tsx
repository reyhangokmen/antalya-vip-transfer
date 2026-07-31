import { notFound } from "next/navigation";

import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { hasLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

/**
 * TANITIM SAYFALARININ KABUĞU: Header + <main> + Footer.
 *
 * (site) parantezli bir route grubudur, URL'e segment EKLEMEZ — adresler
 * /tr, /tr/hotels, /tr/hakkimizda olarak kalır.
 *
 * Neden kök layout'ta değil? Gruplar kendi kabuklarını taşısın diye. Bugün
 * (site) ve (booking) kabukları aynı üçlüyü (Header + main + Footer) kuruyor
 * ama ayrı durmaları, birinin yapısını diğerini etkilemeden değiştirebilmeyi
 * sağlıyor — rezervasyon sayfası bir dönem bilerek Header'sız çalıştı.
 */
export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();

  const dict = await getDictionary(locale);

  return (
    <>
      {/* Klavye kullanıcıları menüyü atlayıp doğrudan içeriğe geçebilsin. */}
      <a
        href="#icerik"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-100 focus:rounded-sm focus:bg-gold-500 focus:px-4 focus:py-2 focus:text-noir-950"
      >
        {dict.a11y.skipToContent}
      </a>

      {/* Header bir client bileşeni: sözlüğün TAMAMI değil, yalnızca
          ihtiyaç duyduğu bölümleri gönderiliyor — geri kalanı tarayıcıya
          hiç inmiyor. */}
      <Header
        locale={locale}
        nav={dict.nav}
        a11y={dict.a11y}
        account={dict.account}
      />

      <main id="icerik">{children}</main>

      <Footer locale={locale} dict={dict} />
    </>
  );
}
