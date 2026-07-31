import { NextResponse } from "next/server";

import type { ApiResponse, ApiSuccess, FieldErrors } from "@/lib/api-types";

export type { ApiResponse, FieldErrors } from "@/lib/api-types";
export { toFieldErrors } from "@/lib/validations/field-errors";

/**
 * Sunucu tarafı API yardımcıları. Tek bir cevap şekli kullanmak, client
 * tarafında her formda aynı hata gösterme mantığını tekrar yazmaktan kurtarır.
 */

/** Başarılı cevap. */
export function apiSuccess(
  message?: string,
  status = 200,
  /** Ek alanlar — örn. girişten sonra gidilecek `redirectTo` adresi. */
  extra: Omit<ApiSuccess, "ok" | "message"> = {},
) {
  return NextResponse.json<ApiResponse>(
    { ok: true, message, ...extra },
    { status },
  );
}

/** Hatalı cevap. */
export function apiFailure(
  message: string,
  options: {
    status?: number;
    fieldErrors?: FieldErrors;
    headers?: HeadersInit;
  } = {},
) {
  const { status = 400, fieldErrors, headers } = options;

  return NextResponse.json<ApiResponse>(
    { ok: false, message, fieldErrors },
    { status, headers },
  );
}

/**
 * İstek gövdesini JSON olarak okur.
 * Bozuk/boş gövde durumunda exception yerine null döner.
 */
export async function readJsonBody(request: Request): Promise<unknown | null> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
