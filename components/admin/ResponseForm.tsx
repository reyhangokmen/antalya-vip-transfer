"use client";

import { useState, useTransition } from "react";

import { sendBookingResponse } from "@/app/actions/sendBookingResponse";
import { Feedback } from "@/components/admin/StatusForm";

/**
 * Müşteriye serbest yanıt gönderme formu.
 *
 * Sunucu mesajı önce kaydeder, sonra e-postayı dener; bu yüzden iki ayrı
 * başarı durumu vardır ve kullanıcıya ayrı ayrı bildirilir:
 *   • kaydedildi + gönderildi
 *   • kaydedildi ama gönderilemedi  ← mesaj kaybolmadı, panelde görünür
 */
export function ResponseForm({ bookingId }: { bookingId: string }) {
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    tone: "ok" | "warn" | "error";
    text: string;
  } | null>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    startTransition(async () => {
      const result = await sendBookingResponse({ bookingId, message });

      if (!result.ok) {
        setFeedback({ tone: "error", text: result.message });
        return;
      }

      // Başarılıysa alanı temizle — aynı mesajın iki kez gitmesini önler.
      setMessage("");

      setFeedback(
        result.emailDelivered
          ? { tone: "ok", text: "Mesaj kaydedildi ve müşteriye gönderildi." }
          : {
              tone: "warn",
              text: "Mesaj kaydedildi ancak e-posta gönderilemedi. Müşteriye telefonla ulaşmanız gerekebilir.",
            },
      );
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1.5">
        <span className="text-xs tracking-wider text-cream-500 uppercase">
          Müşteriye yanıt gönder
        </span>
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          rows={5}
          placeholder="Sayın misafirimiz, transferinizle ilgili…"
          className="w-full resize-y rounded-sm border border-noir-600 bg-noir-800 px-3 py-2 text-sm text-cream-50 outline-none placeholder:text-cream-700 focus:border-gold-600"
        />
      </label>

      <p className="text-xs text-cream-700">
        Bu mesaj müşterinin e-posta adresine gönderilir ve yanıt geçmişine
        kaydedilir.
      </p>

      <button
        type="submit"
        disabled={isPending || message.trim().length < 5}
        className="self-start rounded-sm bg-gold-500 px-5 py-2.5 text-sm font-medium text-noir-950 transition-colors hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {isPending ? "Gönderiliyor…" : "Gönder"}
      </button>

      {feedback ? <Feedback {...feedback} /> : null}
    </form>
  );
}
