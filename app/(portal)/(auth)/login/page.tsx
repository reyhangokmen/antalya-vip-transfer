import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/LoginForm";
import { ScopeSwitchLink } from "@/components/auth/ScopeSwitchLink";
import { AuthCard } from "@/components/ui/AuthCard";
import { authScope } from "@/lib/auth/scopes";
import { getSession, homePathFor } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Giriş Yap",
};

const SCOPE = authScope("staff");

/**
 * Diğer akışlardan yönlendirme ile gelen bilgilendirme mesajları.
 * Mesaj metnini URL'den DEĞİL bu haritadan alıyoruz; aksi halde saldırgan
 * `?message=<istediği metin>` ile sahte bir bildirim gösterebilirdi.
 */
const NOTICES: Record<string, string> = {
  "kayit=basarili": "Kayıt başarılı, giriş yapabilirsiniz.",
  "sifre=guncellendi": "Şifreniz güncellendi. Yeni şifrenizle giriş yapabilirsiniz.",
};

export default async function LoginPage({
  searchParams,
}: {
  // Next.js 16: searchParams artık bir Promise'tir.
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  // Zaten giriş yapmış bir kullanıcıyı login formunda tutmanın anlamı yok;
  // rolüne ait panele gönderilir.
  const session = await getSession();
  if (session) redirect(homePathFor(session.role));

  const params = await searchParams;

  const notice =
    (params.kayit === "basarili" ? NOTICES["kayit=basarili"] : undefined) ??
    (params.sifre === "guncellendi" ? NOTICES["sifre=guncellendi"] : undefined);

  return (
    <AuthCard
      eyebrow={SCOPE.eyebrow}
      title="Giriş Yap"
      description="Devam etmek için şirket e-postanız ve şifrenizle giriş yapın."
      homeHref={SCOPE.loginPath}
      // İki giriş kapısı olduğu için müşterilere yol gösteren küçük bir link.
      footer={<ScopeSwitchLink scope="staff" />}
    >
      <LoginForm scope="staff" initialNotice={notice} />
    </AuthCard>
  );
}
