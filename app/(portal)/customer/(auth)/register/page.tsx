import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { RegisterForm } from "@/components/auth/RegisterForm";
import { ScopeSwitchLink } from "@/components/auth/ScopeSwitchLink";
import { AuthCard } from "@/components/ui/AuthCard";
import { authScope } from "@/lib/auth/scopes";
import { getSession, homePathFor } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Hesap Oluştur",
};

const SCOPE = authScope("customer");

/**
 * MÜŞTERİ kaydı.
 *
 * Bu sayfadan oluşturulan her hesap CUSTOMER rolünü alır. Şirket domainli
 * (@antalyaprivatviptransfer.de) adresler kabul edilmez — çalışanlar kendi
 * portalından kayıt olur.
 */
export default async function CustomerRegisterPage() {
  const session = await getSession();
  if (session) redirect(homePathFor(session.role));

  return (
    <AuthCard
      eyebrow={SCOPE.eyebrow}
      title="Hesap Oluşturun"
      description="Transferlerinizi kolayca yönetmek için birkaç saniyede hesabınızı oluşturun."
      homeHref={SCOPE.loginPath}
      footer={<ScopeSwitchLink scope="customer" />}
    >
      <RegisterForm scope="customer" />
    </AuthCard>
  );
}
