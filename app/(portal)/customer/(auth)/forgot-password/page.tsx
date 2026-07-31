import type { Metadata } from "next";

import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { AuthCard } from "@/components/ui/AuthCard";
import { RESET_TOKEN_TTL_MINUTES } from "@/lib/auth/reset-token";
import { authScope } from "@/lib/auth/scopes";

export const metadata: Metadata = {
  title: "Şifremi Unuttum",
};

const SCOPE = authScope("customer");

export default function CustomerForgotPasswordPage() {
  return (
    <AuthCard
      eyebrow={SCOPE.eyebrow}
      title="Şifrenizi mi Unuttunuz?"
      description={`E-posta adresinizi girin; hesabınız varsa ${RESET_TOKEN_TTL_MINUTES} dakika geçerli bir sıfırlama linki gönderelim.`}
      homeHref={SCOPE.loginPath}
    >
      <ForgotPasswordForm scope="customer" />
    </AuthCard>
  );
}
