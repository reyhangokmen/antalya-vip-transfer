/**
 * Ortam değişkenlerine güvenli erişim.
 *
 * Sırlar (DATABASE_URL, RESEND_API_KEY, NEXTAUTH_SECRET) ASLA koda gömülmez;
 * yalnızca process.env üzerinden okunur. Eksik bir değişken varsa uygulama
 * sessizce yanlış davranmak yerine anlaşılır bir hata ile durur.
 */

/** Zorunlu bir sunucu tarafı ortam değişkenini okur, yoksa hata fırlatır. */
export function requireEnv(name: string): string {
  const value = process.env[name];

  if (!value || value.trim() === "") {
    throw new Error(
      `Ortam değişkeni eksik: ${name}. Proje kökündeki .env dosyasını kontrol edin (.env.example şablonuna bakabilirsiniz).`,
    );
  }

  return value.trim();
}

/** Opsiyonel bir ortam değişkenini, yoksa verilen varsayılanla birlikte okur. */
export function optionalEnv(name: string, fallback: string): string {
  const value = process.env[name];
  return value && value.trim() !== "" ? value.trim() : fallback;
}

/**
 * Şifre sıfırlama linklerinin üretileceği taban adres (sonda "/" olmadan).
 * Örn: https://panel.antalyaprivatviptransfer.de
 */
export function getAppUrl(): string {
  return optionalEnv("NEXT_PUBLIC_APP_URL", "http://localhost:3000").replace(
    /\/+$/,
    "",
  );
}
