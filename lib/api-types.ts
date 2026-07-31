/**
 * API route'ları ile form bileşenleri arasındaki ortak sözleşme.
 *
 * Bu dosya bilerek bağımlılıksızdır (next/server dahil hiçbir şey import etmez),
 * böylece client bileşenleri sunucu modüllerini paketlerine çekmeden aynı
 * tipleri kullanabilir.
 */

/** Alan adı → o alana ait ilk hata mesajı. */
export type FieldErrors = Record<string, string>;

export type ApiSuccess = {
  ok: true;
  message?: string;
  /**
   * Başarıdan sonra gidilecek adres.
   *
   * Giriş cevabında kullanılır: hedef panel kullanıcının ROLÜNE bağlıdır ve
   * rolü client bilmez (bilmemeli de). Sunucu doğru adresi hesaplayıp burada
   * döner, form da oraya yönlendirir.
   */
  redirectTo?: string;
};

export type ApiFailure = {
  ok: false;
  /** Formun üstünde gösterilecek genel mesaj. */
  message: string;
  /** Input'ların altında gösterilecek alan bazlı mesajlar. */
  fieldErrors?: FieldErrors;
};

export type ApiResponse = ApiSuccess | ApiFailure;
