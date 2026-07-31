import type { Metadata } from "next";

import { AuthShell } from "@/components/ui/AuthShell";

/**
 * Çalışan giriş kapısı arama motorlarında listelenmemelidir.
 *
 * Bu ilan kök layout'tan DEVRALINMAZ, onu EZER: app/layout.tsx artık halka
 * açık tanıtım sitesi için `index: true` diyor. Portal tarafı kendi
 * `noindex`ini burada ilan eder (ayrıca app/robots.ts ile de taramaya kapalı).
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/**
 * ÇALIŞAN auth sayfalarının ortak kabuğu.
 *
 * (auth) parantezli bir route grubudur: URL'e segment eklemez, yalnızca
 * bu dört sayfayı aynı layout altında toplar. Yani /login, /register,
 * /forgot-password ve /reset-password adresleri değişmez.
 *
 * Görsel kabuk components/ui/AuthShell.tsx içindedir ve müşteri tarafıyla
 * ORTAKTIR — iki kapı da aynı marka kimliğini paylaşır.
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AuthShell>{children}</AuthShell>;
}
