import { Reveal } from "@/components/ui/Reveal";

/**
 * Bölüm başlıklarının ortak kalıbı: eyebrow → h2 → altın ayraç → açıklama.
 *
 * Tek yerde toplanmasının sebebi tutarlılık: ana sayfadaki beş bölüm de aynı
 * dikey ritmi ve tipografiyi paylaşır.
 */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  /** Başlığın id'si — bölümün `aria-labelledby` bağlantısı için. */
  id,
  /**
   * Başlık etiketi. Varsayılan `h2`; sayfanın TEPESİNDE kullanılıyorsa
   * (blog liste sayfası gibi) `h1` verilir — bir sayfada tek h1 olmalı ve
   * o da sayfanın ana başlığı olmalıdır.
   */
  as: Heading = "h2",
}: {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "center" | "left";
  id?: string;
  as?: "h1" | "h2";
}) {
  const centered = align === "center";

  return (
    <Reveal className={centered ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      <p className="eyebrow">{eyebrow}</p>

      <Heading
        id={id}
        className="mt-4 font-display text-3xl leading-tight text-cream-50 text-balance sm:text-4xl lg:text-[2.75rem]"
      >
        {title}
      </Heading>

      <div
        aria-hidden="true"
        className={`mt-6 h-px w-24 rule-gold ${centered ? "mx-auto" : ""}`}
      />

      {description ? (
        <p className="mt-6 text-base leading-relaxed text-cream-300 text-pretty">
          {description}
        </p>
      ) : null}
    </Reveal>
  );
}
