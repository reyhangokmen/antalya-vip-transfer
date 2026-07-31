/**
 * ALMANCA SÖZLÜK — VARSAYILAN DİL.
 * Şekil messages/tr.ts tarafından belirlenir; eksik anahtar build'i kırar.
 */

import type { Dictionary } from "./tr";

const de: Dictionary = {
  site: {
    tagline: "Antalya Privat VIP Transfer",
    titleTemplate: "%s · Kalypso Exclusive",
    defaultDescription:
      "Antalya Flughafen VIP Privattransfer — Festpreis-Transfers mit professionellem Fahrer zu Hotels, Villen und privaten Adressen.",
  },

  nav: {
    home: "Startseite",
    hotels: "Hotels",
    about: "Über uns",
    references: "Referenzen",
    blog: "Blog",
    contact: "Kontakt",
    booking: "Buchung",
  },

  a11y: {
    logo: "{site} — Startseite",
    mainMenu: "Hauptmenü",
    mobileMenu: "Mobiles Hauptmenü",
    footerMenu: "Fußzeilen-Menü",
    openMenu: "Menü öffnen",
    closeMenu: "Menü schließen",
    languageGroup: "Sprachauswahl",
    switchTo: "Zu {language} wechseln",
    socialProfile: "{site} bei {network}",
    skipToContent: "Zum Inhalt springen",
    whatsapp: "Kontaktieren Sie uns über WhatsApp",
  },

  hero: {
    eyebrow: "Antalya · Kalypso Exclusive",
    title: "Antalya VIP Flughafentransfer",
    subtitle:
      "Sichere und komfortable VIP-Transfers — vom Flughafen zu Hotels, Villen und privaten Adressen, mit professionellen Fahrern.",
    imageAlt: "Antalya Flughafen VIP Transferfahrzeug und Empfangsservice",
    ctaPrimary: "Jetzt Transfer buchen",
    ctaSecondary: "Preisliste ansehen",
    priceFrom: "Einfache Transfers ab {price}.",
    highlights: [
      "Feste und transparente Preise",
      "Empfang mit Flugverfolgung",
      "Zertifizierte professionelle Fahrer",
    ],
  },

  quickBooking: {
    formLabel: "Schnellbuchung",
    pickup: "Abholort",
    dropoff: "Zielort",
    selectPlaceholder: "Bitte wählen",
    adults: "Erwachsene",
    children: "Kinder",
    currency: "Währung",
    submit: "Weiter",
    note: "In diesem Schritt entsteht noch keine Buchung; Ihre Auswahl wird in das Buchungsformular übernommen.",
    errorRequired: "Bitte wählen Sie Abhol- und Zielort aus.",
    errorSameLocation: "Abhol- und Zielort dürfen nicht identisch sein",
    resetNotice:
      "Abhol- und Zielort dürfen nicht identisch sein, daher wurde Ihre andere Auswahl zurückgesetzt. Bitte erneut wählen.",
  },

  social: {
    title: "Soziale Medien",
    description:
      "Besuchen Sie unsere Social-Media-Profile, um mehr über unser Unternehmen zu erfahren und die Erfahrungen unserer Kunden nachzulesen.",
    ariaLabels: {
      tripadvisor:
        "Unsere Bewertungen auf Tripadvisor ansehen (öffnet in neuem Tab)",
      google:
        "Unser Unternehmensprofil auf Google Maps ansehen (öffnet in neuem Tab)",
      instagram: "Unsere Instagram-Seite ansehen (öffnet in neuem Tab)",
    },
  },

  services: {
    eyebrow: "Unsere Leistungen",
    title: "Flughafen- und Stadttransfers in Antalya",
    story1:
      "Kalypso Exclusive wurde 2020 in Antalya gegründet, startete mit einem einzigen Fahrzeug und bringt heute tausende einheimische und internationale Gäste vom Flughafen an ihr Ziel. Unser Ziel war von Anfang an einfach: die erste und die letzte halbe Stunde des Urlaubs stressfrei zu machen.",
    story2:
      "Heute bieten wir Fahrzeuge in drei Kategorien an — Economy, Luxus und Ultra-Luxus. Ob Sie allein auf einer kurzen Geschäftsreise sind oder mit einer großen Familie zwei Wochen Urlaub machen: Es gibt immer ein Fahrzeug, das zu Ihrem Budget und Ihrem Gepäck passt.",
    cta: "Über uns",
    features: {
      airport: {
        title: "Flughafentransfer",
        description:
          "Wir verfolgen Ihren Flug und empfangen Sie auch bei Verspätung mit einem Namensschild am Terminalausgang. Wir tragen Ihr Gepäck, Sie gehen direkt zum Fahrzeug.",
      },
      support: {
        title: "24/7 Live-Support",
        description:
          "Mit drei Büros (Flughafen Antalya, Stadtzentrum Antalya, Zentrum Alanya) sind wir rund um die Uhr erreichbar. Auch bei nächtlicher Ankunft ist ein echter Mensch am Telefon.",
      },
      fleet: {
        title: "Große Fahrzeugflotte",
        description:
          "Gepflegte Fahrzeuge in den Kategorien Economy, Luxus und Ultra-Luxus. Wir wählen das Fahrzeug nach Ihrem Bedarf aus — große Familien, Golfausrüstung oder Kindersitz.",
      },
      payment: {
        title: "Sichere Zahlungsoptionen",
        description:
          "Zahlen Sie beim Fahrer bar oder mit Karte. Der Preis wird bei der Buchung festgeschrieben; unterwegs kommen keine Überraschungskosten hinzu.",
      },
    },
  },

  references: {
    eyebrow: "Referenzen",
    title: "Referenzen – Echte Erfahrungen mit Transfers in Antalya",
    description:
      "Vom Empfang am Flughafen bis zur Hoteltür ist jede Fahrt für uns eine Referenz. Die folgenden Aufnahmen stammen aus echten Transfers mit unseren Gästen.",
    cta: "Alle Referenzen",
    /** Lightbox kapatma butonunun erisilebilirlik etiketi. */
    closeLightbox: "Vergrößertes Bild schließen",
  },

  pricing: {
    eyebrow: "Preisliste",
    title: "Transferpreise ab Flughafen Antalya",
    description:
      "Ihr zuverlässiger Transferpartner mit transparenten und fairen Preisen für jedes Budget. Die folgenden Preise gelten pro Fahrzeug und für eine Richtung; sie werden bei der Buchung festgeschrieben.",
    note: "Ihre Region ist nicht in der Liste? Wir fahren in ganz Antalya und in die Nachbarprovinzen — schreiben Sie uns, wir erstellen Ihnen ein individuelles Angebot.",
    cta: "Jetzt buchen",
  },

  blog: {
    eyebrow: "Blog",
    title: "Blog – Reisetipps und Informationen zum Flughafentransfer Antalya",
    description:
      "Hinweise, Streckenempfehlungen und Antworten auf häufige Fragen, die alles zwischen Terminalausgang und Hotelrezeption einfacher machen.",
    readingTime: "{minutes} Min. Lesezeit",
    readMore: "Weiterlesen",
    cta: "Alle Beiträge",
    carouselRegion: "Blogbeiträge — horizontal scrollbare Liste",
    carouselPrevious: "Vorherige Beiträge",
    carouselNext: "Nächste Beiträge",
  },

  footer: {
    brandDescription:
      "Seit 2020 bieten wir Festpreis-VIP-Transfers vom Flughafen Antalya zu Hotels, Villen und privaten Adressen.",
    contactHeading: "Kontakt",
    phoneHeading: "Telefon",
    sitemapHeading: "Sitemap",
    locationHeading: "Besuchen Sie uns",
    mapTitle: "Standort von Kalypso Exclusive — Karte von Aksu, Antalya",
    openInMaps: "In Google Maps öffnen",
    rights: "© {year} Kalypso Exclusive. Alle Rechte vorbehalten.",
    bottomNote: "Antalya Flughafen VIP Privattransfer · Antalya, Türkei",
    phoneLabels: {
      airport: "Büro Flughafen Antalya",
      city: "Büro Stadtzentrum Antalya",
      alanya: "Büro Zentrum Alanya",
      whatsapp: "WhatsApp / 24-7 Support",
    },
  },

  comingSoon: {
    eyebrow: "Demnächst",
    body: "Der Inhalt dieser Seite wird gerade vorbereitet. In der Zwischenzeit können Sie eine Buchung starten oder uns direkt kontaktieren.",
    ctaBooking: "Jetzt buchen",
    ctaHome: "Zurück zur Startseite",
  },

  bookingSummary: {
    heading: "Ihre Auswahl",
    pickup: "Abholort",
    dropoff: "Zielort",
    passengers: "Passagiere",
    currency: "Währung",
    reference: "Referenzpreis",
    passengersValue: "{adults} Erwachsene{children} (insgesamt {total})",
    childrenPart: ", {count} Kinder",
    oneWay: "{price} · einfache Fahrt",
    titleWithRegion: "Transferbuchung nach {region}",
  },

  common: {
    airport: "Flughafen Antalya",
    required: "*",
    optional: "(optional)",
  },

  wizard: {
    back: "← Zurück",
    stepLabel: "Schritt {current} von {total}",

    step2: {
      title: "Bitte wählen Sie das passende Fahrzeug",
      route: "{pickup} → {dropoff}",
      includedServices: "Inklusivleistungen",
      oneWay: "Einfache Fahrt: {price}",
      roundTrip: "Hin- und Rückfahrt: {price}",
      bookNow: "✓ JETZT BUCHEN",
      priceNote: "* Der Preis gilt für das gesamte Fahrzeug, nicht pro Person.",
      priceOnRequest: "Preis auf Anfrage",
      priceOnRequestNote:
        "Für diese Strecke können wir keinen automatischen Preis berechnen. Bitte kontaktieren Sie uns — wir erstellen Ihnen ein individuelles Angebot.",
      currencyNote:
        "Die Preise verstehen sich in EUR. Der Gegenwert in {currency} wird mit Ihrer Buchung bestätigt.",
    },

    step3: {
      warningBanner:
        "Wenn bis zur Landung weniger als 12 Stunden verbleiben, kontaktieren Sie uns bitte unter +90 553 232 34 04.",

      personalHeading: "Persönliche Daten",
      fullName: "Vor- und Nachname",
      email: "E-Mail",
      phone: "Telefon",
      phoneCountry: "Ländervorwahl",
      notes: "Zusätzliche Hinweise",

      flightHeading: "Flugdaten (Ankunft)",
      arrivalDate: "Ankunftsdatum",
      day: "Tag",
      month: "Monat",
      year: "Jahr",
      arrivalTime: "Ankunftszeit",
      hour: "Stunde",
      minute: "Minute",
      flightNumber: "Flugnummer",
      airline: "Fluggesellschaft / Beschreibung",
      dropoffAddress: "Zielort (Hotel oder Adresse)",

      summaryHeading: "Zusammenfassung",
      vehicle: "Fahrzeug",
      route: "Strecke",
      passengers: "Passagiere",
      passengersValue: "{adults} Erwachsene | {children} Kinder",
      tripType: "Transferart",
      tripOneWay: "Einfache Fahrt",
      tripRoundTrip: "Hin- und Rückfahrt",
      vehiclePrice: "Fahrzeugpreis",
      total: "Gesamtbetrag",

      extrasHeading: "Extras",
      addChildSeat: "Kindersitz hinzufügen +",
      addOnboard: "Extras im Fahrzeug +",
      extraUnitPrice: "{price} pro Stück",

      /* Dreiteilig, damit der mittlere Teil ein Link sein kann — siehe messages/tr.ts. */
      privacyBefore: "Ich habe die ",
      privacyLinkText: "Datenschutz- und Sicherheitsrichtlinie",
      privacyAfter:
        " sowie die Stornierungs- und Rückerstattungsbedingungen gelesen und akzeptiere sie.",
      submit: "Buchung abschließen",
      submitting: "Wird gesendet…",
    },

    confirmation: {
      eyebrow: "Vielen Dank",
      title: "Ihre Buchung ist eingegangen",
      body: "Wir haben Ihre Anfrage erhalten. Unser Team bestätigt sie in Kürze und meldet sich bei Ihnen. Notieren Sie sich am besten Ihren Buchungscode.",
      codeLabel: "Buchungscode",
      emailNote:
        "Eine Bestätigungs-E-Mail wurde an {email} gesendet. Falls sie nicht im Posteingang ist, prüfen Sie bitte den Spam-Ordner.",
      newBooking: "Weitere Buchung vornehmen",

      saveWarning:
        "Bitte notieren Sie diesen Buchungscode oder speichern Sie diese Seite.",

      copy: "Kopieren",
      copied: "Kopiert ✓",
      copyFailed:
        "Kopieren nicht möglich — Sie können den Code manuell markieren.",

      whatsappCta: "Meine Buchung per WhatsApp melden",
      whatsappNote:
        "Ihr WhatsApp öffnet sich mit einer vorbereiteten Nachricht; Sie müssen nur auf \"Senden\" tippen.",

      whatsappMessage:
        "Hallo, ich habe gerade eine Buchung erstellt.\nPNR-Code: {code}\nStrecke: {route}\nDatum: {date}\nIch möchte weitere Informationen zu meiner Buchung erhalten.",

      whatsappMessageShort:
        "Hallo, ich möchte weitere Informationen zu meiner Buchung erhalten.\nPNR-Code: {code}",

      savedTitle: "Ihr Buchungscode",
      savedBody:
        "Diesen Code können Sie bei jeder Korrespondenz zu Ihrer Buchung angeben. Alle Details finden Sie in Ihrer Bestätigungs-E-Mail.",
    },

    errors: {
      generic: "Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut.",
      checkFields: "Bitte prüfen Sie die markierten Felder.",
    },
  },

  blogPage: {
    title: "Ihr Antalya-Reiseführer und VIP-Transfer-Ratgeber",
    intro1:
      "Antalya ist mehr als ein Badeort: die kilometerlangen Küsten der Türkischen Riviera, antike Städte an den Berghängen und das lebendige Gassengewirr von Kaleiçi treffen hier aufeinander. In diesem Blog teilen wir praktische Reisetipps für Antalya, sorgfältig ausgewählte Routen und alles Wissenswerte zum Flughafentransfer.",
    intro2:
      "Ob Sie einen Urlaub planen, die schönsten Orte der Region entdecken möchten oder wissen wollen, warum ein privater VIP-Transfer komfortabler — und oft günstiger — ist als ein gewöhnliches Taxi: Unsere Beiträge begleiten Sie von der Ankunft am Flughafen bis zum letzten Ziel Ihrer Reise. Alles, was wir schreiben, stammt aus eigener Erfahrung.",
    categories: {
      general: "Allgemein",
    },
    readingTime: "{minutes} Min. Lesezeit",
    empty: "Es wurden noch keine Beiträge veröffentlicht.",
    detailPlaceholder: "Der Inhalt wird in Kürze ergänzt.",
    backToList: "← Alle Beiträge",
  },

  hotels: {
    title: "Vom Flughafen Antalya zu Ihrem Hotel",
    intro1:
      "Für Kalypso Exclusive ist die Fahrt vom Flughafen zum Hotel kein Ortswechsel, sondern die erste Stunde Ihres Urlaubs. Deshalb machen wir aus jeder Fahrt ein Erlebnis, das Sicherheit, Komfort und persönliche Aufmerksamkeit verbindet. Unsere Fahrzeuge durchlaufen vor jeder Fahrt eine Hygiene- und Sicherheitskontrolle; auf Wunsch erwarten Sie Kindersitz, WLAN, kalte Erfrischungen und Ihre bevorzugte Klimaeinstellung.",
    intro2:
      "Unsere Fahrer sind nicht nur für sicheres Fahren geschult, sondern auch für einen guten Empfang. Sie reisen mit jemandem, der die Region kennt: wo man gut isst, welche Bucht morgens ruhig ist, was am Weg zu Ihrem Hotel liegt — fragen Sie einfach.",
    locationsHeading: "Regionen",
    allLocations: "Alle Regionen",
    chooseLocation: "Region wählen",
    searchPlaceholder: "Nach Hotelnamen suchen…",
    emptyResult: "Keine Hotels entsprechen diesen Kriterien",
    unknownRegion: "Region nicht angegeben",
    resultSummary: "{count} Hotels · Seite {page} von {pages}",
    previous: "Zurück",
    next: "Weiter",
    last: "Letzte",
  },

  hotelDetail: {
    eyebrow: "Hoteltransfer",
    subtitle: "VIP-Transfer vom Flughafen Antalya zum {hotel}",
    route: "Flughafen Antalya → {hotel}",
    imageAlt: "{hotel} VIP-Transferfahrzeug",
    cta: "Schnellbuchung",
    metaTitle:
      "{hotel} Transfer | VIP-Flughafentransport Antalya - Kalypso Exclusive",
    metaDescription:
      "{hotel} privater, sicherer VIP-Transfer zum Festpreis ab Flughafen Antalya. Jetzt buchen für komfortable und pünktliche Fahrt zur Hoteltür.",
    schemaName: "Flughafen Antalya - {hotel} VIP-Transfer",
    paragraphs: [
      "Antalya gehört zu den beliebtesten Urlaubszielen der Türkei und empfängt jedes Jahr Millionen einheimischer und internationaler Gäste. Die erste Station dieser Reise ist der Flughafen Antalya, und die halbe Stunde nach dem Verlassen des Terminals gibt dem gesamten Urlaub meist den Ton vor. Kalypso Exclusive macht aus dieser halben Stunde einen ruhigen Auftakt statt Warteschlange und Preisverhandlung — mit einem privaten VIP-Transfer für {hotel}. Gäste des {hotel} steigen direkt vom Flugzeug in ein bereitstehendes Fahrzeug.",
      "Ihr Fahrer verfolgt Ihren Flug und empfängt Sie auch bei Verspätung mit einem Namensschild am Terminalausgang, trägt Ihr Gepäck und bringt Sie direkt zum Fahrzeug. Jedes Fahrzeug unserer Flotte durchläuft vor jeder Fahrt eine Hygiene- und Sicherheitskontrolle: WLAN, Ihre bevorzugte Klimaeinstellung, kalte Erfrischungen und auf Wunsch ein Kindersitz begleiten Sie. Da die Fahrzeit für einen {hotel} Transfer je nach Tag und Verkehr variiert, beobachtet unser Operations-Team die aktuelle Verkehrslage und leitet den Fahrer über die jeweils schnellste und sicherste Route. Ob allein reisende Geschäftsleute oder eine große Familie — für dieses Hotel findet sich das passende Fahrzeug; Gepäckraum und Sitzanzahl für {hotel} Gäste legen wir bei der Buchung gemeinsam fest.",
      "Der Preis wird bei der Buchung festgeschrieben: unterwegs kommen keine Überraschungskosten hinzu, und bei Flugverspätung berechnen wir die Wartezeit nicht. Die Online-Buchung dauert wenige Minuten, Sie wählen lediglich Ziel und Fahrzeugtyp. Sie fahren mit einem Team zertifizierter Fahrer, das seit 2020 in der Region arbeitet. Reservieren Sie jetzt Ihren {hotel} Transfer; eine entspannte, pünktliche und stilvolle Ankunft vor der Hoteltür erwartet Sie.",
    ],
  },

  /**
   * Regionsseite — Fokus-Keyword: "Flughafen Antalya {region} VIP-Transfer".
   * Platzierung wie in der türkischen Fassung: H1, erster Absatz, eine H3,
   * deren Fließtext und der Buchungsabschnitt (5 Vorkommen).
   */
  regionTransfer: {
    eyebrow: "Regionstransfer",
    title: "Flughafen Antalya {region} VIP-Transfer",
    route: "Flughafen Antalya (AYT) → {region}",
    imageAlt: "Flughafen Antalya {region} VIP-Transferfahrzeug mit professionellem Fahrer",
    priceLabel: "Einfache Fahrt, pro Fahrzeug",

    metaTitle: "Flughafen Antalya {region} VIP-Transfer | Kalypso Exclusive",
    metaDescription:
      "Genießen Sie mit Kalypso Exclusive den Flughafen Antalya {region} VIP-Transfer – pünktlich, komfortabel und luxuriös bis zu Ihrem Hotel.",
    schemaName: "Flughafen Antalya {region} VIP-Transfer",

    intro: {
      p1: "Kalypso Exclusive ist einer der gefragtesten VIP-Transferpartner an der türkischen Riviera. Mit unserem Flughafen Antalya {region} VIP-Transfer übernehmen wir die gesamte Strecke von der Landung bis zu Ihrer Unterkunft: kein Warten in der Taxischlange, kein Verhandeln, keine Bussuche mit Gepäck. Festpreis, pünktlicher Fahrer und ein gepflegtes Fahrzeug – auch die erste Urlaubsstunde gehört zum Urlaub.",
      /* Bewusst ohne geografische Aussagen — siehe Hinweis in messages/tr.ts. */
      p2: "{region} zählt zu den meistgefragten Zielen unseres Transfernetzes: Unterkünfte, Restaurants und Ausflugsrouten sorgen für regen Betrieb – bei Urlaubern wie bei Geschäftsreisenden. Unsere ortskundigen Fahrer bringen Sie direkt vor die Tür.",
    },

    welcome: {
      title: "Persönlicher Empfang am Flughafen",
      body: "Nach der Landung erwartet Sie unser Fahrer am Terminalausgang mit einem Namensschild. Er hilft beim Gepäck und begleitet Sie direkt zum Fahrzeug. Da wir Ihre Flugdaten in Echtzeit verfolgen, passen wir uns sowohl früheren Landungen als auch Verspätungen an – für Ihre Fahrt nach {region} berechnen wir keine zusätzlichen Wartegebühren.",
    },

    fleet: {
      title: "Unsere Premium-Fahrzeugflotte",
      body: "Je nach Personenzahl und Gepäckvolumen stehen Limousinen, Minivans und SUVs bereit. Klimaanlage, Ledersitze, USB-Ladeanschlüsse und kostenlose kalte Getränke sind Standard. Auf Wunsch organisieren wir einen Blumenservice; Kindersitze stellen wir kostenfrei zur Verfügung.",
    },

    distance: {
      title: "Flughafen Antalya {region} VIP-Transfer: Entfernung & Fahrtzeit",
      body: "Die Entfernung zwischen dem Flughafen Antalya und {region} beträgt etwa {distance} Kilometer. Die durchschnittliche Fahrtzeit für den Flughafen Antalya {region} VIP-Transfer liegt je nach Verkehr und Tageszeit bei rund {duration} Minuten.",
      note: "Unsere erfahrenen Fahrer beobachten die aktuelle Verkehrslage und wählen die jeweils bequemste und flüssigste Route.",
    },

    comfort: {
      title: "Ihr Komfort hat Vorrang",
      intro: "Damit Sie sich während der gesamten Fahrt wohlfühlen, achten wir auf die kleinen Dinge, die den Unterschied machen:",
      items: [
        "Kostenlose kalte Getränke und Wasser im Fahrzeug",
        "Kindersitz auf Anfrage",
        "Blumenservice für besondere Anlässe",
        "Erfahrene, freundliche Fahrer",
        "Saubere, klimatisierte Premium-Fahrzeuge",
      ],
    },

    why: {
      title: "Warum Kalypso Exclusive?",
      intro: "Wir sind seit Jahren in der Region tätig – fünf Punkte fassen unseren Unterschied zusammen:",
      items: [
        "Direkter Empfang am Terminal",
        "Komfortable, moderne Fahrzeuge",
        "Freundliche, mehrsprachige Fahrer",
        "Flexible Serviceoptionen",
        "Transparente, faire Preise",
      ],
      closing: "Ob Familienurlaub oder kurzer Geschäftstermin – wir planen Ihren {region} Transfer nach Ihrem Bedarf: Zusatzfahrzeuge für größere Gruppen und Nachttransfers für frühe Flüge sind jederzeit möglich.",
    },

    booking: {
      title: "Einfache Buchung",
      body: "Planen Sie Ihren komfortablen und sicheren Transfer in wenigen Schritten. Für Ihre Buchung des Flughafen Antalya {region} VIP-Transfers genügen Ziel und Datum; die Bestätigung erhalten Sie innerhalb weniger Minuten per E-Mail.",
      ctaTitle: "Jetzt buchen!",
      cta: "Schnellbuchung",
    },
  },

  about: {
    hero: {
      title: "Über uns",
      imageAlt:
        "Geschäftsmann steigt in ein Antalya-VIP-Transferfahrzeug ein, während der Fahrer die Tür öffnet",
    },

    intro: {
      p1: "Jede Fahrt ist eigentlich die erste Seite einer neuen Geschichte. Kalypso Exclusive wurde 2020 in der Überzeugung gegründet, dass diese erste Seite in Ruhe aufgeschlagen werden sollte — nicht in Hektik. Ein Transfer bedeutet für uns nicht bloß, von A nach B zu kommen; er ist ein Erlebnis, bei dem sich unsere Gäste sicher, komfortabel und gut aufgehoben fühlen.",
      p2: "Unser Service beschränkt sich nicht auf den Flughafen Antalya. Wir holen Sie von Ihrem Hotel, Ihrer Villa, einer Adresse im Stadtzentrum oder von jedem Ort ab, an dem Ihr Urlaub Sie hinführt. Unser Netz reicht von der Küste Alanyas bis zu den Luxusanlagen in Belek, von den historischen Gassen Sides bis zu den Bergstraßen von Kemer.",
      p3: "Zusammengehalten wird dieses Netz von unserem Team. Unsere erfahrenen, zertifizierten Fahrer kennen nicht nur die Straßen, sondern auch die Kunst, Gäste zu empfangen. Unser Callcenter arbeitet in vier Sprachen und ist rund um die Uhr erreichbar. Über allem steht ein Grundsatz: Verkehrssicherheit. Fahrzeugwartung, Ruhezeiten der Fahrer und Routenplanung richten sich danach.",
    },

    stats: {
      eyebrow: "In Zahlen",
      title: "Was Vertrauen ergibt",
      labels: {
        years: "Jahre an Ihrer Seite",
        drivers: "Professionelle Fahrer",
        vehicles: "Fahrzeuge für Sie",
        customers: "Zufriedene Kunden",
      },
    },

    video: {
      eyebrow: "Unsere Flotte",
      title: "Sehen Sie unsere Fahrzeuge aus der Nähe",
      description:
        "Die Fahrzeuge, mit denen wir unsere Gäste empfangen, sind gepflegt und werden vor jedem Transfer geprüft.",
      fallback: "Ihr Browser unterstützt das Video-Element nicht.",
    },

    faq: {
      eyebrow: "Häufige Fragen",
      title: "Häufig gestellte Fragen zum VIP-Transfer in Antalya",
      description:
        "Von Buchung und Bezahlung bis zu Flugverspätungen und Kindersitzen — die häufigsten Fragen, an einem Ort gesammelt.",
    },
  },

  account: {
    signIn: "Anmelden",
    menuLabel: "Kontomenü",
    myBookings: "Meine Buchung ansehen",
    staffLogin: "Mitarbeiter-Login",
    myBookingsShort: "Meine Buchungen",
    staffPanel: "Mitarbeiterbereich",
    logout: "Abmelden",
  },

  /** Datenschutzerklärung — Vorlage, keine Rechtsberatung (siehe messages/tr.ts). */
  privacy: {
    eyebrow: "Rechtliches",
    title: "Datenschutzerklärung",
    lastUpdatedLabel: "Zuletzt aktualisiert",
    lastUpdated: "29. Juli 2026",

    metaTitle: "Datenschutzerklärung | Kalypso Exclusive",
    metaDescription:
      "Wir erklären, welche personenbezogenen Daten wir erheben, warum wir sie erheben, wie lange wir sie speichern und mit wem wir sie teilen.",

    disclaimer:
      "Dieser Text ist eine allgemeine Vorlage zu Informationszwecken und ersetzt keine Rechtsberatung. Die endgültige Fassung sollte von einem Rechtsbeistand geprüft werden.",

    intro:
      "Bei Kalypso Exclusive verarbeiten wir die Daten, die Sie uns bei der Nutzung unseres Transferservices anvertrauen, ausschließlich zur Erbringung dieser Leistung. Diese Seite erklärt, welche Daten wir erheben, warum, wie lange wir sie speichern und mit wem wir sie teilen.",

    sections: [
      {
        title: "Welche Daten erheben wir?",
        body: "Über das Buchungsformular erheben wir nur die Daten, die zur Durchführung des Transfers erforderlich sind:",
        items: [
          "Vor- und Nachname — damit der Fahrer Sie mit einem Namensschild empfangen kann",
          "E-Mail-Adresse — für Buchungsbestätigung und Statusmeldungen",
          "Telefonnummer — um Sie am Transfertag erreichen zu können",
          "Flugnummer und Fluggesellschaft — um Ihren Flug zu verfolgen und bei Verspätungen zu warten",
          "Zieladresse — um Sie am richtigen Ort abzusetzen",
          "Personenzahl, Fahrzeug- und Zusatzwünsche — zur Reservierung des passenden Fahrzeugs",
          "Etwaige Anmerkungen — zur Erfüllung besonderer Wünsche",
        ],
      },
      {
        title: "Warum erheben wir sie? (Rechtsgrundlage)",
        body: "Wir verarbeiten diese Daten ausschließlich zur Anbahnung und Erfüllung des Transfervertrags zwischen Ihnen und uns (Art. 6 Abs. 1 lit. b DSGVO). Ihre Daten werden NICHT für Marketing genutzt, nicht verkauft und nicht an Werbenetzwerke weitergegeben.",
        items: [],
      },
      {
        title: "Wie lange speichern wir sie?",
        body: "Buchungsunterlagen bewahren wir aufgrund handels- und steuerrechtlicher Pflichten 10 Jahre ab dem Transferdatum auf. Löschen Sie Ihr Konto, werden alle Daten entfernt, die dieser gesetzlichen Aufbewahrungspflicht nicht unterliegen.",
        items: [],
      },
      {
        title: "Mit wem teilen wir sie?",
        body: "Wir verkaufen Ihre Daten nicht und geben sie nicht zu Marketingzwecken weiter. Eine Übermittlung erfolgt nur in diesen beiden Fällen:",
        items: [
          "E-Mail-Versand — Bestätigungen und Benachrichtigungen werden über Resend (resend.com) versendet. Dorthin werden nur Ihr Name, Ihre E-Mail-Adresse und die Buchungsübersicht übermittelt.",
          "Der ausführende Fahrer — erhält ausschließlich die für diesen Transfer nötigen Angaben (Name, Telefon, Flug und Adresse).",
        ],
      },
      {
        title: "Wo werden Ihre Daten gespeichert?",
        body: "Buchungsdaten liegen in einer PostgreSQL-Datenbank innerhalb der Europäischen Union. Unser E-Mail-Dienstleister Resend hat seinen Sitz in den USA; insoweit findet eine Übermittlung in ein Drittland statt.",
        items: [],
      },
      {
        title: "Cookies",
        body: "Wir setzen keine Werbe- oder Tracking-Cookies ein. Es gibt nur zwei technische Cookies: das Sitzungs-Cookie (trägt nach dem Login Ihre Kennung, per JavaScript nicht auslesbar) und das Cookie für Ihre Sprachwahl.",
        items: [],
      },
      {
        title: "Ihre Rechte",
        body: "Nach Art. 15–22 DSGVO stehen Ihnen folgende Rechte zu:",
        items: [
          "Auskunft darüber, welche Daten wir über Sie verarbeiten, sowie eine Kopie davon",
          "Berichtigung unrichtiger oder unvollständiger Daten",
          "Löschung von Daten, für die keine gesetzliche Aufbewahrungspflicht mehr besteht",
          "Widerspruch gegen die Verarbeitung Ihrer Daten",
          "Übertragung Ihrer Daten in einem gängigen Format",
        ],
      },
      {
        title: "Kontakt",
        body: "Für die Ausübung dieser Rechte oder bei Fragen zum Datenschutz erreichen Sie uns jederzeit. Wir antworten spätestens innerhalb von 30 Tagen.",
        items: [],
      },
    ],
  },

  contact: {
    eyebrow: "Kontakt aufnehmen",
    title: "Haben Sie eine Frage? Melden Sie sich bei uns!",
    description: "Wir helfen Ihnen gerne weiter.",

    addressHeading: "Adresse",
    emailHeading: "E-Mail",
    phoneHeading: "Telefon",

    faqTitle: "Häufige Fragen zum Antalya VIP-Transfer",

    metaTitle: "Kontakt | Kalypso Exclusive - Antalya VIP Transfer",
    metaDescription:
      "Kontaktieren Sie uns für Ihren VIP-Flughafentransfer in Antalya. Wir sind rund um die Uhr per Telefon, E-Mail oder WhatsApp erreichbar.",

    form: {
      formLabel: "Kontaktformular",
      fullName: "Vor- und Nachname",
      email: "E-Mail",
      phone: "Telefon",
      message: "Ihre Nachricht",
      optional: "(optional)",
      submit: "Senden",
      sending: "Wird gesendet…",

      privacyLinkText: "Ich habe die Datenschutzerklärung gelesen",
      privacyAfter: " und akzeptiere sie.",

      successMessage:
        "Ihre Nachricht ist eingegangen; wir melden uns in Kürze bei Ihnen.",
    },
  },

  pages: {
    home: {
      metaTitle:
        "Flughafentransfer Antalya | VIP Privattransfer – Kalypso Exclusive",
      metaDescription:
        "Sicherer und komfortabler Flughafentransfer in Antalya – zu Hotels, Villen und privaten Adressen. Faire Festpreise, zertifizierte Fahrer, 24/7 Support. Jetzt buchen!",
      keywords: [
        "Flughafentransfer Antalya",
        "Antalya VIP Transfer",
        "Antalya Privattransfer",
        "Flughafen Hotel Transfer",
        "Kalypso Exclusive",
      ],
    },
    hotels: {
      metaTitle: "Flughafen Antalya zum Hotel Transfer | Kalypso Exclusive",
      metaDescription:
        "Privater, sicherer VIP-Transfer zum Festpreis vom Flughafen Antalya zu Ihrem Hotel. Tür-zu-Tür-Service in 48 Regionen, von Lara bis Alanya und Kemer bis Kaş.",
    },
    about: {
      metaTitle: "Über uns | Kalypso Exclusive – VIP-Transfer Antalya",
      metaDescription:
        "Lernen Sie Kalypso Exclusive kennen — seit 2020 sichere, komfortable und professionelle VIP-Transfers in Antalya.",
    },
    references: {
      metaTitle: "Referenzen",
      metaDescription:
        "Echte Erfahrungen, Gästebewertungen und eine Fotogalerie unserer VIP-Flughafentransfers in Antalya.",
      title: "Referenzen",
      body: "Hier sammeln wir die vollständige Galerie sowie die Bewertungen unserer Gäste.",
    },
    blog: {
      metaTitle: "Antalya Reisetipps und Transfer-Ratgeber | Blog - Kalypso Exclusive",
      metaDescription:
        "Reisetipps, Routen und Transferwissen für Antalya. Empfehlungen im Kalypso Exclusive Blog für einen entspannten Urlaub und Flughafentransfer.",
      title: "Blog",
      body: "Unsere Beiträge zum Flughafentransfer in Antalya, Regionsführer und Reisetipps erscheinen in Kürze hier.",
    },
    contact: {
      metaTitle: "Kontakt",
      metaDescription:
        "Kontaktdaten von Kalypso Exclusive: unsere Büros am Flughafen Antalya, im Stadtzentrum und in Alanya, Telefonnummern und E-Mail-Adresse.",
      title: "Kontakt",
      body: "Die Adressen unserer drei Büros, ihre Lage auf der Karte und ein Kontaktformular erscheinen auf dieser Seite. Vorerst erreichen Sie uns telefonisch oder per E-Mail.",
    },
    booking: {
      metaTitle: "Jetzt buchen | Kalypso Exclusive",
      metaDescription:
        "VIP-Flughafentransfer Antalya buchen. Wählen Sie Ihr Ziel und sehen Sie Ihren Festpreis sofort.",
      title: "Buchung",
      body: "Das Buchungsformular für Ziel, Datum, Uhrzeit und Fahrzeugauswahl wird gerade vorbereitet. In der Zwischenzeit nehmen wir Ihre Buchung telefonisch oder per E-Mail entgegen.",
    },
  },
};

export default de;
