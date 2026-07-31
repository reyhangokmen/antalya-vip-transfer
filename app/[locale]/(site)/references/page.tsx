import type { Metadata } from "next";

import {
  PlaceholderPage,
  buildPlaceholderMetadata,
} from "@/components/ui/PlaceholderPage";

/**
 * Yer tutucu sayfa (/de/referenzen, /tr/referanslarimiz, /en/references).
 * Ayrıntılar için bkz. app/[locale]/hotels/page.tsx.
 */
type PageParams = { params: Promise<{ locale: string }> };

export async function generateMetadata({
  params,
}: PageParams): Promise<Metadata> {
  const { locale } = await params;
  return buildPlaceholderMetadata(locale, "references");
}

export default async function ReferencesPage({ params }: PageParams) {
  const { locale } = await params;
  return <PlaceholderPage locale={locale} routeKey="references" />;
}
