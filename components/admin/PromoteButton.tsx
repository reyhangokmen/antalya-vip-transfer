"use client";

import { useState, useTransition } from "react";

import { promoteToSuperAdmin } from "@/app/actions/promoteToSuperAdmin";
import { Feedback } from "@/components/admin/StatusForm";

/**
 * Bir ADMIN'i SUPER_ADMIN'e yükseltir.
 *
 * İki aşamalı onay: ilk tıklama "Emin misiniz?" durumuna geçer, ikinci
 * tıklama işlemi yapar. Bu geri alınamaz bir yetki artışıdır; yanlışlıkla
 * tek tıkla yapılmamalı.
 *
 * BAŞARI DURUMUNDA MESAJ GÖRÜNMEZ — bu bilinçlidir: işlem bitince
 * `revalidatePath` satırı yeniden çizer, kullanıcı artık ADMIN olmadığı için
 * bu buton (ve mesajı) DOM'dan kalkar. Onay zaten satırdaki rozetin "Süper
 * Yönetici"ye dönmesidir; yeniden giriş uyarısı da sayfanın giriş metninde
 * kalıcı olarak duruyor (bkz. app/(portal)/super-admin/staff/page.tsx).
 * Hata durumunda rol değişmediği için bileşen ayakta kalır ve mesaj görünür.
 */
export function PromoteButton({
  userId,
  email,
}: {
  userId: string;
  email: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    tone: "ok" | "warn" | "error";
    text: string;
  } | null>(null);

  function handleClick() {
    if (!confirming) {
      setConfirming(true);
      return;
    }

    startTransition(async () => {
      const result = await promoteToSuperAdmin({ userId });
      setConfirming(false);

      setFeedback(
        result.ok
          ? {
              tone: "warn",
              text: `${result.email} artık süper yönetici. Yeni yetki, kullanıcı YENİDEN GİRİŞ YAPTIĞINDA etkili olur (mevcut oturum jetonu eski rolü taşır).`,
            }
          : { tone: "error", text: result.message },
      );
    });
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        aria-label={`${email} hesabını süper yöneticiye yükselt`}
        className={`rounded-sm border px-4 py-2 text-xs whitespace-nowrap transition-colors disabled:opacity-50 ${
          confirming
            ? "border-danger/60 bg-danger-bg text-danger"
            : "border-noir-600 text-cream-300 hover:border-gold-600 hover:text-gold-400"
        }`}
      >
        {isPending
          ? "Yükseltiliyor…"
          : confirming
            ? "Emin misiniz? Tekrar tıklayın"
            : "SUPER_ADMIN'e Yükselt"}
      </button>

      {confirming && !isPending ? (
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="text-xs text-cream-700 underline hover:text-cream-300"
        >
          Vazgeç
        </button>
      ) : null}

      {feedback ? <Feedback {...feedback} /> : null}
    </div>
  );
}
