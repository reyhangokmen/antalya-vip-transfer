/**
 * HAKKIMIZDA SAYFASI — İSTATİSTİK SAYAÇLARI.
 *
 * Yalnızca RAKAMLAR burada durur; etiket metinleri messages/*.ts içindeki
 * `about.stats.labels` altındadır (üç dile çevrildikleri için).
 *
 * Rakamları güncellemek için tek yapılacak şey aşağıdaki `value` alanlarını
 * değiştirmektir; sayaç animasyonu ve düzen kendiliğinden uyum sağlar.
 */

/** Sözlükteki `about.stats.labels` anahtarları. */
export type AboutStatKey = "years" | "drivers" | "vehicles" | "customers";

export type AboutStat = {
  key: AboutStatKey;
  /** Sayaç bu değere kadar sayar. */
  value: number;
  /**
   * Sayının SONUNA eklenen statik metin.
   *
   * Animasyona DAHİL DEĞİLDİR: "+" işareti sayının bir parçası gibi
   * sayılmaz, rakam hedefe ulaştığında yanında zaten duruyordur.
   */
  suffix: string;
};

export const ABOUT_STATS: readonly AboutStat[] = [
  { key: "years", value: 5, suffix: "+" },
  { key: "drivers", value: 20, suffix: "+" },
  { key: "vehicles", value: 50, suffix: "+" },
  { key: "customers", value: 1000, suffix: "+" },
];

/** Sayma animasyonunun toplam süresi (ms). */
export const COUNTER_DURATION_MS = 1800;

/**
 * Sayaç ekranda en sık kaç ms'de bir güncellenir.
 *
 * requestAnimationFrame saniyede ~60 kare üretir (≈17 ms). Her karede
 * güncellemek 1000 gibi büyük sayılarda gözü yoran bir titreşim yaratıyor;
 * 25 ms'e seyrekleştirince artışlar hem okunabilir hem akıcı kalıyor.
 * Küçük sayılarda (5, 20) zaten adım adım artmış olur, 1'er 1'er beklemez.
 */
export const COUNTER_TICK_MS = 25;
