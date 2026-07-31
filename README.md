# Antalya Privat VIP Transfer — Kimlik Doğrulama (3 Rollü)

Next.js 16 (App Router) · TypeScript · PostgreSQL + Prisma · Tailwind CSS v4 · Resend

İki ayrı giriş kapısı ve üç rol içeren kimlik doğrulama sistemi:

| Rol           | Kapı                    | E-posta kuralı                  | Panel                     |
| ------------- | ----------------------- | ------------------------------- | ------------------------- |
| `SUPER_ADMIN` | `/login` (çalışan)      | `@antalyaprivatviptransfer.de`  | `/super-admin/dashboard`  |
| `ADMIN`       | `/login` (çalışan)      | `@antalyaprivatviptransfer.de`  | `/admin/dashboard`        |
| `CUSTOMER`    | `/customer/login`       | şirket domaini **hariç** her adres | `/customer/dashboard`  |

---

## Kurulum

```bash
npm install            # postinstall otomatik olarak `prisma generate` çalıştırır
cp .env.example .env   # ve gerçek değerleri doldurun
npm run db:push        # şemayı veritabanına uygular
npm run db:seed        # ilk SUPER_ADMIN'i oluşturur (aşağıya bakın)
npm run dev            # http://localhost:3000
```

> **Mevcut verisi olan bir veritabanını yükseltiyorsanız** önce
> `prisma/manual-migrations/001-employees-to-users-with-roles.sql` dosyasını
> çalıştırın — `employees` tablosunu veriyi koruyarak `users`'a çevirir ve
> mevcut tüm çalışan kayıtlarını `ADMIN` yapar. Ayrıntılar dosyanın başındadır.

### İlk süper admin (seed)

`SUPER_ADMIN` rolü **hiçbir kayıt formundan verilemez**. İlk süper admin şöyle
oluşturulur:

```bash
# 1) .env dosyanıza ekleyin
SEED_SUPER_ADMIN_EMAIL="ad.soyad@antalyaprivatviptransfer.de"
SEED_SUPER_ADMIN_PASSWORD="Guclu!Bir1Sifre"

# 2) çalıştırın
npm run db:seed        # kısayol; birebir karşılığı: npx prisma db seed
```

Script (`prisma/seed.ts`) **idempotent**'tir: tekrar çalıştırıldığında yeni kayıt
açmaz, var olan hesabın rolünü `SUPER_ADMIN`'e sabitler ve **şifreyi ezmez**.
E-posta ve şifre, kayıt formuyla **aynı** zod şemalarından geçirilir.

Seed'den sonra `SEED_SUPER_ADMIN_*` satırlarını `.env`'den silebilirsiniz.

### Ortam değişkenleri

| Değişken                    | Açıklama                                                             |
| --------------------------- | -------------------------------------------------------------------- |
| `DATABASE_URL`              | PostgreSQL bağlantı adresi                                           |
| `RESEND_API_KEY`            | Resend API anahtarı (şifre sıfırlama maili)                          |
| `COMPANY_EMAIL_DOMAIN`      | Çalışan tarafında izin verilen tek domain                            |
| `NEXTAUTH_SECRET`           | Oturum JWT'lerini imzalayan gizli anahtar (`openssl rand -base64 32`) |
| `NEXT_PUBLIC_APP_URL`       | Sıfırlama linklerinin taban adresi (sonda `/` olmadan)                |
| `RESEND_FROM_EMAIL`         | Gönderen adresi — Resend'de doğrulanmış bir domain olmalı             |
| `SEED_SUPER_ADMIN_EMAIL`    | Yalnızca seed için — ilk süper adminin e-postası                     |
| `SEED_SUPER_ADMIN_PASSWORD` | Yalnızca seed için — ilk süper adminin şifresi                       |

> `.env` `.gitignore` içindedir. Sırlar yalnızca `process.env` üzerinden okunur,
> hiçbir yerde koda gömülmez.

---

## Komutlar

| Komut               | Ne yapar                          |
| ------------------- | --------------------------------- |
| `npm run dev`       | Geliştirme sunucusu               |
| `npm run build`     | Production build                  |
| `npm run typecheck` | `tsc --noEmit`                    |
| `npm run lint`      | ESLint                            |
| `npm run db:push`   | Şemayı veritabanına uygular       |
| `npm run db:seed`   | İlk `SUPER_ADMIN`'i oluşturur     |
| `npm run db:studio` | Prisma Studio                     |

---

## Mimari kararlar

### Tek kod, iki kapı: `AuthScope`

Çalışan ve müşteri akışları **aynı** kodu çalıştırır. Aralarındaki tüm farklar
`lib/auth/scopes.ts` içinde tek bir tabloda toplanmıştır: hangi e-posta kuralı,
hangi varsayılan rol, hangi sayfa adresleri, hangi API kökü.

```
lib/auth/scopes.ts          staff / customer farklarının TEK kaynağı
lib/auth/service.ts         veritabanına dokunan paylaşılan işlemler
                            (registerUser, authenticateUser,
                             issuePasswordReset, consumePasswordReset)
lib/auth/route-handlers.ts  HTTP katmanı: hız sınırı → zod → servis → cevap
```

API route dosyaları bu yüzden tek satırdır:

```ts
// app/api/auth/login/route.ts
export const POST = createLoginHandler("staff");

// app/api/auth/customer/login/route.ts
export const POST = createLoginHandler("customer");
```

Aynı şey form bileşenleri için de geçerli: `LoginForm`, `RegisterForm`,
`ForgotPasswordForm` ve `ResetPasswordForm` bir `scope` prop'u alır. Bir güvenlik
düzeltmesi iki kapıyı birden kapatır.

### `SUPER_ADMIN` kayıt formundan ASLA verilemez

Kayıt formu rol bilgisi **göndermez**; rol sunucuda, isteğin geldiği endpoint'in
scope yapılandırmasından okunur. Gövdeye `{"role":"SUPER_ADMIN"}` eklemek hiçbir
işe yaramaz — `/register` her zaman `ADMIN`, `/customer/register` her zaman
`CUSTOMER` üretir.

`SUPER_ADMIN` yalnızca iki yolla verilir:

1. `npm run db:seed` (ilk süper admin),
2. mevcut bir `SUPER_ADMIN`'in başka bir `ADMIN`'i yükseltmesi — bu özellik
   henüz yazılmadı, `app/super-admin/dashboard/page.tsx` içinde `TODO` olarak
   duruyor.

### Rol bazlı rota koruması iki katmanlı

| Katman                                | Rolü                                                        |
| ------------------------------------- | ----------------------------------------------------------- |
| `proxy.ts`                            | **İyimser**: yanlış yerdeki kullanıcıyı erkenden yönlendirir |
| `requireRole()` (`lib/auth/session.ts`) | **Gerçek karar**: her korumalı sayfanın ilk satırı         |

Kuralların tek kaynağı `lib/auth/roles.ts` içindeki `PROTECTED_AREAS` dizisidir:

| Adres                                         | İzin verilen roller     | Yetkisizse         |
| --------------------------------------------- | ----------------------- | ------------------ |
| `/super-admin/**`                             | `SUPER_ADMIN`           | `/403`             |
| `/admin/**`                                   | `SUPER_ADMIN`, `ADMIN`  | `/403`             |
| `/customer/dashboard`, `/customer/bookings`   | `CUSTOMER`              | `/403`             |
| `/dashboard` (eski adres)                     | hepsi → kendi paneline  | —                  |

Oturumu **olmayan** ziyaretçi `/403`'e değil, alanın kendi giriş sayfasına
gönderilir (müşteri alanında `/customer/login`, çalışan alanında `/login`).

Rol, oturum JWT'sinin içinde taşınır — her sayfa geçişinde veritabanına gitmemek
için. Bedeli: rol değiştiğinde eski token hâlâ eski rolü taşır; ilgili `TODO`
`lib/auth/jwt.ts` içindedir.

### İki ayrı e-posta domain kuralı

`lib/validations/email.ts` iki şema içerir ve ikisi de aynı temel formattan türer:

- `companyEmailSchema` — **sadece** `@antalyaprivatviptransfer.de` (çalışan)
- `customerEmailSchema` — şirket domaini **hariç** her geçerli adres (müşteri)

Domain `.env` içindeki `COMPANY_EMAIL_DOMAIN`'den gelir; `next.config.ts` bu
değeri build sırasında client bundle'ına da geçirir, böylece **aynı şema** hem
tarayıcıda hem sunucuda çalışır. Domain değişince tek bir satır güncellenir.

### Şifre kuralları tek kaynaktan

`lib/validations/password.ts` içindeki `PASSWORD_RULES` dizisi hem sunucu
doğrulamasının hem de kullanıcı yazarken görünen checklist'in kaynağıdır.
Yeni bir kural eklemek için sadece bu diziye satır eklemek yeterlidir.

### Oturum: NextAuth yerine kendi JWT'miz

Gerekçesi `lib/auth/jwt.ts` başındaki yorumda ayrıntılı yazılıdır. Özet: tek
sağlayıcı (credentials) var, NextAuth Credentials Provider'da doğrulama
mantığını zaten kendimiz yazıyoruz ve next-auth v5 hâlâ beta. Kurumsal SSO
(Google Workspace / Entra ID) eklenirse NextAuth'a geçilmelidir.

### Reset token'ları veritabanında hash'li durur

`User.resetToken` sütununda ham token değil, **SHA-256 özeti** saklanır.
Ham token yalnızca maildeki linkte bulunur. Veritabanı okuma yetkisi ele geçiren
biri (yedek dosyası, log, replica) token'ları doğrudan kullanamaz.

Token'lar **tek kullanımlıktır** ve **30 dakika** geçerlidir. Şifre güncelleme
işlemi tek bir koşullu `updateMany` sorgusudur; aynı token ile eşzamanlı iki
istek gelirse ikincisi 0 satır günceller ve reddedilir.

### Kullanıcı varlığı asla ifşa edilmez

- `forgot-password` her durumda aynı nötr mesajı döner — kullanıcı bulunsa da
  bulunmasa da, mail gönderimi başarısız olsa bile.
- `login` hatalı girişte hangi alanın yanlış olduğunu söylemez.
- Kullanıcı bulunamadığında bile sahte bir hash ile bcrypt karşılaştırması
  yapılır; böylece yanıt süresi farkından kullanıcı numaralandırması yapılamaz.

### Rate limiting

`lib/rate-limit.ts` — bağımlılıksız, bellek içi sabit pencere sayacı.

| Endpoint          | Limit                                              |
| ----------------- | -------------------------------------------------- |
| `login`           | IP başına 15 dakikada 10                           |
| `register`        | IP başına saatte 10                                |
| `forgot-password` | IP başına 15 dk'da 5 **+** e-posta başına saatte 3 |
| `reset-password`  | IP başına 15 dakikada 10                           |

> Sayaç anahtarlarına scope eklenir (`login:customer:1.2.3.4`), böylece müşteri
> trafiği çalışanların kotasını tüketemez.

> Sayaçlar süreç belleğindedir. Birden fazla instance'a ölçeklendiğinde
> paylaşımlı bir store'a (Upstash Redis / Vercel KV) taşınmalıdır — ilgili
> `TODO` dosyanın başındadır.

---

## Dizin yapısı

```
app/
  (auth)/                     # ÇALIŞAN — /login, /register, ...
    layout.tsx
    login/page.tsx            # köşesinde "Müşteri misiniz?" linki
    register/page.tsx
    forgot-password/page.tsx
    reset-password/page.tsx
  customer/
    (auth)/                   # MÜŞTERİ — /customer/login, /customer/register, ...
      layout.tsx
      login/page.tsx          # köşesinde "Şirket çalışanı mısınız?" linki
      register/page.tsx
      forgot-password/page.tsx
      reset-password/page.tsx
    dashboard/page.tsx        # "Rezervasyonlarım"  (CUSTOMER)
  admin/dashboard/page.tsx    # "Rezervasyonlar"    (SUPER_ADMIN, ADMIN)
  super-admin/dashboard/page.tsx  # "Tüm Adminler ve Rezervasyonlar" (SUPER_ADMIN)
  dashboard/page.tsx          # eski adres → role göre yönlendirir
  403/page.tsx                # yetkisiz erişim
  api/auth/
    login|register|forgot-password|reset-password/route.ts   # staff
    logout/route.ts
    customer/
      login|register|forgot-password|reset-password/route.ts # customer
components/
  auth/                       # scope alan form bileşenleri + ScopeSwitchLink
  dashboard/                  # DashboardPlaceholder
  ui/                         # AuthShell, AuthCard, TextField, SubmitButton, ...
lib/
  auth/                       # roles, scopes, service, route-handlers,
                              # jwt, session, password (bcrypt), reset-token
  validations/                # zod şemaları — client ve server ortak
  prisma.ts  resend.ts  rate-limit.ts  api.ts  env.ts
prisma/
  schema.prisma               # User modeli + Role enum
  seed.ts                     # ilk SUPER_ADMIN
  manual-migrations/          # employees → users veri koruyan SQL
proxy.ts                      # Next.js 16'da middleware'in yeni adı
```

> **Next.js 16 notu:** `middleware.ts` konvansiyonu bu sürümde **deprecated**'dır
> ve `proxy.ts` olarak yeniden adlandırılmıştır (fonksiyon adı da `proxy`).
> İstenen "middleware ile rol bazlı rota koruması" işlevsel olarak `proxy.ts`
> dosyasıdır. Ayrıca `cookies()` ve `searchParams` artık asenkrondur.

`proxy.ts` içindeki kontrol **iyimserdir** (yalnızca gereksiz sayfa yüklemesini
önler). Güvenlik kararı her zaman sayfanın kendi içindeki `requireRole()`
çağrısıyla verilir.
