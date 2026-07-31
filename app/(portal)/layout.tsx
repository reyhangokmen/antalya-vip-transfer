import type { Metadata, Viewport } from "next";

import { FONT_CLASS_NAMES } from "@/lib/fonts";
import "../globals.css";

/**
 * PORTAL KÖK LAYOUT'U — giriş sayfaları ve paneller.
 *
 * Neden ayrı bir kök layout?
 * Halka açık site artık `app/[locale]/…` altında yaşıyor ve `<html lang>`
 * değerini ziyaretçinin diline göre belirliyor. Portal ise çok dilli değil;
 * kendi `<html lang="tr">` kökünü burada kuruyor.
 *
 * `(portal)` parantezli bir route grubudur: URL'e segment EKLEMEZ. Yani
 * /login, /admin/dashboard, /customer/login gibi TÜM portal adresleri
 * değişmeden kalır — bu klasör yalnızca dosyaları bir araya toplar.
 */
export const metadata: Metadata = {
  title: {
    default: "Antalya Privat VIP Transfer",
    template: "%s · Antalya Privat VIP Transfer",
  },
  description: "Antalya Privat VIP Transfer çalışan portalı.",
  robots: {
    // Portal arama motorlarında listelenmemeli.
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#08080a",
  colorScheme: "dark",
};

export default function PortalRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={`${FONT_CLASS_NAMES} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
