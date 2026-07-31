import { Cormorant_Garamond, Inter } from "next/font/google";

/**
 * Marka tipografisi.
 *
 * Artık İKİ kök layout var (halka açık site ve portal), ikisi de aynı
 * fontları yüklemeli. next/font çağrıları modül kapsamında yapıldığı sürece
 * paylaşılan bir dosyada durabilir; Next.js her iki layout için de aynı font
 * dosyalarını tek seferde optimize eder.
 *
 *  • Cormorant Garamond — başlıklar. Klasik, ince serif; lüks otel ve özel
 *    transfer markalarının kullandığı editoryal hissi verir.
 *  • Inter — gövde ve form alanları. Küçük punto ve rakamlarda yüksek okunurluk.
 */
export const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

export const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

/** Her iki kök layout'un <html> etiketinde kullandığı sınıf listesi. */
export const FONT_CLASS_NAMES = `${cormorant.variable} ${inter.variable}`;
