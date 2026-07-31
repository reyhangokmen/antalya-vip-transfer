import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/LoginForm";
import { ScopeSwitchLink } from "@/components/auth/ScopeSwitchLink";
import { AuthCard } from "@/components/ui/AuthCard";
import { authScope } from "@/lib/auth/scopes";
import { getSession, homePathFor } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Müşteri Girişi",
};

const SCOPE = authScope("customer");

/** Kayıt / şifre güncelleme akışlarından dönen bilgilendirme mesajları. */
const NOTICES: Record<string, string> = {
  "kayit=basarili": "Hesabınız oluşturuldu, giriş yapabilirsiniz.",
  "sifre=guncellendi": "Şifreniz güncellendi. Yeni şifrenizle giriş yapabilirsiniz.",
};

export default async function CustomerLoginPage({
  searchParams,
}: {
  // Next.js 16: searchParams artık bir Promise'tir.
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  if (session) redirect(homePathFor(session.role));

  const params = await searchParams;

  const notice =
    (params.kayit === "basarili" ? NOTICES["kayit=basarili"] : undefined) ??
    (params.sifre === "guncellendi" ? NOTICES["sifre=guncellendi"] : undefined);

  return (
    <AuthCard
      eyebrow={SCOPE.eyebrow}
      title="Hoş Geldiniz"
      description="Rezervasyonlarınızı görüntülemek için hesabınıza giriş yapın."
      homeHref={SCOPE.loginPath}
      // Yanlış kapıya gelen çalışanlar için yol gösterici link.
      footer={<ScopeSwitchLink scope="customer" />}
    >
      <LoginForm scope="customer" initialNotice={notice} />
    </AuthCard>
  );
}
