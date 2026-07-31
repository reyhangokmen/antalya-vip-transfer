import { STAFF_ROLES, type Role } from "@/lib/auth/roles";

/**
 * AUTH KAPILARI (scope) — TEK KAYNAK.
 *
 * Sistemde iki ayrı giriş kapısı vardır ve İKİSİ DE aynı kodu kullanır:
 *
 *   staff     → /login, /register, /forgot-password, /reset-password
 *               Sadece @antalyaprivatviptransfer.de uzantılı adresler.
 *               Kayıt olan HERKES ADMIN olur (asla SUPER_ADMIN değil).
 *
 *   customer  → /customer/login, /customer/register, ...
 *               Şirket domaini HARİÇ her geçerli e-posta.
 *               Kayıt olan herkes CUSTOMER olur.
 *
 * Şifre kuralları, token üretimi, hız sınırları, kullanıcı numaralandırma
 * korumaları vb. iki kapıda BİREBİR AYNIDIR — tek fark aşağıdaki tablodur.
 *
 * Bu dosya bilerek bağımlılıksızdır (Prisma / next-server import etmez), çünkü
 * hem client formları hem sunucu route'ları aynı yapılandırmayı okur.
 */

export type AuthScope = "staff" | "customer";

export type AuthScopeConfig = {
  scope: AuthScope;

  /** Bu kapıdan KAYIT OLAN kullanıcıya atanacak rol. */
  defaultRole: Role;

  /**
   * Bu kapıdan GİRİŞ YAPABİLECEK roller.
   * Domain kuralı zaten ayrımı büyük ölçüde sağlar; bu liste ikinci savunma
   * hattıdır (örn. bir müşterinin çalışan girişinden içeri girememesi).
   */
  allowedRoles: readonly Role[];

  // --- Sayfa adresleri -----------------------------------------------------
  loginPath: string;
  registerPath: string;
  forgotPasswordPath: string;
  /** Şifre sıfırlama maillerindeki linkin işaret ettiği sayfa. */
  resetPasswordPath: string;

  /** İlgili API route'larının kökü. */
  apiBase: string;

  // --- Arayüz metinleri ----------------------------------------------------
  /** Kartların üst başlığı (eyebrow). */
  eyebrow: string;
  /** E-posta alanının etiketi. */
  emailLabel: string;

  /** Diğer kapıya götüren küçük link. */
  crossLink: { href: string; question: string; action: string };
};

const STAFF_CONFIG: AuthScopeConfig = {
  scope: "staff",

  /**
   * ⚠️ ÇALIŞAN KAYDINDA BU ALAN ARTIK KULLANILMIYOR.
   *
   * Yeni akışta /register hiçbir yetki vermez: hesap CUSTOMER rolüyle ve
   * `isApproved: false` ile açılır, gerçek rolü SUPER_ADMIN onay ekranından
   * atar (bkz. lib/auth/service.ts → registerUser).
   *
   * Alan tip bütünlüğü için duruyor; buradaki değeri değiştirmek çalışan
   * kaydını ETKİLEMEZ.
   */
  defaultRole: "ADMIN",
  allowedRoles: STAFF_ROLES,

  loginPath: "/login",
  registerPath: "/register",
  forgotPasswordPath: "/forgot-password",
  resetPasswordPath: "/reset-password",

  apiBase: "/api/auth",

  eyebrow: "Çalışan Portalı",
  emailLabel: "Şirket E-postası",

  crossLink: {
    href: "/customer/login",
    question: "Müşteri misiniz?",
    action: "Buradan giriş yapın",
  },
};

const CUSTOMER_CONFIG: AuthScopeConfig = {
  scope: "customer",

  defaultRole: "CUSTOMER",
  allowedRoles: ["CUSTOMER"],

  loginPath: "/customer/login",
  registerPath: "/customer/register",
  forgotPasswordPath: "/customer/forgot-password",
  resetPasswordPath: "/customer/reset-password",

  apiBase: "/api/auth/customer",

  eyebrow: "Misafir Girişi",
  emailLabel: "E-posta Adresiniz",

  crossLink: {
    href: "/login",
    question: "Şirket çalışanı mısınız?",
    action: "Buradan giriş yapın",
  },
};

export const AUTH_SCOPES: Record<AuthScope, AuthScopeConfig> = {
  staff: STAFF_CONFIG,
  customer: CUSTOMER_CONFIG,
};

/** Bir kapının yapılandırmasını döndürür. */
export function authScope(scope: AuthScope): AuthScopeConfig {
  return AUTH_SCOPES[scope];
}

/** Bir rolün hangi kapıya ait olduğunu söyler (çıkış yönlendirmesi için). */
export function scopeForRole(role: Role): AuthScope {
  return role === "CUSTOMER" ? "customer" : "staff";
}
