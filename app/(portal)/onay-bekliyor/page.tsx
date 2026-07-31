import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Hesabınız Onay Bekliyor",
  robots: { index: false, follow: false },
};

/**
 * /onay-bekliyor — kayıt sonrası bilgilendirme.
 *
 * KORUMALI DEĞİLDİR ve OLMAMALIDIR: onay bekleyen kullanıcının oturumu yoktur
 * (giriş engellendiği için çerez hiç yazılmaz), dolayısıyla rol kontrolü
 * gerektiren bir sayfa ona kapalı olurdu. Sayfa hiçbir veri göstermez, yalnızca
 * durumu açıklar.
 */
export default function PendingApprovalPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-noir-950 px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-noir-700/80 bg-noir-900/80 p-10 text-center shadow-[0_24px_70px_-20px_rgba(0,0,0,0.9)]">
        <p className="eyebrow">Antalya Privat VIP Transfer</p>

        <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-normal text-cream-50">
          Hesabınız Onay Bekliyor
        </h1>
        <div className="rule-gold mx-auto mt-5 h-px w-24" />

        <p className="mt-6 text-sm leading-relaxed text-cream-300">
          Kaydınız alındı. Hesabınız süper yönetici tarafından onaylandıktan
          sonra giriş yapabilir ve panele erişebilirsiniz.
        </p>

        <p className="mt-4 text-sm leading-relaxed text-cream-500">
          Onay birkaç iş günü sürebilir. Acil durumlarda lütfen yöneticinizle
          iletişime geçin.
        </p>

        <div className="mt-8">
          <Link
            href="/login"
            className="inline-flex rounded-sm border border-gold-600/60 px-6 py-3 text-sm text-gold-400 transition-colors hover:bg-gold-500/10"
          >
            Giriş sayfasına dön
          </Link>
        </div>
      </div>
    </main>
  );
}
