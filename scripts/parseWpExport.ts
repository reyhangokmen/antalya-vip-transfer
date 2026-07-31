/**
 * TEK SEFERLİK: WordPress WXR export'undan otel listesini üretir.
 *
 *   npm run parse:wp-export
 *
 * Kaynak : proje kökündeki wp-export.xml (WordPress → Araçlar → Dışa Aktar)
 * Hedef  : data/hotels.ts (yalnızca VERİ DİZİSİ değiştirilir; dosyanın
 *          üstündeki tip tanımları ve yardımcı fonksiyonlar korunur)
 *
 * ÇALIŞMA ZAMANINA DAHİL DEĞİLDİR. Uygulama bu dosyayı hiç import etmez;
 * yalnızca elle çalıştırılan bir veri aktarma aracıdır.
 *
 * ── NEDEN AKIŞ (STREAM) ─────────────────────────────────────────────────
 * Export 141 MB. Tamamını XML parser'a vermek yüz milyonlarca JS nesnesi
 * üretir ve belleği şişirir. Bunun yerine dosya satır satır okunur, her
 * <item> bloğu tamamlandığında TEK BAŞINA parse edilir. Böylece bellekte
 * aynı anda yalnızca bir kayıt durur.
 */

import { createReadStream } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { createInterface } from "node:readline";
import path from "node:path";

import { XMLParser } from "fast-xml-parser";

const EXPORT_FILE = path.resolve(process.cwd(), "wp-export.xml");
const TARGET_FILE = path.resolve(process.cwd(), "data/hotels.ts");
const LOCATIONS_FILE = path.resolve(process.cwd(), "data/locations.ts");

/** Otellerin bulunduğu WordPress post type'ı. */
const POST_TYPE = "cpt_services";

/** Yalnızca yayındaki kayıtlar alınır; çöp kutusu ve taslaklar atlanır. */
const ACCEPTED_STATUS = "publish";

/** Bölge bilgisini taşıyan taksonomi. */
const REGION_TAXONOMY = "cpt_services_group";

/**
 * Bölge OLMAYAN taksonomi terimleri.
 *
 * `hotel` 1577 kayda birden yapıştırılmış bir çöp kutusu terimi; bölge
 * bilgisi taşımaz. `-tr` ekli terimler ise çeviri eklentisinin ürettiği
 * boş kopyalardır.
 */
const NON_REGION_TERMS = new Set(["hotel", "hotel-tr"]);

/**
 * WordPress terim slug'ı → data/locations.ts slug'ı.
 *
 * Yalnızca AYNI yeri farklı yazan çiftler. Geri kalan ~45 terim iki tarafta
 * da birebir aynı yazıldığı için haritaya girmez.
 */
const REGION_ALIASES: Record<string, string> = {
  "antalya-center": "antalya-merkez",
  doesemealti: "dosemealti",
  oerensehir: "orensehir",
};

/** Bölge eşleşmeyen oteller bu değeri alır; elle düzeltilmek üzere. */
const FALLBACK_REGION = "diger";

/**
 * OTEL OLMAYAN KAYITLAR.
 *
 * `cpt_services` yalnızca otelleri değil, BÖLGE AÇILIŞ SAYFALARINI da
 * barındırıyor ("Antalya Flughafen Alanya VIP Transfer", "Pamukkale VIP" …).
 * Bunlar 45 bölgenin kendi tanıtım sayfaları; otel değiller.
 *
 * Listeye alınırlarsa iki zarar birden:
 *   1. /hotels sayfasında otel adı diye "Antalya Flughafen Alanya VIP
 *      Transfer" görünür,
 *   2. bizim ürettiğimiz bölge sayfasıyla (/hoteltransfer/antalya-havalimani-
 *      alanya-vip-transfer) AYNI anahtar kelime için yarışan ikinci bir sayfa
 *      doğar — arama motoru açısından kendi kendini yiyen içerik.
 *
 * Ayıklanan her kayıt rapora yazılır; eleme sessiz değildir.
 */
const NON_HOTEL_TITLE_PATTERNS: readonly RegExp[] = [
  // "Antalya Flughafen <Bölge> VIP Transfer" — arada "nach" YOKTUR.
  // Otel kayıtları "Antalya Flughafen nach <Otel> Transfer" biçimindedir.
  /^Antalya\s+Flughafen\s+(?!nach\s)\S.*\s+VIP\s+Transfer$/i,
  // "<Bölge> VIP" — Fethiye VIP, Pamukkale VIP, Kappadokien VIP …
  /^[^,]+\s+VIP$/i,
];

function isNonHotel(title: string): boolean {
  const clean = title.replace(/\s+/g, " ").trim();
  return NON_HOTEL_TITLE_PATTERNS.some((pattern) => pattern.test(clean));
}

// ---------------------------------------------------------------------------
// Metin yardımcıları
// ---------------------------------------------------------------------------

/**
 * Başlıktan otel adını çıkarır.
 *
 * Kayıtların 1328'i "Antalya Flughafen nach <OTEL> Transfer" kalıbında,
 * 306'sı ise doğrudan otel adı. Kalıba uyanlarda ön ek ve son ek atılır;
 * uymayanlar olduğu gibi bırakılır.
 */
function extractHotelName(rawTitle: string): string {
  let name = rawTitle.replace(/\s+/g, " ").trim();

  /*
   * KAYNAK VERİDE YAZIM HATALARI VAR ve kalıbı katı yazmak 17 oteli
   * "Antalya Flughafen nach …" adıyla listeye sokuyordu. Gerçek örnekler:
   *   "…nach Hotel MarsalaTransfer"        → son ekten önce boşluk yok
   *   "…nachİkiz Bungalow Pansiyon Transfer" → "nach"tan sonra boşluk yok
   *   "…nach Sultan Keykubat Suit Hotel ransfer" → "T" düşmüş
   *   "Antalya Flughafen Kamelya … Transfer"  → "nach" hiç yok
   *   "Antalya Hotel 212 Olympos transfer"    → küçük harf
   *   "…nach Sun Fire Beach Hotel"            → son ek hiç yok
   * Bu yüzden ön ek ve son ek AYRI AYRI ve toleranslı sökülür.
   */

  // 1) Ön ek: "Antalya Flughafen [nach] " / "Antalya Airport [to] "
  const prefix =
    /^Antalya\s+(?:Flughafen|Airport|Havaliman[ıi]'?n?dan)\s*(?:nach|to)?\s*/i;

  const hadPrefix = prefix.test(name);
  if (hadPrefix) name = name.replace(prefix, "");

  // 2) Son ek: "Transfer" / "transfer" / "ransfer" / "Transferi",
  //    öncesinde boşluk olsa da olmasa da.
  const suffix = /\s*T?ransfer[ıi]?$/i;
  const hadSuffix = suffix.test(name);
  if (hadSuffix) name = name.replace(suffix, "");

  /*
   * 3) Ön eki olmayıp yalnızca son eki olan kayıtlar ("Antalya Horus Paradise
   *    … Transfer") için baştaki yalın "Antalya" atılır. Bu adım SADECE son ek
   *    bulunmuşsa çalışır — aksi hâlde gerçekten "Antalya" ile başlayan bir
   *    otel adı ("Antalya Center Hotel") sakatlanırdı.
   */
  if (!hadPrefix && hadSuffix) name = name.replace(/^Antalya\s+/i, "");

  return name.replace(/\s+/g, " ").trim();
}

/**
 * Türkçe karakterleri sadeleştirip URL'de kullanılabilir kimlik üretir.
 *
 * NOT: Otel slug'ları ARTIK BUNDAN ÜRETİLMİYOR — kaynak `wp:post_name`.
 * Bu fonksiyon iki yerde kullanılmaya devam ediyor: bölge adı eşleştirmesinde
 * (`normalize`) ve post_name'i boş gelen bir kaydın son çare yedeğinde.
 */
function slugify(value: string): string {
  return value
    .toLocaleLowerCase("tr")
    .replace(/ı/g, "i")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    // Kalan aksanları (é, â …) ayrıştırıp at.
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Arama/eşleştirme için metni normalleştirir. */
function normalize(value: string): string {
  return slugify(value).replace(/-/g, " ");
}

// ---------------------------------------------------------------------------
// Bölge listesi
// ---------------------------------------------------------------------------

type Region = { slug: string; name: string };

/**
 * data/locations.ts'i OKUYARAK bölge listesini alır.
 *
 * Liste burada tekrar yazılmaz: tek kaynak o dosyadır ve oraya bir bölge
 * eklendiğinde bu script kendiliğinden onu da tanır.
 */
async function readRegions(): Promise<Region[]> {
  const source = await readFile(LOCATIONS_FILE, "utf8");

  return [...source.matchAll(/\{\s*slug:\s*"([^"]+)",\s*name:\s*"([^"]+)"\s*\}/g)]
    .map((match) => ({ slug: match[1]!, name: match[2]! }));
}

// ---------------------------------------------------------------------------
// XML akışı
// ---------------------------------------------------------------------------

type WpItem = {
  title: string;
  postName: string;
  status: string;
  postType: string;
  terms: string[];
};

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@",
  // Başlıkta &amp; &#038; gibi kaçışlar var; çözülmezse ada sızar.
  processEntities: true,
  trimValues: true,
});

/** Bir <item> XML bloğunu okunabilir bir nesneye çevirir. */
function parseItem(xml: string): WpItem | null {
  // Ad alanlı etiketler (wp:, dc:) parser'da olduğu gibi anahtar olur.
  const parsed = parser.parse(`<root>${xml}</root>`) as {
    root?: { item?: Record<string, unknown> };
  };

  const item = parsed.root?.item;
  if (!item) return null;

  const categories = item.category;
  const list = Array.isArray(categories)
    ? categories
    : categories
      ? [categories]
      : [];

  const terms = list
    .filter(
      (c): c is Record<string, string> =>
        typeof c === "object" && c !== null && (c as Record<string, string>)["@domain"] === REGION_TAXONOMY,
    )
    .map((c) => String(c["@nicename"] ?? ""))
    .filter(Boolean);

  return {
    title: String(item.title ?? ""),
    postName: String(item["wp:post_name"] ?? ""),
    status: String(item["wp:status"] ?? ""),
    postType: String(item["wp:post_type"] ?? ""),
    terms,
  };
}

/** Dosyayı satır satır okuyup her <item> bloğunu tek tek verir. */
async function* streamItems(file: string): AsyncGenerator<WpItem> {
  const reader = createInterface({
    input: createReadStream(file, { encoding: "utf8" }),
    crlfDelay: Infinity,
  });

  let buffer: string[] | null = null;

  for await (const line of reader) {
    if (line.includes("<item>")) buffer = [];
    if (!buffer) continue;

    buffer.push(line);

    if (!line.includes("</item>")) continue;

    const xml = buffer.join("\n");
    buffer = null;

    /*
     * ÖN ELEME: post type'ı tutmayan blok hiç parse edilmez. 3669 item'ın
     * 1894'ü görsel eki; hepsini parse etmek işin en pahalı kısmı olurdu.
     */
    if (!xml.includes(`<wp:post_type><![CDATA[${POST_TYPE}]]>`)) continue;

    const item = parseItem(xml);
    if (item && item.postType === POST_TYPE) yield item;
  }
}

// ---------------------------------------------------------------------------
// Bölge eşleştirme
// ---------------------------------------------------------------------------

type MatchSource = "taksonomi" | "isim" | "yok";

/**
 * Otelin bölgesini belirler.
 *
 * SIRA ÖNEMLİ:
 *   1. TAKSONOMİ — WordPress'te otel zaten bir bölgeye bağlanmış. Bu bilgi
 *      insan eliyle girilmiş, dolayısıyla isimden tahmin etmekten çok daha
 *      güvenilir. Örneğin "Belek Beach Resort" adı "Belek" diyor ama
 *      taksonomisi Boğazkent — doğru olan taksonomidir.
 *   2. İSİM — taksonomi yoksa (46 kayıt) otel adında bölge adı aranır.
 *   3. Hiçbiri tutmazsa FALLBACK_REGION.
 */
function resolveRegion(
  item: WpItem,
  regions: Region[],
  regionSlugs: Set<string>,
): { region: string; source: MatchSource } {
  for (const term of item.terms) {
    if (NON_REGION_TERMS.has(term)) continue;
    // Çeviri eklentisinin ürettiği "-tr" kopyaları bölge değil.
    if (term.endsWith("-tr")) continue;

    const mapped = REGION_ALIASES[term] ?? term;
    if (regionSlugs.has(mapped)) return { region: mapped, source: "taksonomi" };
  }

  const haystack = ` ${normalize(extractHotelName(item.title))} `;

  /*
   * Uzun bölge adları önce denenir: "kizilagac manavgat" ile "manavgat"
   * ikisi de eşleşiyorsa daha belirgin olanı kazanmalı.
   */
  const byLength = [...regions].sort((a, b) => b.name.length - a.name.length);

  for (const region of byLength) {
    for (const candidate of [region.name, region.slug]) {
      const needle = normalize(candidate).replace(/\s+/g, " ").trim();
      // Kelime sınırıyla ara: "kas" (Kaş) "kasaba" içinde eşleşmesin.
      if (needle && haystack.includes(` ${needle} `)) {
        return { region: region.slug, source: "isim" };
      }
    }
  }

  return { region: FALLBACK_REGION, source: "yok" };
}

// ---------------------------------------------------------------------------
// Çıktı
// ---------------------------------------------------------------------------

type Hotel = { id: number; name: string; slug: string; region: string };

/** data/hotels.ts içindeki HOTELS dizisini yeni veriyle değiştirir. */
async function writeHotels(hotels: Hotel[]): Promise<void> {
  const source = await readFile(TARGET_FILE, "utf8");

  const startMarker = "export const HOTELS: readonly Hotel[] = [";
  const start = source.indexOf(startMarker);
  if (start === -1) {
    throw new Error(
      `data/hotels.ts içinde "${startMarker}" bulunamadı — dosya yapısı değişmiş olabilir. Yazma iptal edildi.`,
    );
  }

  const end = source.indexOf("\n];", start);
  if (end === -1) {
    throw new Error("HOTELS dizisinin sonu bulunamadı. Yazma iptal edildi.");
  }

  const body = hotels
    .map(
      (h) =>
        `  { id: ${h.id}, name: ${JSON.stringify(h.name)}, slug: ${JSON.stringify(h.slug)}, region: ${JSON.stringify(h.region)} },`,
    )
    .join("\n");

  const next =
    source.slice(0, start + startMarker.length) +
    "\n" +
    body +
    source.slice(end);

  await writeFile(TARGET_FILE, next, "utf8");
}

// ---------------------------------------------------------------------------
// Ana akış
// ---------------------------------------------------------------------------

async function main(): Promise<void> {
  const regions = await readRegions();
  const regionSlugs = new Set(regions.map((r) => r.slug));
  console.log(`data/locations.ts → ${regions.length} bölge okundu.`);

  const hotels: Hotel[] = [];
  const usedSlugs = new Map<string, number>();
  const sources: Record<MatchSource, number> = {
    taksonomi: 0,
    isim: 0,
    yok: 0,
  };

  let seen = 0;
  let skippedStatus = 0;
  let skippedEmpty = 0;
  const duplicates: string[] = [];
  const unmatched: string[] = [];
  const nonHotels: string[] = [];
  /** post_name'i boş olduğu için slug'ı addan üretilen kayıtlar. */
  const generatedSlugs: string[] = [];
  let fromPostName = 0;

  for await (const item of streamItems(EXPORT_FILE)) {
    seen += 1;

    if (item.status !== ACCEPTED_STATUS) {
      skippedStatus += 1;
      continue;
    }

    const name = extractHotelName(item.title);

    /*
     * ELEME İKİ KEZ DENENİR: ham başlıkta ve ayıklanmış adda.
     *
     * Bölge sayfalarının bir kısmı uzun kalıbın İÇİNE gizlenmiş:
     * "Antalya Flughafen nach Olimpos VIP Transfer" ham hâlde otel kaydı gibi
     * görünür, ancak ön ek/son ek atıldıktan sonra "Olimpos VIP" olduğu
     * ortaya çıkar. Yalnızca ham başlığa bakmak bunların 12'sini kaçırıyordu.
     */
    if (isNonHotel(item.title) || isNonHotel(name)) {
      nonHotels.push(item.title.replace(/\s+/g, " ").trim());
      continue;
    }
    if (!name) {
      skippedEmpty += 1;
      continue;
    }

    /*
     * SLUG'IN KAYNAĞI: wp:post_name — ADDAN ÜRETİLMEZ.
     *
     * NEDEN: canlı sitede bu 1578 sayfa zaten bu adreslerle indekslenmiş
     * durumda (/hoteltransfer/antalya-flughafen-nach-grand-cortez-resort-
     * hotel-transfer/). Adı sadeleştirip kısa slug üretmek adreslerin
     * TAMAMINI değiştirir ve birikmiş arama sıralamasını sıfırlar.
     * post_name kullanmak, bu Next.js uygulaması WordPress'in yerine
     * geçtiğinde adreslerin birebir aynı kalmasını sağlar.
     *
     * post_name doğrudan güvenlidir: WordPress onu kendisi sadeleştirir
     * (yalnızca a-z, 0-9, tire) ve post type içinde BENZERSİZ olmasını
     * garanti eder.
     */
    let slug = item.postName.trim();
    let slugFromPostName = true;

    if (!slug) {
      // Savunma amaçlı: export'ta post_name'i boş bir kayıt çıkarsa adres
      // üretimi durmasın. Bu durumda adres canlı siteyle UYUŞMAZ, o yüzden
      // rapora ayrıca yazılır.
      slug = slugify(name);
      slugFromPostName = false;
      generatedSlugs.push(`${name} → ${slug}`);
    }

    if (!slug) {
      skippedEmpty += 1;
      continue;
    }

    if (slugFromPostName) fromPostName += 1;

    /*
     * ÇAKIŞMA KORUMASI — post_name ile pratikte hiç devreye girmez.
     *
     * WordPress aynı post type içinde iki kaydın aynı post_name'e sahip
     * olmasına izin vermez (ikincisine kendiliğinden "-2" ekler), dolayısıyla
     * export'tan gelen slug'lar zaten benzersizdir. Kontrol yine de duruyor:
     * yedek slug üretimi devreye girerse ya da ileride veri kaynağı
     * değişirse, iki otelin aynı adrese düşüp birinin sayfasının hiç
     * açılmaması sessizce olmasın.
     */
    const previous = usedSlugs.get(slug);
    if (previous !== undefined) {
      const next = previous + 1;
      usedSlugs.set(slug, next);
      duplicates.push(`${name} → ${slug}-${next}`);
      slug = `${slug}-${next}`;
    } else {
      usedSlugs.set(slug, 1);
    }

    const { region, source } = resolveRegion(item, regions, regionSlugs);
    sources[source] += 1;
    if (source === "yok") unmatched.push(name);

    hotels.push({ id: hotels.length + 1, name, slug, region });
  }

  // Alfabetik sıra: dosyayı elle gözden geçirmek kolaylaşsın.
  hotels.sort((a, b) => a.name.localeCompare(b.name, "tr"));
  hotels.forEach((hotel, index) => {
    hotel.id = index + 1;
  });

  await writeHotels(hotels);

  // --- Özet ---------------------------------------------------------------
  const withRegion = sources.taksonomi + sources.isim;

  console.log("\n──────────── ÖZET ────────────");
  console.log(`Dosyadaki ${POST_TYPE} kaydı      : ${seen}`);
  console.log(`  yayında olmadığı için atlanan  : ${skippedStatus}`);
  console.log(`  otel olmadığı için atlanan     : ${nonHotels.length}  (bölge sayfaları)`);
  console.log(`  adı boş olduğu için atlanan    : ${skippedEmpty}`);
  console.log(`YAZILAN OTEL                     : ${hotels.length}`);
  console.log("");
  console.log(`Slug'ı wp:post_name'den gelen    : ${fromPostName}`);
  console.log(`Slug'ı addan ÜRETİLEN (yedek)    : ${generatedSlugs.length}`);
  console.log("");
  console.log(`Bölgesi bulunan                  : ${withRegion}`);
  console.log(`  taksonomiden (güvenilir)       : ${sources.taksonomi}`);
  console.log(`  otel adından tahmin            : ${sources.isim}`);
  console.log(`"${FALLBACK_REGION}" kalan (elle düzeltilecek) : ${sources.yok}`);

  if (nonHotels.length > 0) {
    console.log(`\nOtel sayılmayıp ELENEN ${nonHotels.length} kayıt (bölge açılış sayfaları):`);
    for (const title of nonHotels) console.log(`  ${title}`);
  }

  if (duplicates.length > 0) {
    console.log(`\nAynı slug'a düşen ${duplicates.length} kayıt (sonuna sayı eklendi):`);
    for (const line of duplicates.slice(0, 20)) console.log(`  ${line}`);
    if (duplicates.length > 20) console.log(`  … ve ${duplicates.length - 20} tane daha`);
  }

  if (unmatched.length > 0) {
    console.log(`\n"${FALLBACK_REGION}" kalan oteller:`);
    for (const name of unmatched.slice(0, 40)) console.log(`  ${name}`);
    if (unmatched.length > 40) console.log(`  … ve ${unmatched.length - 40} tane daha`);
  }

  if (generatedSlugs.length > 0) {
    console.log(
      `\n⚠ post_name'i boş olduğu için adresi CANLI SİTEDEN FARKLI olacak ${generatedSlugs.length} kayıt:`,
    );
    for (const line of generatedSlugs) console.log(`  ${line}`);
  }

  /*
   * ADRES DOĞRULAMASI: üretilen slug'ların canlı sitedeki adreslerle birebir
   * aynı olduğunu göstermek için örnekler basılır. Kısa ve uzun biçimden
   * karışık seçilir — canlı sitede her iki kalıp da var.
   */
  console.log("\n──── CANLI SİTE ADRES KARŞILAŞTIRMASI (örnekler) ────");

  const shortOnes = hotels.filter((h) => h.slug.length < 30).slice(0, 4);
  const longOnes = hotels.filter((h) => h.slug.length >= 45).slice(0, 5);

  for (const hotel of [...shortOnes, ...longOnes]) {
    console.log(`  ${hotel.name}`);
    console.log(`    https://antalyaprivatviptransfer.de/hoteltransfer/${hotel.slug}/`);
  }

  console.log("\ndata/hotels.ts güncellendi.");
}

main().catch((error: unknown) => {
  console.error("\nHATA:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
