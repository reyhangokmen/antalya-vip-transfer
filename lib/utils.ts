/**
 * Koşullu Tailwind sınıflarını birleştirmek için minik yardımcı.
 * (clsx/tailwind-merge bağımlılığı eklemeye değecek bir karmaşıklık yok.)
 */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
