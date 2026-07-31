import "server-only";

import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/messages/tr";

/**
 * Sözlük yükleyici.
 *
 * Dinamik import kullanılır: bir istek yalnızca kendi dilinin sözlüğünü
 * yükler, üçü birden paketlenmez.
 *
 * `server-only` işareti bu modülün yanlışlıkla bir client bileşenine
 * import edilmesini DERLEME ZAMANINDA engeller. Metinlerin tarayıcıya
 * gitmesi gereken yerlerde (Header, hızlı rezervasyon widget'ı) sözlüğün
 * ilgili PARÇASI prop olarak geçirilir — hepsi değil.
 */
const loaders: Record<Locale, () => Promise<Dictionary>> = {
  de: () => import("@/messages/de").then((module) => module.default),
  tr: () => import("@/messages/tr").then((module) => module.default),
  en: () => import("@/messages/en").then((module) => module.default),
};

export async function getDictionary(locale: Locale): Promise<Dictionary> {
  return loaders[locale]();
}

export type { Dictionary };
