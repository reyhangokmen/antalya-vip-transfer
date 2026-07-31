import type { ZodError } from "zod";

import type { FieldErrors } from "@/lib/api-types";

/**
 * ZodError'ı alan bazlı hata haritasına çevirir.
 *
 * Hem client formları hem de API route'ları bunu kullanır — böylece
 * tarayıcıda ve sunucuda üretilen hata mesajları birebir aynı şekilde
 * gösterilir.
 *
 * Her alan için YALNIZCA ilk mesaj alınır: kullanıcıya tek bir input altında
 * dört satır hata göstermek yerine tek bir net mesaj gösteririz.
 */
export function toFieldErrors(error: ZodError): FieldErrors {
  const fieldErrors: FieldErrors = {};

  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field !== "string") continue;
    fieldErrors[field] ??= issue.message;
  }

  return fieldErrors;
}
