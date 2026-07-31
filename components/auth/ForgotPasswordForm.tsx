"use client";

import Link from "next/link";
import { useState, type SubmitEvent } from "react";

import { Alert } from "@/components/ui/Alert";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextField } from "@/components/ui/TextField";
import { authScope, type AuthScope } from "@/lib/auth/scopes";
import type { FieldErrors } from "@/lib/api-types";
import { postJson } from "@/lib/client/post-json";
import { authSchemasFor } from "@/lib/validations/auth";
import { emailExampleFor } from "@/lib/validations/email";
import { toFieldErrors } from "@/lib/validations/field-errors";

/**
 * Şifremi unuttum formu — hem çalışan hem müşteri tarafında kullanılır.
 *
 * Sunucu, e-posta kayıtlı olsun ya da olmasın aynı nötr mesajı döner.
 * Bu bileşen de o mesajı olduğu gibi gösterir — burada "kullanıcı bulundu mu"
 * bilgisini ima edecek hiçbir ayrım yapılmaz.
 */
export function ForgotPasswordForm({ scope }: { scope: AuthScope }) {
  const config = authScope(scope);

  const [email, setEmail] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setNotice(null);
    setFieldErrors({});

    // Domain kuralı client tarafında da uygulanır (aynı şema).
    const parsed = authSchemasFor(scope).forgotPassword.safeParse({ email });

    if (!parsed.success) {
      setFieldErrors(toFieldErrors(parsed.error));
      return;
    }

    setLoading(true);
    const result = await postJson(
      `${config.apiBase}/forgot-password`,
      parsed.data,
    );
    setLoading(false);

    if (!result.ok) {
      setFormError(result.message);
      setFieldErrors(result.fieldErrors ?? {});
      return;
    }

    setNotice(result.message ?? "Talebiniz alındı.");
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {notice ? <Alert variant="success">{notice}</Alert> : null}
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

      <div className="pt-1">
        <SubmitButton loading={loading} loadingLabel="Gönderiliyor">
          Sıfırlama Linki Gönder
        </SubmitButton>
      </div>

      <p className="pt-2 text-center text-sm text-cream-300">
        Şifrenizi hatırladınız mı?{" "}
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
