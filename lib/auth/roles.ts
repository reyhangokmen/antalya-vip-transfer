/**
 * ROLLER — TEK KAYNAK.
 *
 * Bu dosya bilerek BAĞIMLILIKSIZDIR (ne Prisma ne next/server import eder).
 * Böylece aynı tipler ve kurallar üç yerde birden kullanılabilir:
 *   • proxy.ts        → rota koruması
 *   • sunucu bileşenleri / route handler'lar → yetki kontrolü
 *   • client bileşenleri → yönlendirme adresleri
 *
 * Prisma'nın ürettiği `Role` enum'u ile bu birleşimin aynı kaldığı
 * lib/auth/service.ts içindeki derleme zamanı kontrolüyle garanti altındadır.
 */

/** Sistemdeki tüm roller. Sıra: en yetkiliden en az yetkiliye. */
export const ROLES = ["SUPER_ADMIN", "ADMIN", "DRIVER", "CUSTOMER"] as const;

export type Role = (typeof ROLES)[number];

/** Çalışan (staff) tarafına ait roller — şirket domainiyle giriş yaparlar. */
export const STAFF_ROLES = [
  "SUPER_ADMIN",
  "ADMIN",
  "DRIVER",
] as const satisfies readonly Role[];

/**
 * Kayıt formunda TALEP EDİLEBİLEN pozisyonlar.
 *
 * SUPER_ADMIN bilerek YOKTUR: patronluk kayıt formundan istenmez, mevcut bir
 * süper yönetici tarafından yükseltmeyle verilir.
 */
export const REQUESTABLE_ROLES = ["ADMIN", "DRIVER"] as const satisfies readonly Role[];

export type RequestableRole = (typeof REQUESTABLE_ROLES)[number];

export function isRequestableRole(value: unknown): value is RequestableRole {
  return (
    typeof value === "string" &&
    (REQUESTABLE_ROLES as readonly string[]).includes(value)
  );
}

/** Bilinmeyen bir değerin geçerli bir rol olup olmadığını kontrol eder. */
export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}

/** Arayüzde gösterilen rol adları. */
export const ROLE_LABELS: Record<Role, string> = {
  SUPER_ADMIN: "Süper Yönetici",
  ADMIN: "Sekreterlik",
  DRIVER: "Şoför",
  CUSTOMER: "Müşteri",
};

/**
 * Rolün "evi": giriş yaptıktan sonra yönlendirileceği panel.
 * Login route handler'ı bu adresi cevapta client'a döner.
 */
export const ROLE_HOME_PATH: Record<Role, string> = {
  SUPER_ADMIN: "/super-admin/dashboard",
  ADMIN: "/admin/dashboard",
  DRIVER: "/driver/dashboard",
  CUSTOMER: "/customer/dashboard",
};

/** Onayı bekleyen çalışanın yönlendirileceği bilgi sayfası. */
export const PENDING_APPROVAL_PATH = "/onay-bekliyor";

// ---------------------------------------------------------------------------
// Korumalı alanlar
// ---------------------------------------------------------------------------

export type ProtectedArea = {
  /** Adres öneki (segment sınırında eşleşir). */
  prefix: string;
  /** Bu alana girebilen roller. */
  allow: readonly Role[];
  /**
   * Oturumu OLMAYAN bir ziyaretçinin yönlendirileceği giriş sayfası.
   * Müşteri alanında çalışan giriş sayfasına atmak anlamsız olurdu.
   */
  loginPath: string;
};

/**
 * Rol bazlı rota koruması — TEK KAYNAK.
 *
 * Sıra ÖNEMLİDİR: ilk eşleşen kural uygulanır. Daha özel önekler (örn.
 * /customer/dashboard) daha genel olanlardan (örn. /customer) önce gelmelidir.
 */
export const PROTECTED_AREAS: readonly ProtectedArea[] = [
  {
    prefix: "/super-admin",
    allow: ["SUPER_ADMIN"],
    loginPath: "/login",
  },
  {
    prefix: "/admin",
    allow: ["SUPER_ADMIN", "ADMIN"],
    loginPath: "/login",
  },
  {
    /*
     * Şoför paneli. YALNIZCA DRIVER — sekreterlik ve patron buraya girmez;
     * onların kendi panelleri var ve şoför ekranı "sadece bana atananlar"
     * mantığıyla kurulu, üst rollerde anlamsız bir görünüm üretirdi.
     */
    prefix: "/driver",
    allow: ["DRIVER"],
    loginPath: "/login",
  },
  {
    prefix: "/customer/dashboard",
    allow: ["CUSTOMER"],
    loginPath: "/customer/login",
  },
  {
    // Rezervasyon modülü bir sonraki adımda gelecek; koruması şimdiden tanımlı.
    prefix: "/customer/bookings",
    allow: ["CUSTOMER"],
    loginPath: "/customer/login",
  },
  {
    // Eski adres. Rolüne göre doğru panele yönlendirilir (app/dashboard/page.tsx).
    prefix: "/dashboard",
    allow: ROLES,
    loginPath: "/login",
  },
];

/**
 * Adresi segment sınırında karşılaştırır.
 * "/admin" öneki "/admin" ve "/admin/liste" ile eşleşir, "/administrator" ile
 * ETMEZ — düz `startsWith` kullanılsaydı eşleşirdi.
 */
function matchesPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

/** Adres korumalı bir alana düşüyorsa o alanın kuralını döndürür. */
export function findProtectedArea(pathname: string): ProtectedArea | null {
  return (
    PROTECTED_AREAS.find((area) => matchesPrefix(pathname, area.prefix)) ?? null
  );
}

/** Verilen rol bu adrese girebilir mi? Adres korumalı değilse her zaman true. */
export function canAccess(role: Role, pathname: string): boolean {
  const area = findProtectedArea(pathname);
  return area ? area.allow.includes(role) : true;
}
