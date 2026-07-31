import { CONTACT, PHONE_NUMBERS } from "@/data/site";
import { MailIcon, MapPinIcon, PhoneIcon } from "@/components/ui/Icons";
import { MapEmbed } from "@/components/ui/MapEmbed";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/messages/tr";

/**
 * İLETİŞİM BİLGİLERİ — SOL SÜTUN.
 *
 * Veri data/site.ts'ten gelir; Footer da AYNI kaynağı okur. Numara veya adres
 * değişince tek dosya güncellenir.
 *
 * Telefonlar `tel:`, e-posta `mailto:` linkidir — mobilde tek dokunuşla
 * arama/mail açılır, iletişim sayfasının asıl işi budur.
 */
export function ContactInfo({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const contact = dict.contact;

  return (
    <div className="flex flex-col gap-8">
      {/* --- Adres ------------------------------------------------------- */}
      <InfoBlock icon={<MapPinIcon className="size-5" />} title={contact.addressHeading}>
        <p className="text-base leading-relaxed text-cream-300">
          {CONTACT.fullAddress}
        </p>
      </InfoBlock>

      {/* --- E-posta ----------------------------------------------------- */}
      <InfoBlock icon={<MailIcon className="size-5" />} title={contact.emailHeading}>
        <a
          href={`mailto:${CONTACT.email}`}
          className="text-base break-all text-gold-400 underline-offset-4 transition-colors hover:text-gold-300 hover:underline"
        >
          {CONTACT.email}
        </a>
      </InfoBlock>

      {/* --- Telefonlar --------------------------------------------------- */}
      <InfoBlock icon={<PhoneIcon className="size-5" />} title={contact.phoneHeading}>
        <ul className="flex flex-col gap-3">
          {PHONE_NUMBERS.map((phone) => (
            <li key={phone.e164}>
              <p className="text-xs tracking-wider text-cream-500 uppercase">
                {dict.footer.phoneLabels[phone.labelKey]}
              </p>
              <a
                href={`tel:${phone.e164}`}
                className="text-base whitespace-nowrap text-cream-100 transition-colors hover:text-gold-400"
              >
                {phone.display}
              </a>
            </li>
          ))}
        </ul>
      </InfoBlock>

      {/* --- Harita ------------------------------------------------------- */}
      <div>
        <h2 className="font-display text-lg text-cream-50">
          {dict.footer.locationHeading}
        </h2>
        <div aria-hidden="true" className="mt-2 h-px w-12 rule-gold" />

        <div className="mt-5">
          {/* Footer ile AYNI bileşen — iki yerde ayrı iframe tutulmuyor. */}
          <MapEmbed
            locale={locale}
            title={dict.footer.mapTitle}
            linkLabel={dict.footer.openInMaps}
            /* İletişim sayfasında harita ana içeriktir, Footer'dakinden
               yüksek gösterilir. */
            height={300}
          />
        </div>
      </div>
    </div>
  );
}

function InfoBlock({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-4">
      <span
        aria-hidden="true"
        className="mt-1 flex size-10 shrink-0 items-center justify-center rounded-full border border-gold-600/40 bg-gold-500/10 text-gold-400"
      >
        {icon}
      </span>

      <div className="min-w-0">
        <h2 className="font-display text-lg text-cream-50">{title}</h2>
        <div className="mt-2">{children}</div>
      </div>
    </div>
  );
}
