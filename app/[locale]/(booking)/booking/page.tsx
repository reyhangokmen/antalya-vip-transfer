import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BookingWizard } from "@/components/home/BookingWizard";
import { BookingConfirmation } from "@/components/home/wizard/BookingConfirmation";
import { findHotel } from "@/data/hotels";
import { hasLocale, pathFor } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { bookableRegionSlug } from "@/lib/regions";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};

  const dict = await getDictionary(locale);

  return {
    title: { absolute: dict.pages.booking.metaTitle },
    description: dict.pages.booking.metaDescription,
    /**
     * Bu sayfa bir ARAÇTIR, içerik değil: aramada öne çıkmasına gerek yok ve
     * her otelden gelen `?dropoff=` varyantı ayrı bir adres gibi görünüp
     * indeksi kirletirdi. Linkler yine taransın diye `follow` açık.
     */
    robots: { index: false, follow: true },
    alternates: { canonical: pathFor("booking", locale) },
  };
}

/**
 * SADE REZERVASYON SAYFASI — Header YOK, yalnızca sihirbaz + Footer.
 *
 * (Kabuk app/[locale]/(booking)/layout.tsx içindedir.)
 *
 * Ana sayfadaki sihirbazın AYNISINI kullanır (components/home/BookingWizard);
 * bileşen kopyalanmaz. Tek fark: `children` (Hero) verilmez, bu yüzden form
 * kartı bir görsele binmez, kendi başına durur.
 *
 * ÖN DOLDURMA: Otel detay sayfasındaki "Hızlı Rezervasyon" butonu
 * `?dropoff=<otel-slug>` taşır. Sihirbazın varış noktası listesi BÖLGELERDEN
 * oluştuğu için otel slug'ı önce otelin bölgesine çevrilir; böylece seçici
 * gerçekten seçilebilir bir değerle açılır.
 *
 * Doğrudan bölge kimliği de kabul edilir (`?dropoff=lara`), ayrıca fiyat
 * listesi kartlarının kullandığı eski `?destination=lara` biçimi de.
 */
export default async function BookingPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();

  const dict = await getDictionary(locale);
  const query = await searchParams;

  /*
   * YER İMİNDEN DÖNÜŞ: /rezervasyon?code=KE-XXXXXX
   *
   * Rezervasyon biter bitmez adres çubuğuna kod yazılır
   * (bkz. BookingWizard → rememberCodeInUrl). Ziyaretçi o adresi kaydedip
   * sonra açtığında kodunu tekrar görebilsin diye bu dal var.
   *
   * VERİTABANINDAN KAYIT ÇEKİLMEZ. Kod altı karakterlik bir dizedir; onunla
   * sorgu yapmak, kodu tahmin eden birine müşterinin adını, telefonunu ve
   * adresini açmak olurdu. Bu yüzden yalnızca ADRESTEKİ kod gösterilir —
   * ziyaretçi zaten o kodun sahibi. Rota ve tarih gösterilmez; onlar onay
   * e-postasında.
   */
  const savedCode = normalizeBookingCode(firstValue(query.code));

  if (savedCode) {
    return (
      <div className="pt-28 pb-16 sm:pt-32 sm:pb-20">
        <BookingConfirmation
          labels={dict.wizard.confirmation}
          bookingCode={savedCode}
        />
      </div>
    );
  }

  const requestedDropoff = firstValue(query.dropoff ?? query.destination);
  const requestedPickup = firstValue(query.pickup);

  /*
   * Önce otel slug'ı, sonra doğrudan bölge kimliği olarak dene.
   *
   * HER İKİ YOL DA `bookableRegionSlug`'tan geçer. Otelin `region` alanı
   * /hotels sayfasının bölge sözlüğünden gelir ve bu sözlük fiyat listesiyle
   * birebir AYNI DEĞİLDİR; doğrudan aktarılırsa formda karşılığı olmayan bir
   * değer oluşur (alan boş görünür, durum doluymuş gibi davranır). Karşılığı
   * bulunamayan bölgede ön doldurma yapılmaz; form normal hâlinde açılır.
   */
  const initialDropoff =
    bookableRegionSlug(findHotel(requestedDropoff)?.region) ??
    bookableRegionSlug(requestedDropoff);

  /*
   * Alış noktası. Bölge transfer sayfaları buraya havalimanını gönderir
   * (`?pickup=antalya-havalimani&dropoff=<bölge>`), böylece ziyaretçi rotası
   * tamamen dolu bir formla karşılaşır. Otel sayfalarından gelen eski
   * `?dropoff=` adresleri bu parametreyi taşımaz ve aynen çalışmaya devam
   * eder — alış noktası boş kalır.
   */
  const initialPickup = bookableRegionSlug(requestedPickup);

  return (
    <div className="pt-28 pb-16 sm:pt-32 sm:pb-20">
      <BookingWizard
        locale={locale}
        dict={{
          quickBooking: dict.quickBooking,
          wizard: dict.wizard,
          common: dict.common,
        }}
        initialPickup={initialPickup}
        initialDropoff={initialDropoff}
      />
    </div>
  );
}

/**
 * Adresten gelen rezervasyon kodunu doğrular.
 *
 * Biçim `KE-XXXXXX`'tir (bkz. lib/booking/code.ts). Doğrulama, adres
 * çubuğundan gelen serbest metnin ekrana basılmasını engeller — kod büyük
 * puntoyla gösterildiği için burası bir içerik enjeksiyonu yüzeyi olurdu.
 * Biçime uymayan değer sessizce yok sayılır ve form normal açılır.
 */
function normalizeBookingCode(value: string | undefined): string | null {
  if (!value) return null;

  const candidate = value.trim().toUpperCase();
  return /^KE-[A-Z0-9]{6}$/.test(candidate) ? candidate : null;
}

/** Aynı parametre birden çok kez verilmişse ilkini alır. */
function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
