import { NextResponse } from "next/server";

import { getSession, homePathFor } from "@/lib/auth/session";

/**
 * GET /api/auth/session — açık oturumun ÖZETİ.
 *
 * NEDEN VAR?
 * Header'daki hesap menüsü oturumu bilmek zorunda. Bunu sunucu bileşeninde
 * `getSession()` ile okumak, `cookies()` kullanıldığı için TÜM halka açık
 * sayfaları statik üretimden çıkarırdı — tanıtım sitesinin en büyük
 * kazancını kaybederdik. Bu yüzden sayfalar statik kalıyor, menü oturumu
 * yüklendikten sonra bu uçtan öğreniyor.
 *
 * NE DÖNER?
 * Yalnızca e-posta, rol ve panel adresi. Token, kullanıcı kimliği veya başka
 * hiçbir alan DÖNMEZ — bu uç sadece "menüde ne göstereyim" sorusunu cevaplar.
 *
 * Oturum yoksa 200 + `{ session: null }` döner (401 değil): oturumsuz olmak
 * bir hata durumu değil, beklenen bir durumdur.
 */
export async function GET() {
  const session = await getSession();

  const response = NextResponse.json({
    session: session
      ? {
          email: session.email,
          role: session.role,
          homePath: homePathFor(session.role),
        }
      : null,
  });

  // Oturum durumu kullanıcıya özeldir; hiçbir katmanda önbelleklenmemeli.
  response.headers.set("Cache-Control", "no-store, private");

  return response;
}
