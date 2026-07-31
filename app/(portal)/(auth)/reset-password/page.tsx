import type { Metadata } from "next";

import {
  ResetPasswordScreen,
  readTokenParam,
} from "@/components/auth/ResetPasswordScreen";

export const metadata: Metadata = {
  title: "Yeni Şifre Belirle",
};

/**
 * /reset-password?token=xxx — ÇALIŞAN şifre sıfırlama sayfası.
 *
 * Ekranın tamamı müşteri tarafıyla ortaktır; farkı yalnızca scope'tur
 * (bkz. components/auth/ResetPasswordScreen.tsx).
 */
export default async function ResetPasswordPage({
  searchParams,
}: {
  // Next.js 16: searchParams artık bir Promise'tir.
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;

  return (
    <ResetPasswordScreen rawToken={readTokenParam(params)} scope="staff" />
  );
}
