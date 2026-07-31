import type { Localized } from "@/lib/i18n/localized";

/**
 * REFERANS GALERİSİ — GERÇEK MİSAFİR FOTOĞRAFLARI.
 *
 * Dosyalar public/images/references/ altındadır. Galeriye yeni bir kare
 * eklemek için:
 *   1. görseli o klasöre koyun,
 *   2. aşağıdaki diziye tek bir kayıt ekleyin.
 * Bileşen (components/home/ReferencesSection.tsx) bu diziyi okur; içinde
 * hiçbir görsel adı geçmez, dolayısıyla bileşene dokunmak gerekmez.
 *
 * ALT METİNLER: Her kare AYRI AYRI incelenip yazılmıştır — hepsi gerçekten
 * o fotoğrafta olanı anlatır. Tekrar eden genel bir metin kullanmak hem
 * ekran okuyucu kullanıcısına hem görsel aramasına zarar verirdi.
 */

export type ReferenceImage = {
  id: number;
  src: string;
  alt: Localized;
};

export const references: readonly ReferenceImage[] = [
  {
    id: 1,
    src: "/images/references/referanslar-01.webp",
    alt: {
      tr: "Yıldız tavan aydınlatmalı VIP transfer minivanında yolculuk eden kalabalık misafir grubu",
      en: "A large group of guests travelling in a VIP transfer minivan with a starlight headliner",
      de: "Eine große Gästegruppe im VIP-Transfer-Minivan mit Sternenhimmel-Dachhimmel",
    },
  },
  {
    id: 2,
    src: "/images/references/referanslar-02.png",
    alt: {
      tr: "Antalya Havalimanı gelen yolcu çıkışında karşılanan misafir ve bagajını yükleyen transfer şoförü",
      en: "A guest being met at Antalya Airport arrivals while the transfer driver loads the luggage",
      de: "Gast wird am Ankunftsbereich des Flughafens Antalya empfangen, während der Fahrer das Gepäck verlädt",
    },
  },
  {
    id: 3,
    src: "/images/references/referanslar-03.webp",
    alt: {
      tr: "Sırt çantalı iki genç gezgin, geniş koltuklu VIP transfer aracının içinde",
      en: "Two young backpackers seated in the roomy cabin of a VIP transfer vehicle",
      de: "Zwei junge Rucksackreisende in der geräumigen Kabine eines VIP-Transferfahrzeugs",
    },
  },
  {
    id: 4,
    src: "/images/references/referanslar-04.webp",
    alt: {
      tr: "Antalya havalimanı transferinde kapı kapı hizmet alan geniş aile, aracın içinden bir kare",
      en: "An extended family enjoying door-to-door service on an Antalya airport transfer",
      de: "Eine Großfamilie beim Tür-zu-Tür-Service auf einem Antalya-Flughafentransfer",
    },
  },
  {
    id: 5,
    src: "/images/references/referanslar-05.webp",
    alt: {
      tr: "Krem deri kaptan koltukları ve ahşap kaplamalı ultra lüks VIP transfer aracında akşam yolculuğu",
      en: "An evening journey in an ultra luxury VIP transfer vehicle with cream leather captain seats and wood trim",
      de: "Abendfahrt in einem Ultra-Luxus-VIP-Transferfahrzeug mit cremefarbenen Ledersitzen und Holzverkleidung",
    },
  },
  {
    id: 6,
    src: "/images/references/referanslar-06.webp",
    alt: {
      tr: "Panoramik cam tavanlı VIP transfer aracında el sallayan misafir çift",
      en: "A guest couple waving inside a VIP transfer vehicle with a panoramic glass roof",
      de: "Ein Gästepaar winkt in einem VIP-Transferfahrzeug mit Panorama-Glasdach",
    },
  },
  {
    id: 7,
    src: "/images/references/referanslar-07.webp",
    alt: {
      tr: "Otel transferinde rahat deri koltuklarda seyahat eden iki misafir",
      en: "Two guests travelling on comfortable leather seats during a hotel transfer",
      de: "Zwei Gäste reisen auf bequemen Ledersitzen während eines Hoteltransfers",
    },
  },
  {
    id: 8,
    src: "/images/references/referanslar-08.webp",
    alt: {
      tr: "Otel girişinde siyah VIP transfer minivanının önünde poz veren iki misafir",
      en: "Two guests posing in front of a black VIP transfer minivan at a hotel entrance",
      de: "Zwei Gäste posieren vor einem schwarzen VIP-Transfer-Minivan am Hoteleingang",
    },
  },
  {
    id: 9,
    src: "/images/references/referanslar-09.webp",
    alt: {
      tr: "İkram edilen soğuk içeceklerle VIP transfer aracının arka koltuğunda yolculuk eden çift",
      en: "A couple travelling in the rear seats of a VIP transfer vehicle with complimentary cold drinks",
      de: "Ein Paar reist auf den Rücksitzen eines VIP-Transferfahrzeugs mit kostenlosen Kaltgetränken",
    },
  },
];
