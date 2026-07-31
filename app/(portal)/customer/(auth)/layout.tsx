import type { Metadata } from "next";

import { AuthShell } from "@/components/ui/AuthShell";

/**
 * Müşteri giriş kapısı arama motorlarında listelenmemelidir.
 * Gerekçe için bkz. app/(auth)/layout.tsx.
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/**
 * MÜŞTERİ auth sayfalarının ortak kabuğu.
 *
 * (auth) route grubu URL'e segment eklemez; adresler /customer/login,
 * /customer/register, /customer/forgot-password ve /customer/reset-password
 * olarak kalır.
 *
 * Çalışan tarafıyla AYNI görsel kabuğu (AuthShell) kullanır — sadece metinler
 * müşteriye dönük, sıcak bir dille yazılmıştır.
 */
export default function CustomerAuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AuthShell>{children}</AuthShell>;
}
