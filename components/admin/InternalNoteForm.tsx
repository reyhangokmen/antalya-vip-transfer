"use client";

import { useState, useTransition } from "react";

import { saveInternalNote } from "@/app/actions/saveInternalNote";
import { Feedback } from "@/components/admin/StatusForm";

/**
 * Yöneticiler arası iç not.
 *
 * MANUEL KAYDETME tercih edildi, otomatik (debounce'lu) kayıt değil: not
 * alanı operasyon notları içeriyor ve yönetici yazarken her duraklamada
 * sunucuya yazmak, yarım cümlelerin kaydedilmesine ve gereksiz istek
 * trafiğine yol açardı. Kaydedilmemiş değişiklik varsa buton aktif olur.
 *
 * Bu metin MÜŞTERİYE HİÇBİR ŞEKİLDE GİTMEZ.
 */
export function InternalNoteForm({
  bookingId,
  initialNote,
}: {
  bookingId: string;
  initialNote: string;
}) {
  const [note, setNote] = useState(initialNote);
  const [savedNote, setSavedNote] = useState(initialNote);
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    tone: "ok" | "warn" | "error";
    text: string;
  } | null>(null);

  const isDirty = note !== savedNote;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    startTransition(async () => {
      const result = await saveInternalNote({ bookingId, note });

      if (!result.ok) {
        setFeedback({ tone: "error", text: result.message });
        return;
      }

      setSavedNote(note);
      setFeedback({ tone: "ok", text: "Not kaydedildi." });
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1.5">
        <span className="text-xs tracking-wider text-cream-500 uppercase">
          İç not (yalnızca yöneticiler görür)
        </span>
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={4}
          placeholder="Müşteri telefonla arandı, uçuş saati teyit edildi…"
          className="w-full resize-y rounded-sm border border-noir-600 bg-noir-800 px-3 py-2 text-sm text-cream-50 outline-none placeholder:text-cream-700 focus:border-gold-600"
        />
      </label>

      <button
        type="submit"
        disabled={isPending || !isDirty}
        className="self-start rounded-sm border border-noir-600 px-5 py-2.5 text-sm text-cream-300 transition-colors hover:border-gold-600 hover:text-gold-400 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {isPending ? "Kaydediliyor…" : isDirty ? "Notu Kaydet" : "Kaydedildi"}
      </button>

      {feedback ? <Feedback {...feedback} /> : null}
    </form>
  );
}
