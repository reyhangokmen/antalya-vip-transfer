import type { Metadata } from "next";

import {
  ResetPasswordScreen,
  readTokenParam,
} from "@/components/auth/ResetPasswordScreen";

export const metadata: Metadata = {
  title: "Yeni Şifre Belirle",
};

/**
 * /customer/reset-password?token=xxx — MÜŞTERİ şifre sıfırlama sayfası.
 *
 * Ekran gövdesi çalışan tarafıyla ortaktır; tek fark scope'tur — token yalnızca
 * CUSTOMER rolündeki bir kullanıcıya aitse kabul edilir.
 */
export default async function CustomerResetPasswordPage({
  searchParams,
}: {
  // Next.js 16: searchParams artık bir Promise'tir.
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;

  return (
    <ResetPasswordScreen rawToken={readTokenParam(params)} scope="customer" />
  );
}
