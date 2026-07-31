/**
 * Auth sayfalarının ortak görsel kabuğu.
 *
 * Hem çalışan (app/(auth)/layout.tsx) hem müşteri
 * (app/customer/(auth)/layout.tsx) tarafı BU bileşeni kullanır: iki giriş
 * kapısı da aynı marka kimliğini paylaşır, ayrı bir tema yoktur.
 */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-12">
      {/* Dekoratif arka plan: gece Antalya sahili hissi veren yumuşak altın ışıklar. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-noir-950" />
        <div className="absolute -top-40 left-1/2 h-[36rem] w-[36rem] -translate-x-1/2 rounded-full bg-gold-600/12 blur-[140px]" />
        <div className="absolute -bottom-52 -left-32 h-[30rem] w-[30rem] rounded-full bg-gold-700/10 blur-[130px]" />
        {/* İnce ızgara dokusu — düz siyahın "boş" görünmesini engeller. */}
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
      </div>

      <div className="relative z-10 flex w-full justify-center">{children}</div>
    </main>
  );
}
