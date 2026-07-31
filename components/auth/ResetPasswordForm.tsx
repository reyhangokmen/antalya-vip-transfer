"use client";

import { useRouter } from "next/navigation";
import { useState, type SubmitEvent } from "react";

import { PasswordChecklist } from "@/components/auth/PasswordChecklist";
import { Alert } from "@/components/ui/Alert";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextField } from "@/components/ui/TextField";
import { authScope, type AuthScope } from "@/lib/auth/scopes";
import type { FieldErrors } from "@/lib/api-types";
import { postJson } from "@/lib/client/post-json";
import { resetPasswordSchema } from "@/lib/validations/auth";
import { toFieldErrors } from "@/lib/validations/field-errors";

/**
 * Yeni şifre belirleme formu — hem çalışan hem müşteri tarafında kullanılır.
 *
 * Şifre kuralları kapıdan bağımsızdır; `scope` yalnızca hangi endpoint'e
 * gidileceğini ve başarıdan sonra hangi giriş sayfasına dönüleceğini belirler.
 *
 * Token, sayfa sunucu tarafında ön kontrolden geçirildikten sonra prop olarak
 * gelir. Buna rağmen sunucu, şifre güncellenmeden hemen önce token'ı BİR KEZ
 * DAHA doğrular — sayfa açıkken geçen sürede token'ın süresi dolmuş veya başka
 * bir sekmede kullanılmış olabilir.
 */
export function ResetPasswordForm({
  token,
  scope,
}: {
  token: string;
  scope: AuthScope;
}) {
  const router = useRouter();
  const config = authScope(scope);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const parsed = resetPasswordSchema.safeParse({
      token,
      password,
      confirmPassword,
    });

    if (!parsed.success) {
      setFieldErrors(toFieldErrors(parsed.error));
      return;
    }

    setLoading(true);
    const result = await postJson(
      `${config.apiBase}/reset-password`,
      parsed.data,
    );

    if (!result.ok) {
      setFormError(result.message);
      setFieldErrors(result.fieldErrors ?? {});
      setLoading(false);
      return;
    }

    // Başarılı → ilgili giriş sayfasına bilgilendirme mesajıyla dön.
    router.replace(`${config.loginPath}?sifre=guncellendi`);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {formError ? <Alert variant="error">{formError}</Alert> : null}

      <TextField
        label="Yeni Şifre"
        name="password"
        type="password"
        value={password}
        onChange={setPassword}
        error={fieldErrors.password}
        placeholder="••••••••"
        autoComplete="new-password"
        disabled={loading}
        revealable
        hint={<PasswordChecklist value={password} />}
      />

      <TextField
        label="Yeni Şifre Tekrar"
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

      <div className="pt-1">
        <SubmitButton loading={loading} loadingLabel="Güncelleniyor">
          Şifremi Güncelle
        </SubmitButton>
      </div>
    </form>
  );
}
