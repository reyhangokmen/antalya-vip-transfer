import Link from "next/link";

import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { Alert } from "@/components/ui/Alert";
import { AuthCard } from "@/components/ui/AuthCard";
import { authScope, type AuthScope } from "@/lib/auth/scopes";
import { isResetTokenValid } from "@/lib/auth/service";

/**
 * Şifre sıfırlama ekranı — çalışan ve müşteri sayfalarının ORTAK gövdesi.
 *
 * Bir sunucu bileşenidir: token, form gösterilmeden ÖNCE veritabanında
 * doğrulanır. Geçersiz veya süresi dolmuş bir linkte kullanıcı boş yere şifre
 * yazmakla uğraşmaz; doğrudan açıklayıcı bir kart görür.
 *
 * Bu yalnızca bir ÖN KONTROLDÜR — asıl doğrulama şifre gönderilirken route
 * handler içinde tekrar yapılır (bkz. tek kullanımlık token garantisi,
 * lib/auth/service.ts).
 */
export async function ResetPasswordScreen({
  rawToken,
  scope,
}: {
  rawToken: string;
  scope: AuthScope;
}) {
  const config = authScope(scope);
  const isValid = await isResetTokenValid(rawToken, scope);

  if (!isValid) {
    return (
      <AuthCard
        eyebrow="Şifre Sıfırlama"
        title="Link Geçersiz"
        description="Bu link geçersiz veya süresi dolmuş."
        homeHref={config.loginPath}
      >
        <div className="space-y-6">
          <Alert variant="error">
            Sıfırlama linkleri güvenlik gereği kısa süreli ve tek kullanımlıktır.
            Daha önce kullanılmış ya da süresi dolmuş olabilir.
          </Alert>

          <Link
            href={config.forgotPasswordPath}
            className="flex w-full items-center justify-center rounded-xl border border-gold-600/50 px-6 py-3.5 text-sm font-semibold tracking-wide text-gold-400 uppercase transition-colors hover:border-gold-500 hover:bg-gold-500/10"
          >
            Yeni Link Talep Et
          </Link>

          <p className="text-center text-sm text-cream-300">
            <Link
              href={config.loginPath}
              className="underline-offset-4 transition-colors hover:text-gold-400 hover:underline"
            >
              Giriş sayfasına dön
            </Link>
          </p>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      eyebrow="Şifre Sıfırlama"
      title="Yeni Şifre Belirle"
      description="Aşağıdan yeni şifrenizi oluşturun. Bu link tek kullanımlıktır."
      homeHref={config.loginPath}
    >
      <ResetPasswordForm token={rawToken} scope={scope} />
    </AuthCard>
  );
}

/** searchParams'tan token'ı güvenle okur (dizi veya eksik olabilir). */
export function readTokenParam(
  params: Record<string, string | string[] | undefined>,
): string {
  return typeof params.token === "string" ? params.token : "";
}
