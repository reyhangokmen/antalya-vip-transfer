import type { ApiResponse } from "@/lib/api-types";

/**
 * Auth formlarının kullandığı ince fetch sarmalayıcısı.
 *
 * Her zaman ApiResponse şeklinde bir sonuç döndürür: ağ hatası veya
 * beklenmeyen bir cevap gövdesi durumunda bile çağıran taraf tek bir tipi
 * ele alır, try/catch tekrarına gerek kalmaz.
 */
export async function postJson(
  url: string,
  body: unknown,
): Promise<ApiResponse> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data: unknown = await response.json().catch(() => null);

    if (data && typeof data === "object" && "ok" in data) {
      return data as ApiResponse;
    }

    return {
      ok: false,
      message: "Sunucudan beklenmeyen bir cevap alındı. Lütfen tekrar deneyin.",
    };
  } catch {
    return {
      ok: false,
      message:
        "Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.",
    };
  }
}
