"use client";

import { useRouter } from "next/navigation";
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
 * Giriş formu — hem çalışan hem müşteri tarafında kullanılır.
 *
 * `scope` prop'u şemayı, API adresini ve alt linkleri belirler
 * (bkz. lib/auth/scopes.ts). Görsel dil iki kapıda da aynıdır.
 *
 * Doğrulama iki katmanlıdır:
 *  1. Burada, gönderim öncesi — aynı zod şemasıyla (hızlı geri bildirim)
 *  2. Route handler içinde, AYNI şema ile (güvenlik kararı burada verilir)
 */
export function LoginForm({
  scope,
  initialNotice,
}: {
  scope: AuthScope;
  initialNotice?: string;
}) {
  const router = useRouter();
  const config = authScope(scope);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    // --- 1. katman: client tarafı doğrulama -------------------------------
    const parsed = authSchemasFor(scope).login.safeParse({ email, password });

    if (!parsed.success) {
      setFieldErrors(toFieldErrors(parsed.error));
      return;
    }

    // --- 2. katman: sunucu ------------------------------------------------
    setLoading(true);
    const result = await postJson(`${config.apiBase}/login`, parsed.data);

    if (!result.ok) {
      setFormError(result.message);
      setFieldErrors(result.fieldErrors ?? {});
      setLoading(false);
      return;
    }

    /**
     * Hedef paneli SUNUCU söyler (redirectTo), çünkü hangi panele gidileceği
     * kullanıcının ROLÜNE bağlıdır ve rol client'ta bilinmez.
     *
     * router.refresh() sunucu bileşenlerinin yeni oturum çerezini görmesini
     * sağlar; loading state'i bilerek kapatılmıyor, çünkü yönlendirme
     * tamamlanana kadar buton devre dışı kalmalı (çift gönderim önlemi).
     */
    router.replace(result.redirectTo ?? "/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {initialNotice ? <Alert variant="success">{initialNotice}</Alert> : null}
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

      <TextField
        label="Şifre"
        name="password"
        type="password"
        value={password}
        onChange={setPassword}
        error={fieldErrors.password}
        placeholder="••••••••"
        autoComplete="current-password"
        disabled={loading}
        revealable
      />

      <div className="pt-1">
        <SubmitButton loading={loading} loadingLabel="Giriş yapılıyor">
          Giriş Yap
        </SubmitButton>
      </div>

      {/* İstenen sıra: önce "Şifremi Unuttum", altında "Kayıt Ol". */}
      <div className="flex flex-col items-center gap-3 pt-2 text-sm">
        <Link
          href={config.forgotPasswordPath}
          className="text-cream-300 underline-offset-4 transition-colors hover:text-gold-400 hover:underline"
        >
          Şifremi Unuttum
        </Link>
        <Link
          href={config.registerPath}
          className="text-cream-300 underline-offset-4 transition-colors hover:text-gold-400 hover:underline"
        >
          Hesabınız yok mu?{" "}
          <span className="font-medium text-gold-500">Kayıt Ol</span>
        </Link>
      </div>
    </form>
  );
}
