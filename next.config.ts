import type { NextConfig } from "next";

import { buildLocalizedRouteRules } from "./lib/i18n/config";

/**
 * Yerelleştirilmiş adreslerin kuralları lib/i18n/config.ts'ten ÜRETİLİR;
 * burada elle liste tutulmaz. Yeni bir sayfa veya dil eklendiğinde tek
 * kaynak orasıdır.
 */
const { rewrites: localeRewrites, redirects: localeRedirects } =
  buildLocalizedRouteRules();

const nextConfig: NextConfig = {
  /**
   * COMPANY_EMAIL_DOMAIN sunucu tarafı bir değişkendir; varsayılan olarak
   * tarayıcı paketine dahil edilmez. Ancak aynı zod şemasını
   * (lib/validations/email.ts) hem client hem server tarafında kullanabilmek
   * için bu değerin build sırasında client bundle'ına da gömülmesi gerekir.
   *
   * Buradaki `env` eşlemesi sayesinde .env dosyasında TEK bir değişken
   * (COMPANY_EMAIL_DOMAIN) tutmaya devam ederiz; Next.js onu build sırasında
   * NEXT_PUBLIC_COMPANY_EMAIL_DOMAIN olarak client koduna inline eder.
   *
   * NOT: Bu değer gizli değildir (zaten kullanıcıya hata mesajında gösterilir),
   * bu yüzden client'a açılması bir güvenlik açığı oluşturmaz. DATABASE_URL veya
   * RESEND_API_KEY gibi gerçek sırlar ASLA buraya eklenmemelidir.
   */
  env: {
    NEXT_PUBLIC_COMPANY_EMAIL_DOMAIN:
      process.env.COMPANY_EMAIL_DOMAIN ?? "antalyaprivatviptransfer.de",
  },

  /**
   * GÜVENLİK BAŞLIKLARI — TÜM ADRESLER İÇİN.
   *
   * Bunlar tarayıcıya verilen TALİMATLARDIR; sunucu tarafı kontrollerin
   * yerine geçmez, onların üstüne bir katman ekler.
   *
   * • X-Frame-Options: DENY
   *     Sayfanın başka bir sitenin iframe'ine gömülmesini engeller
   *     (clickjacking). Yönetici paneli görünmez bir iframe'de açılıp
   *     kullanıcıya "durum değiştir" butonuna tıklatılamaz.
   *
   * • X-Content-Type-Options: nosniff
   *     Tarayıcının içerik türünü tahmin etmesini kapatır. Yüklenen bir
   *     dosyanın script olarak yorumlanmasını önler.
   *
   * • Referrer-Policy: strict-origin-when-cross-origin
   *     Dış sitelere yalnızca alan adı gider, tam adres değil. Şifre
   *     sıfırlama linkindeki token'ın Referer başlığıyla sızmasını önler.
   *
   * • Permissions-Policy
   *     Kamera, mikrofon ve konum API'lerini tamamen kapatır — bu site
   *     hiçbirini kullanmıyor, dolayısıyla bir XSS bile bunlara erişemez.
   *
   * NOT: Content-Security-Policy BİLEREK EKLENMEDİ. Next.js'in inline
   * script'leri nonce gerektirir; yanlış yapılandırılmış bir CSP siteyi
   * sessizce bozar. Ayrı ve ölçülerek yapılması gereken bir iş.
   */
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },

  /**
   * Ziyaretçinin gördüğü yerelleştirilmiş adresi gerçek klasöre bağlar.
   * Örn. /de/ueber-uns  →  app/[locale]/about/page.tsx
   *
   * Adres çubuğu DEĞİŞMEZ; bu bir yönlendirme değil, iç yönlendirmedir.
   */
  async rewrites() {
    return localeRewrites;
  },

  /**
   * Klasör adının doğrudan kullanıldığı adresleri (örn. /de/about)
   * yerelleştirilmiş adrese kalıcı olarak taşır. Böylece aynı içerik iki
   * adresten açılıp kopya içerik sinyali üretmez.
   */
  async redirects() {
    return localeRedirects;
  },
};

export default nextConfig;
