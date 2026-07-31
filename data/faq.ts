import type { Localized } from "@/lib/i18n/localized";

/**
 * SIKÇA SORULAN SORULAR — TEK KAYNAK.
 *
 * Üç dilin karşılıkları satır satır yan yana durur; yeni bir soru eklemek
 * diziye tek bir kayıt eklemektir.
 *
 * `id` accordion'un `aria-controls` bağlantısında kullanılır ve sabit
 * kalmalıdır (soru metni değişse bile).
 */

export type FaqItem = {
  id: string;
  question: Localized;
  answer: Localized;
};

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: "per-person",
    question: {
      tr: "Fiyatlar kişi başı mı?",
      en: "Are the prices per person?",
      de: "Gelten die Preise pro Person?",
    },
    answer: {
      tr: "Hayır. Fiyatlarımız araç başınadır; araçtaki kişi sayısı toplam ücreti değiştirmez.",
      en: "No. Our prices are per vehicle; the number of passengers does not change the total fare.",
      de: "Nein. Unsere Preise gelten pro Fahrzeug; die Anzahl der Passagiere ändert den Gesamtpreis nicht.",
    },
  },
  {
    id: "how-to-book",
    question: {
      tr: "Rezervasyon nasıl yapılır?",
      en: "How do I make a booking?",
      de: "Wie buche ich einen Transfer?",
    },
    answer: {
      tr: "Web sitemizdeki online rezervasyon formunu doldurmanız yeterlidir. Transferinize 24 saatten az kaldıysa, lütfen doğrudan telefon hatlarımızdan bize ulaşın.",
      en: "Simply fill in the online booking form on our website. If your transfer is less than 24 hours away, please contact us directly by phone.",
      de: "Füllen Sie einfach das Online-Buchungsformular auf unserer Website aus. Wenn bis zu Ihrem Transfer weniger als 24 Stunden verbleiben, kontaktieren Sie uns bitte direkt telefonisch.",
    },
  },
  {
    id: "meeting-point",
    question: {
      tr: "Havalimanında şoförümü nasıl bulurum?",
      en: "How do I find my driver at the airport?",
      de: "Wie finde ich meinen Fahrer am Flughafen?",
    },
    answer: {
      tr: "Rezervasyonu onaylanan misafirlerimizi terminal çıkışında isminizin yazılı olduğu bir tabelayla karşılıyoruz. Yoğun saatlerde bizi bulmakta zorlanırsanız telefon hatlarımızı arayabilirsiniz.",
      en: "We meet guests with a confirmed booking at the terminal exit, holding a sign with your name on it. If you have trouble finding us at busy times, you can call our phone lines.",
      de: "Gäste mit bestätigter Buchung empfangen wir am Terminalausgang mit einem Namensschild. Falls Sie uns zu Stoßzeiten nicht finden, rufen Sie uns bitte an.",
    },
  },
  {
    id: "cancellation",
    question: {
      tr: "Transferimi nasıl iptal edebilirim?",
      en: "How can I cancel my transfer?",
      de: "Wie kann ich meinen Transfer stornieren?",
    },
    answer: {
      tr: "Transfer saatinden en az 6 saat öncesine kadar iptal edebilirsiniz. Önceden ödeme yaptıysanız tutar iade edilir.",
      en: "You can cancel up to at least 6 hours before your transfer time. If you have paid in advance, the amount is refunded.",
      de: "Sie können bis spätestens 6 Stunden vor Ihrer Transferzeit stornieren. Bei Vorauszahlung wird der Betrag erstattet.",
    },
  },
  {
    id: "flight-delay",
    question: {
      tr: "Uçağımda rötar olursa ne olur?",
      en: "What happens if my flight is delayed?",
      de: "Was passiert, wenn mein Flug Verspätung hat?",
    },
    answer: {
      tr: "Herhangi bir ek ücret alınmaz. Operasyon ekibimiz uçuş bilgilerinizi takip eder. Yine de rötar durumunda bizi telefonla bilgilendirmenizi öneririz.",
      en: "No extra charge is applied. Our operations team tracks your flight details. Even so, we recommend letting us know by phone if you are delayed.",
      de: "Es fallen keine Zusatzkosten an. Unser Operations-Team verfolgt Ihre Flugdaten. Dennoch empfehlen wir, uns bei Verspätung telefonisch zu informieren.",
    },
  },
  {
    id: "child-seat",
    question: {
      tr: "Araçlarınızda çocuk koltuğu var mı?",
      en: "Do your vehicles have child seats?",
      de: "Gibt es in Ihren Fahrzeugen Kindersitze?",
    },
    answer: {
      tr: "Evet. Talep etmeniz hâlinde bir adet çocuk koltuğu ücretsiz olarak sağlanır.",
      en: "Yes. One child seat is provided free of charge on request.",
      de: "Ja. Auf Wunsch stellen wir einen Kindersitz kostenlos zur Verfügung.",
    },
  },
  {
    id: "extra-fees",
    question: {
      tr: "Ekstra ücret var mı?",
      en: "Are there any extra charges?",
      de: "Fallen zusätzliche Gebühren an?",
    },
    answer: {
      tr: "Hayır. Transfer ücretinize ek bir ücret talep edilmez.",
      en: "No. No additional charge is requested on top of your transfer fare.",
      de: "Nein. Über den Transferpreis hinaus werden keine weiteren Gebühren erhoben.",
    },
  },
  {
    id: "cash-payment",
    question: {
      tr: "Şoföre nakit ödeme yapabilir miyim?",
      en: "Can I pay the driver in cash?",
      de: "Kann ich beim Fahrer bar bezahlen?",
    },
    answer: {
      tr: "Evet. Varışınızda ödemenizi doğrudan şoförümüze nakit olarak yapabilirsiniz.",
      en: "Yes. You can pay our driver in cash directly on arrival.",
      de: "Ja. Sie können bei Ankunft direkt bar bei unserem Fahrer bezahlen.",
    },
  },
  {
    id: "tours",
    question: {
      tr: "Gezi turları düzenliyor musunuz?",
      en: "Do you organise sightseeing tours?",
      de: "Organisieren Sie auch Ausflüge?",
    },
    answer: {
      tr: "Evet. Talep ettiğiniz rotaya göre size özel gezi turları da düzenliyoruz.",
      en: "Yes. We also arrange private sightseeing tours along the route you request.",
      de: "Ja. Wir organisieren auch private Ausflüge entlang der von Ihnen gewünschten Route.",
    },
  },
  {
    id: "currencies",
    question: {
      tr: "Hangi para birimleriyle ödeme yapabilirim?",
      en: "Which currencies can I pay in?",
      de: "In welchen Währungen kann ich bezahlen?",
    },
    answer: {
      tr: "Euro, Dolar, Sterlin, Rus Rublesi ve Türk Lirası kabul ediyoruz.",
      en: "We accept Euro, US Dollar, Pound Sterling, Russian Rouble and Turkish Lira.",
      de: "Wir akzeptieren Euro, US-Dollar, Pfund Sterling, Russischen Rubel und Türkische Lira.",
    },
  },
];
