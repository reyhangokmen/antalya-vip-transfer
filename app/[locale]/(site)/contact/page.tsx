import type { Metadata } from "next";

import {
  PlaceholderPage,
  buildPlaceholderMetadata,
} from "@/components/ui/PlaceholderPage";

/**
 * Yer tutucu sayfa (/de/kontakt, /tr/iletisim, /en/contact).
 * Ayrıntılar için bkz. app/[locale]/hotels/page.tsx.
 */
type PageParams = { params: Promise<{ locale: string }> };

export async function generateMetadata({
  params,
}: PageParams): Promise<Metadata> {
  const { locale } = await params;
  return buildPlaceholderMetadata(locale, "contact");
}

export default async function ContactPage({ params }: PageParams) {
  const { locale } = await params;
  return <PlaceholderPage locale={locale} routeKey="contact" />;
}
