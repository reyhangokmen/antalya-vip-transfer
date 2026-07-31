"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState, type SubmitEvent } from "react";

import { PasswordChecklist } from "@/components/auth/PasswordChecklist";
import { Alert } from "@/components/ui/Alert";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextField } from "@/components/ui/TextField";
import { authScope, type AuthScope } from "@/lib/auth/scopes";
import { pathFor } from "@/lib/i18n/config";
import type { FieldErrors } from "@/lib/api-types";
import { postJson } from "@/lib/client/post-json";
import { authSchemasFor } from "@/lib/validations/auth";
import { emailExampleFor } from "@/lib/validations/email";
import { toFieldErrors } from "@/lib/validations/field-errors";

/**
 * Kayıt formu — hem çalışan hem müşteri tarafında kullanılır.
 *
 * Doğrulama sırası (hem burada hem route handler içinde aynı şema ile):
 *   1) e-posta kapının domain kuralına uyuyor mu
 *      (çalışan: sadece şirket domaini · müşteri: şirket domaini HARİÇ)
 *   2) şifre güvenlik kurallarını sağlıyor mu
 *   3) şifreler eşleşiyor mu
 * "E-posta zaten kayıtlı mı" kontrolü yalnızca sunucuda yapılabilir ve
 * cevaptan alan bazlı hata olarak döner.
 *
 * ROL: form rol bilgisi GÖNDERMEZ. Rol sunucuda, kaydın hangi endpoint'e
 * geldiğine bakılarak atanır (bkz. lib/auth/scopes.ts).
 */
/**
 * Portal (giriş/kayıt) TEK DİLLİDİR — Türkçe (bkz. app/(portal)/layout.tsx →
 * lang="tr"). Bu yüzden gizlilik politikasının Türkçe sürümüne sabitlenir;
 * halka açık sitedeki dil seçimi buraya taşınmaz.
 */
const PRIVACY_PATH = pathFor("privacy", "tr");

export function RegisterForm({ scope }: { scope: AuthScope }) {
  const router = useRouter();
  const config = authScope(scope);
  const isStaff = scope === "staff";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  /**
   * Pozisyon talebi — yalnızca çalışan kapısında sorulur.
   *
   * Boş başlar (varsayılan seçim YOK): "Sekreterlik" önceden seçili gelseydi,
   * dalgınlıkla gönderen bir şoför yanlış pozisyon talebiyle kaydolurdu.
   */
  const [requestedRole, setRequestedRole] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const parsed = authSchemasFor(scope).register.safeParse({
      email,
      password,
      confirmPassword,
      privacyAccepted,
      ...(isStaff ? { requestedRole } : {}),
    });

    if (!parsed.success) {
      setFieldErrors(toFieldErrors(parsed.error));
      return;
    }

    setLoading(true);
    const result = await postJson(`${config.apiBase}/register`, parsed.data);

    if (!result.ok) {
      setFormError(result.message);
      setFieldErrors(result.fieldErrors ?? {});
      setLoading(false);
      return;
    }

    // Başarılı kayıt → ilgili giriş sayfasına bilgilendirme mesajıyla dön.
    router.replace(`${config.loginPath}?kayit=basarili`);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {formError ? <Alert variant="error">{formError}</Alert> : null}

      <TextField
        label={config.emailLabel}
        name="email"
        type="email"
        value={email}
        onChange={setEmail}
        error={fieldErrors.email}
        placeholder={emailExampleFor(scope)}
        autoComplete="username"
        disabled={loading}
      />

      {/*
       * POZİSYON TALEBİ — yetki değil, talep.
       *
       * Seçilen değer role YAZILMAZ; hesap onaysız açılır ve gerçek rolü
       * süper yönetici atar (bkz. lib/auth/service.ts → registerUser).
       */}
      {isStaff ? (
        <div>
          <label
            htmlFor="requestedRole"
            className="mb-2 block text-sm text-cream-200"
          >
            Pozisyon
          </label>

          <select
            id="requestedRole"
            name="requestedRole"
            value={requestedRole}
            onChange={(event) => setRequestedRole(event.target.value)}
            disabled={loading}
            aria-invalid={fieldErrors.requestedRole ? true : undefined}
            className="w-full rounded-sm border border-noir-600 bg-noir-900 px-4 py-3 text-cream-100 outline-none focus:border-gold-500"
          >
            <option value="">Lütfen seçin</option>
            <option value="ADMIN">Sekreterlik</option>
            <option value="DRIVER">Şoför</option>
          </select>

          {fieldErrors.requestedRole ? (
            <p className="mt-2 text-sm text-danger">
              {fieldErrors.requestedRole}
            </p>
          ) : (
            <p className="mt-2 text-xs text-cream-500">
              Kaydınız süper yönetici onayından sonra aktifleşir.
            </p>
          )}
        </div>
      ) : null}

      <TextField
        label="Şifre"
        name="password"
        type="password"
        value={password}
        onChange={setPassword}
        error={fieldErrors.password}
        placeholder="••••••••"
        autoComplete="new-password"
        disabled={loading}
        revealable
        // Kullanıcı yazarken kuralların durumu anlık güncellenir.
        hint={<PasswordChecklist value={password} />}
      />

      <TextField
        label="Şifre Tekrar"
        name="confirmPassword"
        type="password"
        value={confirmPassword}
        onChange={setConfirmPassword}
        error={fieldErrors.confirmPassword}
        placeholder="••••••••"
        autoComplete="new-password"
        disabled={loading}
        revealable
      />

      {/*
       * KVKK/GDPR onayı. Aynı kural sunucuda da uygulanır
       * (lib/validations/auth.ts → register.privacyAccepted), bu kutu yalnızca
       * kullanıcıya kuralı gösterir; koruma sunucudadır.
       *
       * Bağlantı yeni sekmede açılır ve tıklaması onay kutusuna kabarmaz —
       * politikayı okumak istemek, onaylamak anlamına gelmez.
       */}
      <div className="pt-1">
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-cream-300">
          <input
            type="checkbox"
            name="privacyAccepted"
            checked={privacyAccepted}
            onChange={(event) => setPrivacyAccepted(event.target.checked)}
            disabled={loading}
            className="mt-0.5 size-4 shrink-0 accent-gold-500"
          />
          <span>
            <Link
              href={PRIVACY_PATH}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => event.stopPropagation()}
              className="text-gold-500 underline underline-offset-4 hover:text-gold-400"
            >
              Gizlilik politikasını
            </Link>{" "}
            okudum ve kabul ediyorum.
          </span>
        </label>

        {fieldErrors.privacyAccepted ? (
          <p className="mt-2 text-sm text-danger">
            {fieldErrors.privacyAccepted}
          </p>
        ) : null}
      </div>

      <div className="pt-1">
        <SubmitButton loading={loading} loadingLabel="Kayıt oluşturuluyor">
          Kayıt Ol
        </SubmitButton>
      </div>

      <p className="pt-2 text-center text-sm text-cream-300">
        Zaten hesabınız var mı?{" "}
        <Link
          href={config.loginPath}
          className="font-medium text-gold-500 underline-offset-4 transition-colors hover:text-gold-400 hover:underline"
        >
          Giriş Yap
        </Link>
      </p>
    </form>
  );
}
