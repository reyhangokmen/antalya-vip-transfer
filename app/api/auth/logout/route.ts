import { apiSuccess } from "@/lib/api";
import { destroySession } from "@/lib/auth/session";

/**
 * POST /api/auth/logout — oturumu sonlandırır.
 *
 * GET değil POST kullanılmasının sebebi: bir <img> veya link üzerinden
 * tetiklenebilen GET isteği, kullanıcıyı istemsizce çıkış yaptırmak için
 * kullanılabilirdi (CSRF).
 */
export async function POST() {
  await destroySession();
  return apiSuccess("Çıkış yapıldı.");
}
