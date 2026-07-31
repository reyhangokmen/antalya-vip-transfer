import { notFound } from "next/navigation";

import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { hasLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

/**
 * REZERVASYON SAYFASININ KABUĞU: Header + <main> + Footer.
 *
 * TASARIM DEĞİŞİKLİĞİ NOTU: Bu sayfa başlangıçta bilerek HEADER'SIZ kurulmuştu
 * ("tek işe odaklanan sade sayfa"). Uygulamada bunun bedeli ağır çıktı:
 * ziyaretçi rezervasyonun ortasında fikir değiştirdiğinde siteye dönmenin
 * hiçbir yolu kalmıyordu — çıkış yalnızca tarayıcı geri tuşuydu. Menüsüz bir
 * sayfa "odaklanma" değil "kapana kısılma" hissi veriyor.
 *
 * Artık ziyaretçi sihirbazın HANGİ ADIMINDA olursa olsun menüye, dil
 * seçicisine ve hesap menüsüne erişebilir.
 */
export default async function BookingLayout({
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
      {/* Klavye kullanıcısı menüyü atlayıp doğrudan forma inebilsin. */}
      <a
        href="#icerik"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-100 focus:rounded-sm focus:bg-gold-500 focus:px-4 focus:py-2 focus:text-noir-950"
      >
        {dict.a11y.skipToContent}
      </a>

      {/* Header bir client bileşeni: sözlüğün yalnızca ihtiyaç duyduğu
          bölümleri gönderiliyor. */}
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
