import { createRegisterHandler } from "@/lib/auth/route-handlers";

/**
 * POST /api/auth/register — ÇALIŞAN kaydı.
 *
 * Rol, isteğin gövdesinden DEĞİL scope yapılandırmasından okunur:
 * bu endpoint'ten oluşturulan her kullanıcı ADMIN'dir, asla SUPER_ADMIN olamaz
 * (bkz. lib/auth/scopes.ts).
 */
export const POST = createRegisterHandler("staff");
