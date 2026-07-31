import type { MetadataRoute } from "next";

import { SITE_URL } from "@/data/site";

/**
 * /robots.txt
 *
 * Halka açık pazarlama sayfaları taranabilir; portal (panel + auth) tarafı
 * tamamen kapalıdır.
 *
 * ÖNEMLİ: robots.txt bir GÜVENLİK katmanı DEĞİLDİR — yalnızca iyi niyetli
 * tarayıcılara yol gösterir. Gerçek erişim kontrolü proxy.ts ve
 * lib/auth/session.ts içindeki rol kontrolleriyle sağlanır.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        // Paneller
        "/admin",
        "/super-admin",
        "/customer",
        "/dashboard",
        // Çalışan giriş kapısı
        "/login",
        "/register",
        "/forgot-password",
        "/reset-password",
        // Yetkisiz erişim sayfası ve API uçları
        "/403",
        "/api/",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
