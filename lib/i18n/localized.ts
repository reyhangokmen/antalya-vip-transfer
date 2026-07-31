import type { Locale } from "@/lib/i18n/config";

/**
 * Üç dilde de karşılığı ZORUNLU olan metin.
 *
 * Veri dosyalarında (blog yazıları, araçlar, ekstralar, referans görselleri)
 * satır satır çeviri tutmak için kullanılır: bir kaydın üç dildeki hâli yan
 * yana durur, üç ayrı dosyaya dağılmaz. Bir dil eksik bırakılırsa TypeScript
 * derleme hatası verir.
 *
 * Tip burada, tarafsız bir yerde durur — daha önce data/blog.ts içindeydi ve
 * araç/ekstra dosyalarının blog verisinden tip alması yanıltıcıydı.
 */
export type Localized = Record<Locale, string>;
