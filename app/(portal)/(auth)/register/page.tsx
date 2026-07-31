import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { RegisterForm } from "@/components/auth/RegisterForm";
import { AuthCard } from "@/components/ui/AuthCard";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { authScope } from "@/lib/auth/scopes";
import { getSession, homePathFor } from "@/lib/auth/session";
import { COMPANY_EMAIL_DOMAIN } from "@/lib/validations/email";

export const metadata: Metadata = {
  title: "Kayıt Ol",
};

const SCOPE = authScope("staff");

/**
 * ÇALIŞAN kaydı.
 *
 * Bu sayfadan oluşturulan her hesap {@link ROLE_LABELS.ADMIN} rolünü alır.
 * SUPER_ADMIN buradan ASLA verilemez — rol istemciden gelmez, sunucudaki
 * scope yapılandırmasından okunur (bkz. lib/auth/scopes.ts).
 */
export default async function RegisterPage() {
  const session = await getSession();
  if (session) redirect(homePathFor(session.role));

  return (
    <AuthCard
      eyebrow={SCOPE.eyebrow}
      title="Kayıt Ol"
      description={
        <>
          Yalnızca{" "}
          <span className="text-gold-400">@{COMPANY_EMAIL_DOMAIN}</span> uzantılı
          şirket e-postaları ile hesap oluşturulabilir. Yeni hesaplar{" "}
          <span className="text-gold-400">{ROLE_LABELS.ADMIN}</span> yetkisiyle
          açılır.
        </>
      }
      homeHref={SCOPE.loginPath}
    >
      <RegisterForm scope="staff" />
    </AuthCard>
  );
}
