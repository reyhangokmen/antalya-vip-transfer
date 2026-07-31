/**
 * TÜRKÇE SÖZLÜK — DİĞER DİLLERİN ŞABLONU.
 *
 * Bu dosya aynı zamanda `Dictionary` tipinin KAYNAĞIDIR (bkz. dosya sonu).
 * Buraya yeni bir anahtar eklendiğinde en.ts ve de.ts derleme hatası verir;
 * yani bir çeviri unutulursa build kırılır, sessizce Türkçe metin sızmaz.
 *
 * Değişken içeren metinler `{anahtar}` biçiminde yer tutucu kullanır ve
 * lib/i18n/format.ts içindeki `t()` ile doldurulur. Sözlükte fonksiyon
 * TUTULMAZ: bu metinlerin bir kısmı client bileşenlere prop olarak geçiyor ve
 * fonksiyonlar sunucudan tarayıcıya taşınamaz.
 */

const tr = {
  site: {
    tagline: "Antalya Privat VIP Transfer",
    /** Ana sayfa dışındaki sayfaların <title> şablonu. */
    titleTemplate: "%s · Kalypso Exclusive",
    defaultDescription:
      "Antalya havalimanı VIP privat transfer — otellere, villalara ve özel adreslere sabit fiyatlı, profesyonel şoförlü transferler.",
  },

  nav: {
    home: "Ana Sayfa",
    hotels: "Hotels",
    about: "Hakkımızda",
    references: "Referanslarımız",
    blog: "Blog",
    contact: "İletişim",
    booking: "Rezervasyon",
  },

  a11y: {
    logo: "{site} — ana sayfa",
    mainMenu: "Ana menü",
    mobileMenu: "Mobil ana menü",
    footerMenu: "Alt bilgi menüsü",
    openMenu: "Menüyü aç",
    closeMenu: "Menüyü kapat",
    languageGroup: "Dil seçimi",
    switchTo: "{language} diline geç",
    socialProfile: "{site} {network} sayfası",
    skipToContent: "İçeriğe geç",
    whatsapp: "WhatsApp ile iletişime geçin",
  },

  hero: {
    eyebrow: "Antalya · Kalypso Exclusive",
    title: "Antalya VIP Havalimanı Transferi",
    subtitle:
      "Güvenli ve konforlu VIP transferler — havalimanından otellere, villalara ve adreslere, profesyonel şoförlerle.",
    imageAlt: "Antalya havalimanı VIP transfer aracı ve karşılama hizmeti",
    ctaPrimary: "Hemen Rezervasyon Yap",
    ctaSecondary: "Fiyat listesini gör",
    priceFrom: "Tek yön transferler {price}'dan başlar.",
    highlights: [
      "Sabit ve şeffaf fiyatlar",
      "Uçuş takipli karşılama",
      "Sertifikalı profesyonel şoförler",
    ],
  },

  quickBooking: {
    formLabel: "Hızlı rezervasyon",
    pickup: "Alış Noktası",
    dropoff: "Varış Noktası",
    selectPlaceholder: "Lütfen seçin",
    adults: "Yetişkin",
    children: "Çocuk",
    currency: "Para Birimi",
    submit: "Devam Et",
    note: "Bu adımda rezervasyon oluşmaz; seçimleriniz rezervasyon formuna taşınır.",
    errorRequired: "Lütfen alış ve varış noktasını seçin.",
    errorSameLocation: "Alış ve varış noktası aynı olamaz",
    /**
     * İki alan aynı bölgeye düştüğünde karşı seçim temizlenir ve bu mesaj
     * gösterilir. Hata değil bilgilendirme olduğu için `role="status"`.
     */
    resetNotice:
      "Alış ve varış noktası aynı olamayacağı için diğer seçiminiz temizlendi. Lütfen yeniden seçin.",
  },

  social: {
    /* Bölümün üst etiketi marka adıdır ve çevrilmez; bileşen onu
       data/site.ts → SITE_NAME üzerinden alır. */
    title: "Sosyal Medya",
    description:
      "Kurumumuz hakkında detaylı bilgi edinmek ve kullanıcı deneyimlerini incelemek için sosyal medya platformlarımızı ziyaret edebilirsiniz.",
    /** Logo kartlarının ekran okuyucu etiketleri. */
    ariaLabels: {
      tripadvisor: "Tripadvisor'da yorumlarımızı görün (yeni sekmede açılır)",
      google:
        "Google Haritalar'da işletme profilimizi görün (yeni sekmede açılır)",
      instagram: "Instagram sayfamızı görüntüleyin (yeni sekmede açılır)",
    },
  },

  services: {
    eyebrow: "Hizmetlerimiz",
    title: "Antalya Havalimanından ve Şehir İçi Transfer Hizmetleri",
    story1:
      "2020 yılında Antalya'da kurulan Kalypso Exclusive, tek bir araçla çıktığı yolda bugün yerli ve yabancı binlerce misafire havalimanı ve şehir içi transfer hizmeti veriyor. İşe başlarken hedefimiz basitti: tatilin ilk ve son yarım saatini bir stres kaynağı olmaktan çıkarmak.",
    story2:
      "Bugün ekonomik, lüks ve ultra lüks olmak üzere üç segmentte araç seçeneği sunuyoruz. İster tek başınıza kısa bir iş seyahatindesiniz, ister kalabalık bir aileyle iki haftalık tatildesiniz — bütçenize ve bagajınıza uygun bir araç mutlaka var.",
    cta: "Hakkımızda",
    features: {
      airport: {
        title: "Havalimanı Transferi",
        description:
          "Uçuşunuzu takip eder, rötar olsa bile terminal çıkışında isim tabelasıyla karşılarız. Bagajınızı biz taşır, doğrudan aracınıza geçersiniz.",
      },
      support: {
        title: "7/24 Canlı Destek",
        description:
          "Üç ofisimizle (Antalya Havalimanı, Antalya Şehir Merkezi, Alanya Merkez) günün her saati ulaşılabiliriz. Gece varışlarında da hattın ucunda gerçek bir insan vardır.",
      },
      fleet: {
        title: "Geniş Araç Filosu",
        description:
          "Ekonomik, lüks ve ultra lüks segmentlerde bakımlı araçlar. Kalabalık aileler, golf ekipmanı veya bebek koltuğu gibi ihtiyaçlara göre araç eşleştiririz.",
      },
      payment: {
        title: "Güvenli Ödeme Seçenekleri",
        description:
          "Şoföre nakit ya da kredi kartıyla ödeme yapabilirsiniz. Fiyat rezervasyon anında sabitlenir; yolda sürpriz ek ücret çıkmaz.",
      },
    },
  },

  references: {
    eyebrow: "Referanslarımız",
    title: "Referanslarımız – Antalya Transferinde Gerçek Deneyimler",
    description:
      "Havalimanı karşılamasından otel kapısına kadar her yolculuk bizim için bir referans. Aşağıdaki kareler, misafirlerimizle paylaştığımız gerçek transferlerden.",
    cta: "Referanslarımız",
    /** Lightbox kapatma butonunun erisilebilirlik etiketi. */
    closeLightbox: "Büyütülmüş görseli kapat",
  },

  pricing: {
    eyebrow: "Fiyat listesi",
    title: "Antalya Havalimanından Transfer Fiyatları",
    description:
      "Her bütçeye uygun, şeffaf ve adil fiyatlarla güvenilir transfer ortağınız. Aşağıdaki ücretler tek yön ve araç başınadır; rezervasyon anında sabitlenir.",
    note: "Listede bulamadığınız bir bölge mi var? Antalya'nın tamamına ve çevre illere transfer düzenliyoruz — bize yazın, size özel fiyat çıkaralım.",
    cta: "Rezervasyon Yap",
  },

  blog: {
    eyebrow: "Blog",
    title:
      "Blog – Antalya Havalimanı Transferi Hakkında Seyahat İpuçları ve Bilgiler",
    description:
      "Terminal çıkışından otel resepsiyonuna kadar geçen süreci kolaylaştıracak notlar, rota önerileri ve sık sorulan soruların cevapları.",
    readingTime: "{minutes} dk okuma",
    readMore: "Devamını oku",
    cta: "Tüm Yazılar",
    /** Yatay kaydırılan kart şeridinin erişilebilirlik etiketleri. */
    carouselRegion: "Blog yazıları — yatay kaydırılabilir liste",
    carouselPrevious: "Önceki yazılar",
    carouselNext: "Sonraki yazılar",
  },

  footer: {
    brandDescription:
      "2020'den bu yana Antalya Havalimanı'ndan otellere, villalara ve özel adreslere sabit fiyatlı VIP transfer hizmeti veriyoruz.",
    contactHeading: "İletişim",
    phoneHeading: "Telefon",
    sitemapHeading: "Site Haritası",
    locationHeading: "Bizi Ziyaret Edin",
    /** iframe'in title özniteliği — ekran okuyucular bunu duyurur. */
    mapTitle: "Kalypso Exclusive konumu — Aksu, Antalya haritası",
    openInMaps: "Google Haritalar'da Aç",
    rights: "© {year} Kalypso Exclusive. Tüm hakları saklıdır.",
    bottomNote: "Antalya Havalimanı VIP Privat Transfer · Antalya, Türkiye",
    phoneLabels: {
      airport: "Antalya Havalimanı Ofisi",
      city: "Antalya Şehir Merkezi Ofisi",
      alanya: "Alanya Merkez Ofisi",
      whatsapp: "WhatsApp / 7/24 Destek",
    },
  },

  comingSoon: {
    eyebrow: "Yakında",
    body: "Bu sayfanın içeriği hazırlanıyor. Bu arada rezervasyonunuzu oluşturabilir ya da doğrudan bize ulaşabilirsiniz.",
    ctaBooking: "Rezervasyon Yap",
    ctaHome: "Ana sayfaya dön",
  },

  bookingSummary: {
    heading: "Seçimleriniz",
    pickup: "Alış noktası",
    dropoff: "Varış noktası",
    passengers: "Yolcu",
    currency: "Para birimi",
    reference: "Referans ücret",
    /** Örn. "2 yetişkin, 1 çocuk (toplam 3)" */
    passengersValue: "{adults} yetişkin{children} (toplam {total})",
    childrenPart: ", {count} çocuk",
    oneWay: "{price} · tek yön",
    titleWithRegion: "{region} Transfer Rezervasyonu",
  },

  common: {
    /** Fiyat listesinde satırı olmayan tek "bölge": havalimanının kendisi. */
    airport: "Antalya Havalimanı",
    required: "*",
    optional: "(opsiyonel)",
  },

  /** Ana sayfadaki 3 adımlı rezervasyon sihirbazı. */
  wizard: {
    back: "← Geri",
    stepLabel: "Adım {current} / {total}",

    step2: {
      title: "Lütfen size uygun aracı seçin",
      route: "{pickup} → {dropoff}",
      includedServices: "Dahil Hizmetler",
      oneWay: "Tek yön: {price}",
      roundTrip: "Gidiş-dönüş: {price}",
      bookNow: "✓ ŞİMDİ REZERVASYON",
      priceNote: "* Fiyat tüm araç içindir, kişi başı değildir.",
      priceOnRequest: "Fiyat için iletişime geçin",
      priceOnRequestNote:
        "Bu rota için otomatik fiyat hesaplanamıyor. Lütfen bizimle iletişime geçin; size özel fiyat çıkaralım.",
      currencyNote:
        "Fiyatlar EUR üzerindendir. Seçtiğiniz {currency} karşılığı rezervasyon onayında bildirilir.",
    },

    step3: {
      /* TODO: Şimdilik statik. Kullanıcı tarih/saat girdikten sonra iniş
         saatine 12 saatten az kaldıysa bu banner kırmızıya dönecek şekilde
         geliştirilebilir. */
      warningBanner:
        "İniş saatine 12 saatten az kaldıysa, lütfen bizimle +90 553 232 34 04 numarasından iletişime geçiniz.",

      personalHeading: "Kişisel Bilgiler",
      fullName: "Ad Soyad",
      email: "E-posta",
      phone: "Telefon",
      phoneCountry: "Ülke kodu",
      notes: "Ek notlar",

      flightHeading: "Uçuş Bilgileri (Varış)",
      arrivalDate: "Varış tarihi",
      day: "Gün",
      month: "Ay",
      year: "Yıl",
      arrivalTime: "Varış saati",
      hour: "Saat",
      minute: "Dakika",
      flightNumber: "Uçuş numarası",
      airline: "Havayolu / Açıklama",
      dropoffAddress: "Varış noktası (otel veya adres)",

      summaryHeading: "Özet",
      vehicle: "Araç",
      route: "Rota",
      passengers: "Yolcular",
      passengersValue: "{adults} yetişkin | {children} çocuk",
      tripType: "Transfer türü",
      tripOneWay: "Tek yön",
      tripRoundTrip: "Gidiş-dönüş",
      vehiclePrice: "Araç ücreti",
      total: "Toplam tutar",

      extrasHeading: "Ekstralar",
      addChildSeat: "Çocuk koltuğu ekle +",
      addOnboard: "Araç içi ekstralar +",
      extraUnitPrice: "{price} / adet",

      /*
       * Onay metni ÜÇ PARÇAYA bölünmüştür çünkü ortasında gizlilik
       * politikasına giden bir bağlantı var; `t()` düz metin döndürdüğü için
       * bağlantı tek bir dizeye gömülemez. Parçalar dilin kendi cümle
       * yapısına göre bölünür — Almancada bağlantı cümlenin ortasında,
       * Türkçede başındadır.
       */
      privacyBefore: "",
      privacyLinkText: "Gizlilik ve güvenlik politikası",
      privacyAfter:
        " ile iptal ve iade koşullarını okudum ve kabul ediyorum.",
      submit: "Rezervasyon oluştur",
      submitting: "Gönderiliyor…",
    },

    confirmation: {
      eyebrow: "Teşekkürler",
      title: "Rezervasyonunuz Alındı",
      body: "Talebinizi aldık. Ekibimiz kısa süre içinde onaylayıp size dönecek. Rezervasyon kodunuzu not almanızı öneririz.",
      codeLabel: "Rezervasyon kodu",
      emailNote:
        "Onay e-postası {email} adresine gönderildi. Gelen kutunuzda göremezseniz spam klasörünü kontrol edin.",
      newBooking: "Yeni rezervasyon yap",

      /** Sayfanın en üstünde, koda ulaşmanın önemini vurgulayan şerit. */
      saveWarning:
        "Lütfen bu rezervasyon kodunu not alın veya bu sayfayı kaydedin.",

      copy: "Kopyala",
      copied: "Kopyalandı ✓",
      /** Pano izni verilmezse (tarayıcı engeli) gösterilir. */
      copyFailed: "Kopyalanamadı — kodu elle seçebilirsiniz.",

      whatsappCta: "Rezervasyonumu WhatsApp'tan Bildir",
      /**
       * Butonun OTOMATİK GÖNDERİM YAPMADIĞINI açıkça söyler. Kullanıcı
       * "bildirdim" sanıp mesajı göndermeden kapatırsa işletmeye hiçbir şey
       * ulaşmaz; bu not o yanlış anlamayı engelliyor.
       */
      whatsappNote:
        "WhatsApp uygulamanız hazır bir mesajla açılacak; göndermek için \"Gönder\"e basmanız yeterli.",

      /**
       * Müşterinin KENDİ WhatsApp'ından işletmeye göndereceği mesaj.
       * Yer tutucular: {code} {route} {date}
       */
      whatsappMessage:
        "Merhaba, yeni bir rezervasyon oluşturdum.\nPNR Kodu: {code}\nRota: {route}\nTarih: {date}\nRezervasyonum hakkında bilgi almak istiyorum.",

      /** Rota/tarih bilinmiyorsa (yer imiyle dönüldüğünde) kullanılır. */
      whatsappMessageShort:
        "Merhaba, rezervasyonum hakkında bilgi almak istiyorum.\nPNR Kodu: {code}",

      /** Yer imiyle geri dönen ziyaretçiye gösterilen başlık. */
      savedTitle: "Rezervasyon Kodunuz",
      savedBody:
        "Bu kodu rezervasyonunuzla ilgili her yazışmada kullanabilirsiniz. Ayrıntılar onay e-postanızda yer alıyor.",
    },

    errors: {
      generic: "Bir şeyler ters gitti. Lütfen tekrar deneyin.",
      checkFields: "Lütfen işaretli alanları kontrol edin.",
    },
  },

  /** /blog liste sayfası. */
  blogPage: {
    title: "Antalya Seyahat Rehberi ve VIP Transfer Kaynağınız",
    intro1:
      "Antalya yalnızca bir tatil beldesi değil: Türk Rivierası'nın kilometrelerce uzanan sahilleri, dağ eteklerine kurulmuş antik kentleri ve Kaleiçi'nin dar sokaklarındaki canlı dokusu aynı şehirde buluşuyor. Bu blogda pratik Antalya seyahat ipuçlarını, özenle seçilmiş gezi rotalarını ve havalimanı transferi hakkında bilmeniz gerekenleri paylaşıyoruz.",
    intro2:
      "Tatilinizi planlıyor, bölgenin en güzel noktalarını keşfetmek istiyor ya da özel bir VIP transferin klasik bir taksiden neden daha konforlu — çoğu zaman da daha uygun — olduğunu merak ediyorsanız yazılarımız havalimanı varışından son gezilecek yere kadar size eşlik ediyor. Anlattıklarımız ilk elden deneyimlerimize dayanıyor.",
    /** Kart üzerindeki kategori etiketleri. */
    categories: {
      general: "Genel",
    },
    readingTime: "{minutes} dk okuma",
    empty: "Henüz yazı yayınlanmadı.",
    /** /blog/[slug] yer tutucusu. */
    detailPlaceholder: "İçerik yakında eklenecek.",
    backToList: "← Tüm yazılar",
  },

  /** Hotels sayfası. */
  hotels: {
    title: "Antalya Havalimanından Otelinize Transfer",
    intro1:
      "Kalypso Exclusive için havalimanından otele gitmek bir yer değiştirme değil, tatilin ilk saatidir. Bu yüzden her transferi güvenlik, konfor ve kişisel ilgiyi bir arada tutan bir deneyime dönüştürüyoruz. Araçlarımız her yolculuk öncesi hijyen ve güvenlik kontrolünden geçer; talep etmeniz hâlinde çocuk koltuğu, WiFi, soğuk ikram ve kişisel klima ayarı sizi bekler.",
    intro2:
      "Şoförlerimiz yalnızca güvenli sürüş için değil, iyi bir karşılama için de eğitimlidir. Yolculuk boyunca bölgeyi tanıyan biriyle seyahat edersiniz: nerede yemek yenir, hangi koy sabah sakin olur, otelinize giden yolda ne vardır — sormanız yeterli.",
    locationsHeading: "Bölgeler",
    allLocations: "Tüm bölgeler",
    chooseLocation: "Bölge seçin",
    searchPlaceholder: "Otel adı ile ara…",
    emptyResult: "Bu kriterlere uygun otel bulunamadı",
    unknownRegion: "Bölge belirtilmemiş",
    /** Örn. "48 otel · Sayfa 2 / 3" */
    resultSummary: "{count} otel · Sayfa {page} / {pages}",
    previous: "Önceki",
    next: "Sonraki",
    last: "Son",
  },

  /**
   * Otel detay sayfası — /tr/hoteltransfer/<otel-slug>.
   *
   * Metin TÜM OTELLER İÇİN AYNI ŞABLONDUR; `{hotel}` yer tutucusu otel adıyla
   * doldurulur. Böylece 100+ otel için 100+ metin yazmak gerekmez.
   */
  /**
   * ODAK ANAHTAR KELİME = OTEL ADI.
   *
   * `{hotel}` yer tutucusu her sayfada o otelin adıyla doldurulur. Anahtar
   * kelime yerleşimi bilinçlidir: başlıkta en başta, H2'de, İLK PARAGRAFIN
   * İLK CÜMLELERİNDE, görsel alt metninde ve gövdede toplam 5 kez.
   * ~300 kelimelik metinde 5 geçiş ≈ %1,7 yoğunluk — doğal aralık.
   *
   * TÜRKÇE EK SORUNU: "{hotel}'na / 'ne / 'ya" biçimindeki yönelme eki otel
   * adının son ünlüsüne göre değişir ("Kayalar'a", "Hotel'e", "Side'ye") ve
   * 100+ rastgele ad için güvenilir üretilemez. Bu yüzden metin EK GEREKTİRMEYEN
   * kalıplarla ("... için", "... misafirleri", "... transferi") yazıldı —
   * hem dilbilgisi her adda doğru kalıyor hem de anahtar kelime TAM EŞLEŞME
   * hâlinde korunuyor, ki arama motoru için daha değerli.
   */
  hotelDetail: {
    eyebrow: "Otel transferi",
    /** H2 — odak anahtar kelime içerir. */
    subtitle: "Antalya Havalimanından {hotel} için VIP Transfer",
    /** Başlığın altındaki ince rota satırı. */
    route: "Antalya Havalimanı → {hotel}",
    imageAlt: "{hotel} VIP transfer aracı",
    cta: "Hızlı Rezervasyon",
    metaTitle:
      "{hotel} Transfer | Antalya Havalimanından VIP Ulaşım - Kalypso Exclusive",
    metaDescription:
      "{hotel} için Antalya Havalimanından özel, güvenli ve sabit fiyatlı VIP transfer. Konforlu ve dakik ulaşım için hemen rezervasyon yapın.",
    /** JSON-LD `Service.name` alanı. */
    schemaName: "Antalya Havalimanı - {hotel} VIP Transfer",
    paragraphs: [
      "Antalya, Türkiye'nin en popüler tatil destinasyonlarından biri olarak her yıl milyonlarca yerli ve yabancı misafiri ağırlıyor. Bu yolculuğun ilk durağı Antalya Havalimanı; tatilin nasıl başlayacağını çoğu zaman terminalden çıktıktan sonraki ilk yarım saat belirliyor. Kalypso Exclusive, {hotel} için özel VIP transfer hizmetiyle bu yarım saati bekleme ve pazarlık yerine sakin bir başlangıca dönüştürüyor. {hotel} misafirleri uçaktan iner inmez kendilerini bekleyen araca biniyor.",
      "Şoförümüz uçuşunuzu takip eder; rötar olsa bile terminal çıkışında isminizin yazılı olduğu tabelayla sizi karşılar, bagajınızı taşır ve doğrudan aracınıza geçmenizi sağlar. Filomuzdaki her araç yolculuk öncesi hijyen ve güvenlik kontrolünden geçer: WiFi, kişisel klima ayarı, soğuk ikram ve talep etmeniz hâlinde çocuk koltuğu yol boyunca yanınızdadır. {hotel} transferinin süresi güne ve trafiğe göre değişebildiği için operasyon ekibimiz güncel yol durumunu izler, şoförü o an için en hızlı ve en güvenli rotaya yönlendirir. Tek başına seyahat eden bir iş insanı da kalabalık bir aile de bu otel için uygun araç seçeneğini bulur; {hotel} misafirlerinin bagaj hacmi ve koltuk ihtiyacı rezervasyon sırasında birlikte belirlenir.",
      "Fiyat rezervasyon anında sabitlenir; yolda sürpriz ek ücret çıkmaz ve uçuşunuz rötar yaparsa bekleme süresi için ayrıca ücret talep etmiyoruz. Online rezervasyon birkaç dakika sürer: varış noktanızı, tarihi ve araç tipini seçmeniz yeterli, gerisini biz hallederiz. 2020'den bu yana bölgede çalışan, sertifikalı şoförlerden oluşan bir ekiple yola çıkıyorsunuz; binlerce misafiri havalimanından otellerine biz taşıdık ve bu deneyim her yeni transferde yanınızda. {hotel} için transferinizi şimdi ayırtın; otelin kapısına bavulunuzu taşımaktan yorulmadan, stressiz, dakik ve şık bir varış sizi bekliyor.",
    ],
  },

  /**
   * BÖLGE TRANSFER SAYFASI — /hoteltransfer/antalya-havalimani-<bölge>-vip-transfer
   *
   * ODAK ANAHTAR KELİME: "Antalya Havalimanı {region} VIP Transfer".
   * Yerleşimi bilinçlidir ve şu noktalarda geçer:
   *   1. H1 (`title`)
   *   2. Giriş paragrafının ilk cümlesi (ilk 100 kelime içinde)
   *   3. "Mesafe & Sürüş Süresi" H3 başlığı
   *   4. Aynı bölümün gövdesi
   *   5. Kapanış/rezervasyon bölümü
   * Toplam 5 geçiş; kalan metinlerde bilerek "bu transfer", "yolculuk" gibi
   * dolaylı ifadeler kullanılır — aynı öbeği her paragrafa sıkıştırmak
   * "keyword stuffing" olurdu.
   *
   * BÖLGEYE ÖZEL OLAN TEK ŞEY: bölge adı, mesafe ve süre. Diğer bölümler
   * 45 bölgenin hepsinde AYNI metindir; hizmet gerçekten de her bölgede
   * aynıdır ve bölge başına ayrı metin uydurmak yanlış bilgi üretirdi.
   */
  regionTransfer: {
    eyebrow: "Bölge transferi",
    /** H1 — odak anahtar kelime, tek başına. */
    title: "Antalya Havalimanı {region} VIP Transfer",
    /** Başlığın altındaki ince rota satırı. */
    route: "Antalya Havalimanı (AYT) → {region}",
    imageAlt: "Antalya Havalimanı {region} VIP Transfer aracı ve profesyonel şoför",
    /** Fiyat rozeti. */
    priceLabel: "Tek yön, araç başına",

    metaTitle: "Antalya Havalimanı {region} VIP Transfer | Kalypso Exclusive",
    metaDescription:
      "Kalypso Exclusive ile Antalya Havalimanı {region} VIP Transfer'in keyfini çıkarın – dakik, konforlu ve lüks, otelinize kadar.",
    /** JSON-LD `Service.name` alanı. */
    schemaName: "Antalya Havalimanı {region} VIP Transfer",

    /** 1) Giriş paragrafı + bölge tanıtımı. */
    intro: {
      p1: "Kalypso Exclusive, Türk Rivierası'nın en çok tercih edilen VIP transfer ortaklarından biri. Antalya Havalimanı {region} VIP Transfer hizmetimizle uçağınızın tekerleği piste değdiği andan konaklayacağınız adrese varana kadar geçen süreyi baştan sona biz üstleniyoruz: taksi kuyruğunda beklemek, pazarlık yapmak ya da bavulunuzla otobüs aramak yok. Sabit fiyat, dakik şoför ve bakımlı bir araç — tatilin ilk saati de tatilin parçasıdır.",
      /*
       * DİKKAT — BU CÜMLE 45 BÖLGENİN HEPSİNDE AYNI ÇIKAR.
       * Bu yüzden coğrafi iddia İÇERMEZ ("uzun kumsallar", "Toros Dağları
       * manzarası" gibi). Listede Kapadokya, Konya Mevlana ve Pamukkale de
       * var; onlar sahil bölgesi değildir ve böyle bir cümle o üç sayfada
       * yanlış bilgi olurdu. Bölgeye özgü tanıtım isteniyorsa doğru yol,
       * data/prices.ts'e bölge başına bir tanıtım alanı eklemektir.
       */
      p2: "{region}, transfer ağımızın en çok talep gören varış noktalarından biri; konaklama tesisleri, yeme-içme adresleri ve gezi rotalarıyla hem tatilciler hem de iş seyahatleri için yoğun bir hareketlilik taşır. Bölgeyi ve yollarını yakından tanıyan şoförlerimiz sizi doğrudan kapınıza bırakır.",
    },

    /** 2) Havalimanında karşılama. */
    welcome: {
      title: "Havalimanında Kişisel Karşılama",
      body: "Uçağınız indikten sonra şoförümüz terminal çıkışında, adınızın yazılı olduğu tabelayla sizi bekler. Bagajlarınızı taşımanıza yardım eder ve doğrudan aracınıza geçmenizi sağlar. Uçuş verilerinizi gerçek zamanlı takip ettiğimiz için erken inişlerde de rötarlarda da programımızı size göre esnetiriz — {region} yolculuğunuz için ek bekleme ücreti çıkarmayız.",
    },

    /** 3) Filo. */
    fleet: {
      title: "Premium Araç Filomuz",
      body: "Yolcu sayınıza ve bagaj hacminize göre limuzin, minivan ve SUV seçenekleri sunuyoruz. Her araçta klima, deri koltuk, USB şarj ve ücretsiz soğuk içecek standarttır. Talep etmeniz hâlinde çiçek servisi düzenliyor, çocuk koltuğunu ise ücretsiz olarak sağlıyoruz.",
    },

    /**
     * 4) Bölgeye özel bölüm — {distance} ve {duration} data/prices.ts'ten gelir.
     * Başlık odak anahtar kelimeyi taşıyan tek H3'tür.
     */
    distance: {
      title: "Antalya Havalimanı {region} VIP Transfer: Mesafe & Sürüş Süresi",
      body: "Antalya Havalimanı ile {region} arasındaki mesafe yaklaşık {distance} kilometredir. Antalya Havalimanı {region} VIP Transfer için ortalama sürüş süresi, trafiğe ve günün saatine bağlı olarak {duration} dakika civarındadır.",
      note: "Deneyimli şoförlerimiz güncel yol durumunu izler ve o an için en rahat, en akıcı rotayı seçer.",
    },

    /** 5) Konfor listesi. */
    comfort: {
      title: "Konforunuz Önceliğimiz",
      intro: "Yolculuk boyunca kendinizi evinizde hissetmeniz için küçük ama fark yaratan ayrıntılara özen gösteriyoruz:",
      items: [
        "Araçta ücretsiz soğuk içecek ve su",
        "Talep üzerine çocuk koltuğu hizmeti",
        "Özel günler için çiçek servisi",
        "Deneyimli, güler yüzlü şoförler",
        "Temiz, klimalı premium araçlar",
      ],
    },

    /** 6) Neden biz + kapanış. */
    why: {
      title: "Neden Kalypso Exclusive?",
      intro: "Bölgede yıllardır çalışan bir ekibiz ve farkımızı şu beş başlıkta topluyoruz:",
      items: [
        "Terminalde doğrudan karşılama",
        "Konforlu, modern araçlar",
        "Güler yüzlü, çok dilli şoförler",
        "Esnek hizmet seçenekleri",
        "Şeffaf, adil fiyatlandırma",
      ],
      closing: "İster ailenizle tatile gelin, ister iş seyahati için kısa bir programınız olsun, {region} transferinizi ihtiyacınıza göre planlıyoruz; kalabalık gruplar için ek araç, erken saatli uçuşlar için gece transferi hep masadadır.",
    },

    /** 7) Rezervasyon + çağrı butonu. */
    booking: {
      title: "Kolay Rezervasyon",
      body: "Konforlu ve güvenli transferinizi sadece birkaç adımda planlayın. Antalya Havalimanı {region} VIP Transfer rezervasyonunuz için varış noktanız ve tarihiniz yeterli; onayınız e-postayla dakikalar içinde elinizde olur.",
      ctaTitle: "Hemen Rezervasyon Yapın!",
      cta: "Hızlı Rezervasyon",
    },
  },

  /** Hakkımızda sayfası. */
  about: {
    hero: {
      title: "Hakkımızda",
      imageAlt:
        "Antalya VIP transfer aracına binen iş insanı ve kapıyı açan profesyonel şoför",
    },

    intro: {
      p1: "Her yolculuk aslında yeni bir hikâyenin ilk sayfasıdır. Kalypso Exclusive 2020 yılında, bu ilk sayfanın telaşla değil huzurla açılması gerektiğine inanarak kuruldu. Bizim için transfer, bir noktadan diğerine gitmekten ibaret değil; misafirimizin kendini güvende, rahat ve ayrıcalıklı hissettiği bir deneyimin ta kendisi.",
      p2: "Hizmetimiz Antalya Havalimanı ile sınırlı değil. Otelinizden, villanızdan, şehir merkezindeki bir adresten ya da tatilinizin geçtiği herhangi bir noktadan sizi alıyoruz. Alanya'nın sahil şeridinden Belek'in lüks tesislerine, Side'nin tarihi dokusundan Kemer'in dağ yollarına kadar uzanan geniş bir hizmet ağımız var.",
      p3: "Bu ağı ayakta tutan şey ekibimiz. Deneyimli ve sertifikalı şoför kadromuz, yalnızca yolu değil misafir ağırlamayı da bilir. Dört dilde hizmet veren çağrı merkezimiz gün boyu ulaşılabilir. Ve her şeyin üstünde tuttuğumuz tek bir konu var: yol güvenliği. Araçlarımızın bakımı, şoförlerimizin dinlenme saatleri ve rota planlaması bu ilkeye göre yapılır.",
    },

    stats: {
      eyebrow: "Rakamlarla biz",
      title: "Güvenin Karşılığı",
      labels: {
        years: "Yıl Sizinle Birlikteyiz",
        drivers: "Profesyonel Şoförümüz",
        vehicles: "Size Özel Araçlarımız",
        customers: "Mutlu Müşterimiz",
      },
    },

    video: {
      eyebrow: "Filomuz",
      title: "Araçlarımızı Yakından Görün",
      description:
        "Misafirlerimizi karşıladığımız araçlar, bakımlı ve her transfer öncesi kontrol edilmiş hâlleriyle sizi bekliyor.",
      /** <video> etiketini desteklemeyen tarayıcılar için yedek metin. */
      fallback: "Tarayıcınız video etiketini desteklemiyor.",
    },

    faq: {
      eyebrow: "Sıkça sorulanlar",
      title: "Antalya VIP Transfer Hakkında Sık Sorulan Sorular",
      description:
        "Rezervasyondan ödemeye, uçuş rötarından çocuk koltuğuna kadar en çok merak edilenleri bir araya topladık.",
    },
  },

  /** Header'daki hesap / giriş menüsü. */
  account: {
    signIn: "Giriş Yap",
    menuLabel: "Hesap menüsü",
    myBookings: "Rezervasyonumu Görüntüle",
    staffLogin: "Personel Girişi",
    myBookingsShort: "Rezervasyonlarım",
    staffPanel: "Personel Paneli",
    logout: "Çıkış Yap",
  },

  /**
   * GİZLİLİK POLİTİKASI (KVKK / GDPR).
   *
   * ⚠️ BU METİN GENEL BİR ŞABLONDUR, HUKUKİ GÖRÜŞ DEĞİLDİR.
   * Gerçek uyumluluk için bir hukuk danışmanına onaylatılmalıdır. Özellikle
   * şu noktalar firmaya özgüdür ve doğrulanmalıdır: veri sorumlusunun tam
   * unvanı ve adresi, saklama süreleri, yurt dışına aktarım (Resend ABD
   * merkezlidir — GDPR açısından aktarım dayanağı gerekir) ve KVKK md. 10
   * aydınlatma yükümlülüğünün karşılanıp karşılanmadığı.
   */
  privacy: {
    eyebrow: "Yasal",
    title: "Gizlilik Politikası",
    lastUpdatedLabel: "Son güncelleme",
    lastUpdated: "29 Temmuz 2026",

    metaTitle: "Gizlilik Politikası | Kalypso Exclusive",
    metaDescription:
      "Kalypso Exclusive olarak hangi kişisel verileri topladığımızı, neden topladığımızı, ne kadar sakladığımızı ve kimlerle paylaştığımızı açıklıyoruz.",

    /** Sayfanın en üstündeki uyarı şeridi — hukuki durumu gizlemiyoruz. */
    disclaimer:
      "Bu metin genel bilgilendirme amaçlı bir şablondur ve hukuki danışmanlık yerine geçmez. Nihai metin bir hukuk danışmanı tarafından onaylanmalıdır.",

    intro:
      "Kalypso Exclusive olarak, transfer hizmetimizden yararlanırken bizimle paylaştığınız kişisel verileri yalnızca hizmeti sunmak için işliyoruz. Bu sayfa hangi verileri topladığımızı, neden topladığımızı, ne kadar süreyle sakladığımızı ve kimlerle paylaştığımızı açıklar.",

    sections: [
      {
        title: "Hangi verileri topluyoruz?",
        body: "Rezervasyon formu üzerinden yalnızca transferi gerçekleştirmek için gereken verileri topluyoruz:",
        items: [
          "Ad ve soyad — şoförün sizi terminalde isim tabelasıyla karşılayabilmesi için",
          "E-posta adresi — rezervasyon onayı ve durum bildirimleri için",
          "Telefon numarası — transfer günü sizinle iletişim kurabilmek için",
          "Uçuş numarası ve havayolu — uçuşunuzu takip edip rötarlarda bekleyebilmek için",
          "Varış adresi — sizi doğru noktaya bırakabilmek için",
          "Yolcu sayısı, araç ve ek hizmet tercihleri — uygun aracı ayırmak için",
          "Varsa notlarınız — özel taleplerinizi karşılamak için",
        ],
      },
      {
        title: "Neden topluyoruz? (Hukuki dayanak)",
        body: "Bu verileri yalnızca sizinle aramızdaki transfer sözleşmesini kurmak ve yerine getirmek için işliyoruz (KVKK md. 5/2-c; GDPR md. 6/1-b). Verileriniz pazarlama amacıyla KULLANILMAZ, üçüncü taraflara satılmaz ve reklam ağlarıyla paylaşılmaz.",
        items: [],
      },
      {
        title: "Ne kadar süreyle saklıyoruz?",
        body: "Rezervasyon kayıtlarını, ticari ve vergisel yükümlülüklerimiz gereği transfer tarihinden itibaren 10 yıl süreyle saklıyoruz. Hesabınızı silmeniz hâlinde, bu yasal saklama süresine tabi olmayan veriler silinir.",
        items: [],
      },
      {
        title: "Kimlerle paylaşıyoruz?",
        body: "Verilerinizi üçüncü taraflara satmıyor veya pazarlama amacıyla paylaşmıyoruz. Hizmeti sunabilmek için yalnızca şu iki alanda aktarım gerçekleşir:",
        items: [
          "E-posta gönderimi — onay ve bilgilendirme e-postaları Resend (resend.com) altyapısı üzerinden gönderilir. Bu servise yalnızca adınız, e-posta adresiniz ve rezervasyon özetiniz aktarılır.",
          "Transferi gerçekleştiren şoför — yalnızca o transferi yapabilmek için gereken bilgiler (ad, telefon, uçuş ve adres) paylaşılır.",
        ],
      },
      {
        title: "Verileriniz nerede saklanıyor?",
        body: "Rezervasyon kayıtları Avrupa Birliği içinde barındırılan bir PostgreSQL veritabanında tutulur. E-posta sağlayıcımız Resend ABD merkezlidir; bu nedenle e-posta içeriğinde yer alan verileriniz için yurt dışına aktarım söz konusudur.",
        items: [],
      },
      {
        title: "Çerezler",
        body: "Sitede reklam veya takip çerezi kullanılmaz. Yalnızca iki teknik çerez vardır: oturum çerezi (giriş yaptığınızda kimliğinizi taşır, tarayıcıdan JavaScript ile okunamaz) ve dil tercihi çerezi.",
        items: [],
      },
      {
        title: "Haklarınız",
        body: "KVKK md. 11 ve GDPR md. 15-22 kapsamında şu haklara sahipsiniz:",
        items: [
          "Hakkınızda hangi verilerin işlendiğini öğrenme ve bir kopyasını isteme",
          "Yanlış veya eksik verilerin düzeltilmesini isteme",
          "Yasal saklama yükümlülüğü sona ermiş verilerin silinmesini isteme",
          "Verilerinizin işlenmesine itiraz etme",
          "Verilerinizi taşınabilir bir biçimde alma",
        ],
      },
      {
        title: "Bize ulaşın",
        body: "Bu haklarınızı kullanmak veya gizlilikle ilgili herhangi bir sorunuz için bizimle iletişime geçebilirsiniz. Talebinize en geç 30 gün içinde yanıt veriyoruz.",
        items: [],
      },
    ],
  },

  /** İletişim sayfası — /tr/iletisim */
  contact: {
    eyebrow: "İletişime Geçin",
    title: "Sorunuz mu var? Bize ulaşın!",
    description: "Size yardımcı olmaktan memnuniyet duyarız.",

    addressHeading: "Adres",
    emailHeading: "E-posta",
    phoneHeading: "Telefon",

    faqTitle: "Antalya VIP Transfer Hakkında Sık Sorulan Sorular",

    metaTitle: "İletişim | Kalypso Exclusive - Antalya VIP Transfer",
    metaDescription:
      "Antalya VIP havalimanı transferi için bize ulaşın. Telefon, e-posta veya WhatsApp üzerinden 7/24 hizmetinizdeyiz.",

    form: {
      formLabel: "İletişim formu",
      fullName: "Ad Soyad",
      email: "E-posta",
      phone: "Telefon",
      message: "Mesajınız",
      optional: "(opsiyonel)",
      submit: "Gönder",
      sending: "Gönderiliyor…",

      /* Onay metni iki parçaya bölünmüştür; ortasında gizlilik politikasına
         giden bir bağlantı var ve düz metne bağlantı gömülemez. */
      privacyLinkText: "Gizlilik politikasını",
      privacyAfter: " okudum ve kabul ediyorum.",

      successMessage:
        "Mesajınız alındı, en kısa sürede size dönüş yapacağız.",
    },
  },

  pages: {
    home: {
      metaTitle:
        "Antalya Havalimanı Transferi | VIP Privattransfer – Kalypso Exclusive",
      metaDescription:
        "Güvenli ve konforlu Antalya havalimanı transferi – otellere, villalara ve adreslere. Adil sabit fiyatlar, sertifikalı şoförler, 7/24 destek. Hemen rezervasyon yapın!",
      keywords: [
        "Antalya havalimanı transfer",
        "Antalya VIP transfer",
        "Antalya privat transfer",
        "havalimanı otel transferi",
        "Kalypso Exclusive",
      ],
    },
    hotels: {
      metaTitle: "Antalya Havalimanından Otel Transferi | Kalypso Exclusive",
      metaDescription:
        "Antalya Havalimanından otelinize özel, güvenli ve sabit fiyatlı VIP transfer. Lara'dan Alanya'ya, Kemer'den Kaş'a 48 bölgede kapıdan kapıya hizmet.",
    },
    about: {
      metaTitle: "Hakkımızda | Kalypso Exclusive – Antalya VIP Transfer",
      metaDescription:
        "2020'den bu yana Antalya'da güvenli, konforlu ve profesyonel VIP transfer hizmeti sunan Kalypso Exclusive'i tanıyın.",
    },
    references: {
      metaTitle: "Referanslarımız",
      metaDescription:
        "Antalya VIP havalimanı transferlerimizden gerçek deneyimler, misafir yorumları ve fotoğraf galerisi.",
      title: "Referanslarımız",
      body: "Misafirlerimizin yorumlarını ve transferlerden fotoğrafları içeren tam galeriyi bu sayfada toplayacağız.",
    },
    blog: {
      metaTitle: "Antalya Seyahat İpuçları ve Transfer Rehberi | Blog - Kalypso Exclusive",
      metaDescription:
        "Antalya seyahat ipuçları, rotalar ve transfer bilgileri. Kalypso Exclusive blogunda rahat bir tatil ve havalimanı transferi için öneriler.",
      title: "Blog",
      body: "Antalya havalimanı transferi, bölge rehberleri ve seyahat ipuçları üzerine yazılarımız yakında burada olacak.",
    },
    contact: {
      metaTitle: "İletişim",
      metaDescription:
        "Kalypso Exclusive iletişim bilgileri: Antalya Havalimanı, Antalya şehir merkezi ve Alanya ofislerimiz, telefon ve e-posta adresleri.",
      title: "İletişim",
      body: "Üç ofisimizin adresleri, harita üzerinde konumları ve iletişim formu bu sayfada yer alacak. Şimdilik telefon ve e-posta üzerinden bize ulaşabilirsiniz.",
    },
    booking: {
      metaTitle: "Rezervasyon Yap | Kalypso Exclusive",
      metaDescription:
        "Antalya havalimanı VIP transfer rezervasyonu. Varış noktanızı seçin, sabit fiyatınızı anında görün.",
      title: "Rezervasyon",
      body: "Varış noktası, tarih, saat ve araç seçimi yapabileceğiniz rezervasyon formu hazırlanıyor. Bu arada telefon veya e-posta ile rezervasyonunuzu oluşturabiliriz.",
    },
  },
};

export default tr;

/**
 * Tüm sözlüklerin uyması gereken şekil.
 * en.ts ve de.ts bu tiple etiketlenir; eksik anahtar = derleme hatası.
 */
export type Dictionary = typeof tr;
