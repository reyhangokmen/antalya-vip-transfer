import { HOTELS, HOTELS_PER_PAGE, type Hotel } from "@/data/hotels";
import { hotelQuerySchema } from "@/lib/validations/hotels";

/**
 * OTEL FİLTRELEME VE SAYFALAMA.
 *
 * Bileşenlerden ayrı tutuldu: liste büyüdüğünde (100+ kayıt) sunum kodunu
 * hiç açmadan burada iyileştirme yapılabilir.
 *
 * Bölge ve arama AND mantığıyla birlikte uygulanır: "Side bölgesinde adında
 * 'barut' geçen oteller" tek sorguda çalışır.
 */

export type HotelQuery = {
  /** data/locations.ts → Location.slug; tümü için null. */
  region: string | null;
  search: string;
  page: number;
};

type RawParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * Query parametrelerini güvenli bir sorguya çevirir.
 *
 * Doğrulama lib/validations/hotels.ts içindeki zod şemasıyla yapılır; elle
 * yazılmış `slice`/`parseInt` kontrolleri yerine tek bir şema, çünkü kuralın
 * nerede tanımlı olduğu tek yerden okunabilmeli. Şemadaki `.catch()`
 * zincirleri sayesinde geçersiz değer HATA FIRLATMAZ, varsayılana düşer —
 * adres çubuğuna elle yazılan saçma bir parametre sayfayı çökertmez.
 */
export function parseHotelQuery(params: RawParams): HotelQuery {
  const parsed = hotelQuerySchema.parse({
    region: first(params.region) ?? null,
    search: first(params.search) ?? "",
    page: first(params.page) ?? 1,
  });

  return {
    region: parsed.region || null,
    search: parsed.search,
    page: parsed.page,
  };
}

/**
 * Türkçe arama için metni normalleştirir.
 *
 * `toLocaleLowerCase("tr")` şart: varsayılan `toLowerCase()` "İ" harfini
 * "i̇" (noktalı i + birleşen nokta) yapar ve "İncekum" araması "incekum" ile
 * eşleşmez. Aksanlar da sadeleştirilir, böylece "Cirali" yazan biri
 * "Çıralı"yı bulur.
 */
function normalize(value: string): string {
  return value
    .toLocaleLowerCase("tr")
    .replace(/ı/g, "i")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c");
}

/** Bölge ve arama filtrelerini uygular (sayfalama YAPMAZ). */
export function filterHotels(query: HotelQuery): Hotel[] {
  const needle = normalize(query.search);

  return HOTELS.filter((hotel) => {
    if (query.region && hotel.region !== query.region) return false;
    if (!needle) return true;
    return normalize(hotel.name).includes(needle);
  });
}

export type HotelPage = {
  hotels: Hotel[];
  totalCount: number;
  totalPages: number;
  /** İstenen sayfa aralık dışındaysa sınıra çekilmiş hâli. */
  currentPage: number;
};

/** Filtreleyip sayfalar. Boş sonuçta `totalPages` 1'dir (boş sayfa gösterilir). */
export function paginateHotels(query: HotelQuery): HotelPage {
  const filtered = filterHotels(query);
  const totalPages = Math.max(1, Math.ceil(filtered.length / HOTELS_PER_PAGE));
  // Filtre değişince eski sayfa numarası aralık dışında kalabilir.
  const currentPage = Math.min(query.page, totalPages);
  const start = (currentPage - 1) * HOTELS_PER_PAGE;

  return {
    hotels: filtered.slice(start, start + HOTELS_PER_PAGE),
    totalCount: filtered.length,
    totalPages,
    currentPage,
  };
}

/** Her bölgede kaç otel olduğunu sayar — sol sütunda rozet olarak gösterilir. */
export function countHotelsByRegion(): Map<string, number> {
  const counts = new Map<string, number>();

  for (const hotel of HOTELS) {
    counts.set(hotel.region, (counts.get(hotel.region) ?? 0) + 1);
  }

  return counts;
}
