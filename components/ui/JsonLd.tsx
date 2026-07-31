/**
 * JSON-LD yapısal verisini <script type="application/ld+json"> olarak basar.
 *
 * `next/script` KULLANILMAZ: JSON-LD çalıştırılabilir kod değil, veridir;
 * Next.js dokümantasyonu bu durumda düz <script> etiketini önerir.
 *
 * Güvenlik: JSON.stringify XSS'e karşı temizlik yapmaz. Payload içindeki
 * "<" karakterini unicode karşılığına çevirerek script etiketinin erken
 * kapanmasını (</script> enjeksiyonu) engelliyoruz.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
