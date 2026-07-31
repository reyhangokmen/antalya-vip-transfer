import { SITE_NAME } from "@/data/site";
import { INSTAGRAM_GRADIENT_ID, SOCIAL_PLATFORMS } from "@/data/socialLinks";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/home/SectionHeading";
import type { Dictionary } from "@/messages/tr";

/**
 * Sosyal medya ve değerlendirme platformlarına yönlendiren logo kartları.
 *
 * Başlık bloğu, sayfadaki diğer bölümlerle (Hizmetler, Referanslar, Fiyatlar,
 * Blog) AYNI `SectionHeading` bileşenini kullanır — font, boyut, renk ve
 * boşluklar tek yerden yönetilir.
 *
 * Kartlar koyu zemin üzerinde BEYAZ durur: marka logoları kendi renkleriyle
 * ancak açık bir zeminde doğru görünür (Tripadvisor yeşili ve Google'ın dört
 * rengi siyah üzerinde hem okunmaz hem marka kılavuzlarına aykırı olur).
 *
 * Dış bağlantılar `target="_blank"` + `rel="noopener noreferrer"` ile açılır:
 * `noopener` yeni sekmenin `window.opener` üzerinden bu sayfayı manipüle
 * etmesini engeller.
 */
export function SocialProofSection({ dict }: { dict: Dictionary }) {
  const social = dict.social;

  return (
    <section
      aria-labelledby="sosyal-medya-basligi"
      className="border-t border-noir-800 bg-noir-900 py-20 sm:py-28"
    >
      {/* Instagram'ın gradyan tanımı — görünmez, yalnızca logo referans verir.
          Simple Icons logoları tek renklidir; Instagram markası ise gradyanla
          tanınır, bu yüzden ikona `fill="url(#…)"` veriyoruz. */}
      <svg aria-hidden="true" focusable="false" className="absolute size-0">
        <defs>
          <linearGradient
            id={INSTAGRAM_GRADIENT_ID}
            x1="0%"
            y1="100%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="#FDCB52" />
            <stop offset="25%" stopColor="#F58529" />
            <stop offset="55%" stopColor="#DD2A7B" />
            <stop offset="80%" stopColor="#8134AF" />
            <stop offset="100%" stopColor="#515BD4" />
          </linearGradient>
        </defs>
      </svg>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="sosyal-medya-basligi"
          /* Marka adı çevrilmez. Sözlükten değil buradan gelmesinin sebebi
             Türkçe büyük harf kuralı: <html lang="tr"> altında CSS
             `text-transform: uppercase`, "Exclusive" kelimesini "EXCLUSİVE"
             yapardı. Zaten büyük harfli gönderince bu sorun oluşmuyor. */
          eyebrow={SITE_NAME.toUpperCase()}
          title={social.title}
          description={social.description}
        />

        {/* `min-w-0` şart: grid sütunları varsayılan olarak içeriğin en dar
            genişliğinin altına inemez, bu yüzden en uzun kelimeye ("Instagram")
            sahip kart diğerlerinden geniş kalırdı. */}
        <ul className="mx-auto mt-14 grid max-w-4xl grid-cols-1 gap-6 sm:grid-cols-3">
          {SOCIAL_PLATFORMS.map((platform, index) => {
            const Icon = platform.icon;

            return (
              <Reveal
                as="li"
                key={platform.key}
                delay={index * 90}
                className="min-w-0"
              >
                <a
                  href={platform.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.ariaLabels[platform.key]}
                  className="flex h-full items-center justify-center gap-4 rounded-2xl bg-white px-6 py-6 shadow-md transition-transform duration-300 hover:scale-105 hover:shadow-lg focus-visible:scale-105"
                >
                  <Icon
                    className="size-12 shrink-0"
                    aria-hidden="true"
                    {...platform.iconProps}
                  />

                  <span className="text-lg font-medium text-neutral-900">
                    {platform.name}
                  </span>
                </a>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
