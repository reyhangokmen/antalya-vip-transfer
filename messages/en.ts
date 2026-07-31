/**
 * İNGİLİZCE SÖZLÜK.
 * Şekil messages/tr.ts tarafından belirlenir; eksik anahtar build'i kırar.
 */

import type { Dictionary } from "./tr";

const en: Dictionary = {
  site: {
    tagline: "Antalya Private VIP Transfer",
    titleTemplate: "%s · Kalypso Exclusive",
    defaultDescription:
      "Antalya airport VIP private transfers — fixed-price, chauffeur-driven rides to hotels, villas and private addresses.",
  },

  nav: {
    home: "Home",
    hotels: "Hotels",
    about: "About Us",
    references: "References",
    blog: "Blog",
    contact: "Contact",
    booking: "Book Now",
  },

  a11y: {
    logo: "{site} — home",
    mainMenu: "Main menu",
    mobileMenu: "Mobile main menu",
    footerMenu: "Footer menu",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    languageGroup: "Language selection",
    switchTo: "Switch to {language}",
    socialProfile: "{site} on {network}",
    skipToContent: "Skip to content",
    whatsapp: "Contact us on WhatsApp",
  },

  hero: {
    eyebrow: "Antalya · Kalypso Exclusive",
    title: "Antalya VIP Airport Transfer",
    subtitle:
      "Safe and comfortable VIP transfers — from the airport to hotels, villas and private addresses, with professional chauffeurs.",
    imageAlt: "Antalya airport VIP transfer vehicle and meet-and-greet service",
    ctaPrimary: "Book Your Transfer",
    ctaSecondary: "See the price list",
    priceFrom: "One-way transfers start from {price}.",
    highlights: [
      "Fixed, transparent prices",
      "Flight-tracked meet and greet",
      "Certified professional chauffeurs",
    ],
  },

  quickBooking: {
    formLabel: "Quick booking",
    pickup: "Pick-up Location",
    dropoff: "Drop-off Location",
    selectPlaceholder: "Please select",
    adults: "Adults",
    children: "Children",
    currency: "Currency",
    submit: "Continue",
    note: "No booking is created at this step; your selection is carried over to the booking form.",
    errorRequired: "Please select both a pick-up and a drop-off location.",
    errorSameLocation: "Pick-up and drop-off cannot be the same",
    resetNotice:
      "Pick-up and drop-off cannot match, so your other selection was cleared. Please choose again.",
  },

  social: {
    title: "Social Media",
    description:
      "Visit our social media profiles to find out more about the company and to read what our customers say about their experience.",
    ariaLabels: {
      tripadvisor: "See our reviews on Tripadvisor (opens in a new tab)",
      google: "See our business profile on Google Maps (opens in a new tab)",
      instagram: "View our Instagram page (opens in a new tab)",
    },
  },

  services: {
    eyebrow: "Our services",
    title: "Airport and City Transfer Services in Antalya",
    story1:
      "Founded in Antalya in 2020, Kalypso Exclusive started out with a single vehicle and today serves thousands of local and international guests with airport and city transfers. Our goal from day one was simple: take the stress out of the first and last half hour of a holiday.",
    story2:
      "We now offer vehicles in three segments — economy, luxury and ultra luxury. Whether you are on a short business trip on your own or on a two-week holiday with a large family, there is a vehicle that fits your budget and your luggage.",
    cta: "About Us",
    features: {
      airport: {
        title: "Airport Transfer",
        description:
          "We track your flight and meet you at the terminal exit with a name sign, even if you are delayed. We carry your luggage; you walk straight to your vehicle.",
      },
      support: {
        title: "24/7 Live Support",
        description:
          "With three offices (Antalya Airport, Antalya city centre, Alanya centre) we are reachable around the clock. On late-night arrivals there is still a real person on the line.",
      },
      fleet: {
        title: "Wide Vehicle Fleet",
        description:
          "Well-maintained vehicles across the economy, luxury and ultra luxury segments. We match the vehicle to your needs — large families, golf equipment or a child seat.",
      },
      payment: {
        title: "Secure Payment Options",
        description:
          "Pay the driver in cash or by card. The price is locked in the moment you book; there are no surprise charges on the road.",
      },
    },
  },

  references: {
    eyebrow: "References",
    title: "References – Real Experiences from Antalya Transfers",
    description:
      "From the airport welcome to the hotel door, every journey is a reference for us. The photos below are from real transfers we shared with our guests.",
    cta: "All References",
    /** Lightbox kapatma butonunun erisilebilirlik etiketi. */
    closeLightbox: "Close the enlarged image",
  },

  pricing: {
    eyebrow: "Price list",
    title: "Transfer Prices from Antalya Airport",
    description:
      "Your reliable transfer partner with transparent, fair prices for every budget. The rates below are one-way and per vehicle; they are locked in when you book.",
    note: "Can't find your area on the list? We arrange transfers across the whole of Antalya and the neighbouring provinces — write to us and we will quote you a price.",
    cta: "Book Now",
  },

  blog: {
    eyebrow: "Blog",
    title: "Blog – Travel Tips and Information on Antalya Airport Transfers",
    description:
      "Notes, route suggestions and answers to frequently asked questions that make everything between the terminal exit and the hotel reception easier.",
    readingTime: "{minutes} min read",
    readMore: "Read more",
    cta: "All Posts",
    carouselRegion: "Blog articles — horizontally scrollable list",
    carouselPrevious: "Previous articles",
    carouselNext: "Next articles",
  },

  footer: {
    brandDescription:
      "Since 2020 we have been providing fixed-price VIP transfers from Antalya Airport to hotels, villas and private addresses.",
    contactHeading: "Contact",
    phoneHeading: "Phone",
    sitemapHeading: "Site Map",
    locationHeading: "Visit Us",
    mapTitle: "Kalypso Exclusive location — map of Aksu, Antalya",
    openInMaps: "Open in Google Maps",
    rights: "© {year} Kalypso Exclusive. All rights reserved.",
    bottomNote: "Antalya Airport VIP Private Transfer · Antalya, Türkiye",
    phoneLabels: {
      airport: "Antalya Airport Office",
      city: "Antalya City Centre Office",
      alanya: "Alanya Centre Office",
      whatsapp: "WhatsApp / 24-7 Support",
    },
  },

  comingSoon: {
    eyebrow: "Coming soon",
    body: "We are still preparing this page. In the meantime you can start a booking or contact us directly.",
    ctaBooking: "Book Now",
    ctaHome: "Back to home",
  },

  bookingSummary: {
    heading: "Your selection",
    pickup: "Pick-up location",
    dropoff: "Drop-off location",
    passengers: "Passengers",
    currency: "Currency",
    reference: "Reference price",
    passengersValue: "{adults} adults{children} ({total} in total)",
    childrenPart: ", {count} children",
    oneWay: "{price} · one way",
    titleWithRegion: "Transfer Booking to {region}",
  },

  common: {
    airport: "Antalya Airport",
    required: "*",
    optional: "(optional)",
  },

  wizard: {
    back: "← Back",
    stepLabel: "Step {current} of {total}",

    step2: {
      title: "Please choose the right vehicle for you",
      route: "{pickup} → {dropoff}",
      includedServices: "Included Services",
      oneWay: "One way: {price}",
      roundTrip: "Round trip: {price}",
      bookNow: "✓ BOOK NOW",
      priceNote: "* The price is for the whole vehicle, not per person.",
      priceOnRequest: "Contact us for a price",
      priceOnRequestNote:
        "We cannot calculate an automatic price for this route. Please get in touch and we will quote you individually.",
      currencyNote:
        "Prices are in EUR. The equivalent in {currency} will be confirmed with your booking.",
    },

    step3: {
      warningBanner:
        "If your landing is less than 12 hours away, please contact us on +90 553 232 34 04.",

      personalHeading: "Personal Details",
      fullName: "Full name",
      email: "Email",
      phone: "Phone",
      phoneCountry: "Country code",
      notes: "Additional notes",

      flightHeading: "Flight Details (Arrival)",
      arrivalDate: "Arrival date",
      day: "Day",
      month: "Month",
      year: "Year",
      arrivalTime: "Arrival time",
      hour: "Hour",
      minute: "Minute",
      flightNumber: "Flight number",
      airline: "Airline / Description",
      dropoffAddress: "Destination (hotel or address)",

      summaryHeading: "Summary",
      vehicle: "Vehicle",
      route: "Route",
      passengers: "Passengers",
      passengersValue: "{adults} adults | {children} children",
      tripType: "Transfer type",
      tripOneWay: "One way",
      tripRoundTrip: "Round trip",
      vehiclePrice: "Vehicle price",
      total: "Total amount",

      extrasHeading: "Extras",
      addChildSeat: "Add child seat +",
      addOnboard: "In-car extras +",
      extraUnitPrice: "{price} each",

      /* Three parts so the middle can be a link — see messages/tr.ts. */
      privacyBefore: "I have read and accept the ",
      privacyLinkText: "privacy and security policy",
      privacyAfter: " and the cancellation and refund terms.",
      submit: "Create booking",
      submitting: "Sending…",
    },

    confirmation: {
      eyebrow: "Thank you",
      title: "Your Booking Has Been Received",
      body: "We have your request. Our team will confirm it and get back to you shortly. We recommend noting down your booking code.",
      codeLabel: "Booking code",
      emailNote:
        "A confirmation email has been sent to {email}. If it is not in your inbox, please check your spam folder.",
      newBooking: "Make another booking",

      saveWarning: "Please note down this booking code or save this page.",

      copy: "Copy",
      copied: "Copied ✓",
      copyFailed: "Could not copy — you can select the code manually.",

      whatsappCta: "Send my booking via WhatsApp",
      whatsappNote:
        "Your WhatsApp will open with a ready-made message; just press \"Send\".",

      whatsappMessage:
        "Hello, I have just created a booking.\nPNR code: {code}\nRoute: {route}\nDate: {date}\nI would like to get more information about my booking.",

      whatsappMessageShort:
        "Hello, I would like to get more information about my booking.\nPNR code: {code}",

      savedTitle: "Your Booking Code",
      savedBody:
        "You can quote this code in any correspondence about your booking. Full details are in your confirmation email.",
    },

    errors: {
      generic: "Something went wrong. Please try again.",
      checkFields: "Please check the highlighted fields.",
    },
  },

  blogPage: {
    title: "Your Antalya Travel Guide and VIP Transfer Resource",
    intro1:
      "Antalya is more than a beach resort: the kilometre-long shores of the Turkish Riviera, ancient cities built into the foothills and the lively lanes of Kaleiçi all meet in one place. On this blog we share practical Antalya travel tips, carefully chosen routes and everything worth knowing about the airport transfer.",
    intro2:
      "Whether you are planning a holiday, looking for the finest spots in the region, or wondering why a private VIP transfer is more comfortable — and often cheaper — than an ordinary taxi, our articles stay with you from airport arrival to the last stop on your itinerary. Everything we write comes from first-hand experience.",
    categories: {
      general: "General",
    },
    readingTime: "{minutes} min read",
    empty: "No articles have been published yet.",
    detailPlaceholder: "The content will be added soon.",
    backToList: "← All articles",
  },

  hotels: {
    title: "Airport to Hotel Transfers in Antalya",
    intro1:
      "For Kalypso Exclusive, the ride from the airport to your hotel is not a transfer of location — it is the first hour of your holiday. That is why we turn every journey into an experience that combines safety, comfort and personal attention. Our vehicles pass a hygiene and safety check before every trip; on request a child seat, WiFi, cold refreshments and your preferred air conditioning setting are waiting for you.",
    intro2:
      "Our chauffeurs are trained not only to drive safely but to welcome you well. You travel with someone who knows the region: where to eat, which bay is calm in the morning, what lies along the road to your hotel — just ask.",
    locationsHeading: "Regions",
    allLocations: "All regions",
    chooseLocation: "Choose a region",
    searchPlaceholder: "Search by hotel name…",
    emptyResult: "No hotels match these criteria",
    unknownRegion: "Region not specified",
    resultSummary: "{count} hotels · Page {page} of {pages}",
    previous: "Previous",
    next: "Next",
    last: "Last",
  },

  hotelDetail: {
    eyebrow: "Hotel transfer",
    subtitle: "VIP Transfer from Antalya Airport to {hotel}",
    route: "Antalya Airport → {hotel}",
    imageAlt: "{hotel} VIP transfer vehicle",
    cta: "Quick Booking",
    metaTitle:
      "{hotel} Transfer | VIP Airport Transport in Antalya - Kalypso Exclusive",
    metaDescription:
      "{hotel} private, safe and fixed-price VIP transfer from Antalya Airport. Book now for comfortable, punctual door-to-door transport.",
    schemaName: "Antalya Airport - {hotel} VIP Transfer",
    paragraphs: [
      "Antalya is one of Türkiye's most popular holiday destinations, welcoming millions of local and international guests every year. The first stop of that journey is Antalya Airport, and the half hour after you leave the terminal usually sets the tone for the whole trip. Kalypso Exclusive turns that half hour into a calm beginning rather than a queue and a negotiation, with a private VIP transfer service for {hotel}. Guests heading to {hotel} step off the plane and straight into a waiting car.",
      "Your chauffeur tracks your flight and meets you at the terminal exit with a name sign even if you are delayed, carries your luggage and takes you directly to your vehicle. Every car in our fleet passes a hygiene and safety check before each trip: WiFi, your preferred air conditioning setting, cold refreshments and, on request, a child seat travel with you. Because the journey time for a {hotel} transfer changes with the day and the traffic, our operations team watches current road conditions and routes the driver along the fastest and safest option available. A business traveller on their own and a large family alike will find a suitable vehicle for this hotel; luggage space and seat count for {hotel} guests are agreed together when you book.",
      "The price is locked in the moment you book: there are no surprise charges on the road, and if your flight is delayed we do not bill you for the waiting time. Booking online takes a couple of minutes — choose your destination and vehicle type and you are done. You travel with a team of certified chauffeurs who have worked in the region since 2020. Reserve your {hotel} transfer now; a calm, punctual and elegant arrival at the hotel door is waiting for you.",
    ],
  },

  /**
   * Region page — focus keyword: "Antalya Airport {region} VIP Transfer".
   * Placement mirrors the Turkish source: H1, opening paragraph, one H3,
   * that section's body, and the booking section (5 occurrences).
   */
  regionTransfer: {
    eyebrow: "Region transfer",
    title: "Antalya Airport {region} VIP Transfer",
    route: "Antalya Airport (AYT) → {region}",
    imageAlt: "Antalya Airport {region} VIP Transfer vehicle with professional chauffeur",
    priceLabel: "One way, per vehicle",

    metaTitle: "Antalya Airport {region} VIP Transfer | Kalypso Exclusive",
    metaDescription:
      "Enjoy the Antalya Airport {region} VIP Transfer with Kalypso Exclusive – punctual, comfortable and luxurious, all the way to your hotel.",
    schemaName: "Antalya Airport {region} VIP Transfer",

    intro: {
      p1: "Kalypso Exclusive is one of the most trusted VIP transfer partners on the Turkish Riviera. Our Antalya Airport {region} VIP Transfer covers everything from the moment your plane touches down to the moment you reach your accommodation: no taxi queues, no haggling, no hunting for a bus with your luggage. A fixed price, a punctual chauffeur and a well-kept vehicle — the first hour of your holiday is part of the holiday too.",
      /* Deliberately free of geographic claims — see the note in messages/tr.ts. */
      p2: "{region} is one of the most requested destinations on our transfer network, with accommodation, places to eat and excursion routes keeping it busy with holidaymakers and business travellers alike. Our chauffeurs know the area and its roads, and drop you off right at your door.",
    },

    welcome: {
      title: "Personal Welcome at the Airport",
      body: "Once you land, our chauffeur waits at the terminal exit holding a sign with your name. He helps with your luggage and walks you straight to your vehicle. Because we track your flight data in real time, we adapt to early landings and delays alike — and we never add waiting charges to your {region} journey.",
    },

    fleet: {
      title: "Our Premium Fleet",
      body: "Depending on your party size and luggage, we offer limousines, minivans and SUVs. Air conditioning, leather seats, USB charging and complimentary cold drinks come as standard. A flower service can be arranged on request, and child seats are provided free of charge.",
    },

    distance: {
      title: "Antalya Airport {region} VIP Transfer: Distance & Driving Time",
      body: "The distance between Antalya Airport and {region} is approximately {distance} kilometres. The average driving time for the Antalya Airport {region} VIP Transfer is around {duration} minutes, depending on traffic and the time of day.",
      note: "Our experienced chauffeurs monitor live traffic and pick the smoothest, most comfortable route available at the time.",
    },

    comfort: {
      title: "Your Comfort Comes First",
      intro: "We pay attention to the small details that make the whole journey feel effortless:",
      items: [
        "Complimentary cold drinks and water on board",
        "Child seats available on request",
        "Flower service for special occasions",
        "Experienced, friendly chauffeurs",
        "Clean, air-conditioned premium vehicles",
      ],
    },

    why: {
      title: "Why Kalypso Exclusive?",
      intro: "We have worked in this region for years, and our difference comes down to five things:",
      items: [
        "Met in person at the terminal",
        "Comfortable, modern vehicles",
        "Friendly, multilingual chauffeurs",
        "Flexible service options",
        "Transparent, fair pricing",
      ],
      closing: "Whether you are arriving with your family or here for a short business trip, we plan your {region} transfer around your needs — extra vehicles for larger groups and night transfers for early flights are always on the table.",
    },

    booking: {
      title: "Easy Booking",
      body: "Plan your comfortable, safe transfer in just a few steps. To book the Antalya Airport {region} VIP Transfer all we need is your destination and date; your confirmation arrives by email within minutes.",
      ctaTitle: "Book Now!",
      cta: "Quick Booking",
    },
  },

  about: {
    hero: {
      title: "About Us",
      imageAlt:
        "Businessman stepping into an Antalya VIP transfer vehicle with the chauffeur holding the door",
    },

    intro: {
      p1: "Every journey is really the first page of a new story. Kalypso Exclusive was founded in 2020 on the belief that this first page should open calmly, not in a rush. For us a transfer is not simply getting from one point to another; it is an experience in which our guest feels safe, comfortable and genuinely looked after.",
      p2: "Our service is not limited to Antalya Airport. We pick you up from your hotel, your villa, an address in the city centre or wherever your holiday happens to take you. Our network stretches from the Alanya coastline to the luxury resorts of Belek, from the historic streets of Side to the mountain roads of Kemer.",
      p3: "What holds that network together is our team. Our experienced, certified chauffeurs know more than the roads — they know how to look after a guest. Our call centre operates in four languages and is reachable around the clock. And above everything else sits one principle: road safety. Vehicle maintenance, driver rest hours and route planning are all governed by it.",
    },

    stats: {
      eyebrow: "By the numbers",
      title: "What Trust Adds Up To",
      labels: {
        years: "Years With You",
        drivers: "Professional Chauffeurs",
        vehicles: "Vehicles At Your Service",
        customers: "Happy Customers",
      },
    },

    video: {
      eyebrow: "Our fleet",
      title: "See Our Vehicles Up Close",
      description:
        "The cars that meet our guests are well maintained and checked before every single transfer.",
      fallback: "Your browser does not support the video tag.",
    },

    faq: {
      eyebrow: "Frequently asked",
      title: "Frequently Asked Questions About Antalya VIP Transfers",
      description:
        "From booking and payment to flight delays and child seats — the questions we are asked most, gathered in one place.",
    },
  },

  account: {
    signIn: "Sign In",
    menuLabel: "Account menu",
    myBookings: "View My Booking",
    staffLogin: "Staff Login",
    myBookingsShort: "My Bookings",
    staffPanel: "Staff Panel",
    logout: "Sign Out",
  },

  /** Privacy policy — template, not legal advice (see messages/tr.ts). */
  privacy: {
    eyebrow: "Legal",
    title: "Privacy Policy",
    lastUpdatedLabel: "Last updated",
    lastUpdated: "29 July 2026",

    metaTitle: "Privacy Policy | Kalypso Exclusive",
    metaDescription:
      "We explain which personal data we collect, why we collect it, how long we keep it and who we share it with.",

    disclaimer:
      "This text is a general informational template and does not constitute legal advice. The final wording should be reviewed by a legal adviser.",

    intro:
      "At Kalypso Exclusive we process the data you share with us when using our transfer service solely in order to provide that service. This page explains which data we collect, why, how long we keep it and who we share it with.",

    sections: [
      {
        title: "What data do we collect?",
        body: "Through the booking form we collect only the data needed to carry out your transfer:",
        items: [
          "Full name — so the chauffeur can meet you with a name sign",
          "Email address — for your booking confirmation and status updates",
          "Phone number — so we can reach you on the day of transfer",
          "Flight number and airline — to track your flight and wait if it is delayed",
          "Drop-off address — to take you to the right place",
          "Passenger count, vehicle and extras — to reserve the right vehicle",
          "Any notes you add — to meet special requests",
        ],
      },
      {
        title: "Why do we collect it? (Legal basis)",
        body: "We process this data solely to enter into and perform the transfer contract between you and us (GDPR Art. 6(1)(b)). Your data is NOT used for marketing, never sold, and never shared with advertising networks.",
        items: [],
      },
      {
        title: "How long do we keep it?",
        body: "We retain booking records for 10 years from the transfer date to meet our commercial and tax obligations. If you delete your account, all data not subject to that statutory retention period is erased.",
        items: [],
      },
      {
        title: "Who do we share it with?",
        body: "We do not sell your data or share it for marketing. Data is transferred in only two cases:",
        items: [
          "Email delivery — confirmations and notifications are sent through Resend (resend.com). Only your name, email address and booking summary are passed to that service.",
          "The chauffeur performing the transfer — receives only what is needed for that journey (name, phone, flight and address).",
        ],
      },
      {
        title: "Where is your data stored?",
        body: "Booking records are held in a PostgreSQL database hosted within the European Union. Our email provider Resend is based in the United States, so data contained in emails is transferred outside the EU.",
        items: [],
      },
      {
        title: "Cookies",
        body: "We use no advertising or tracking cookies. There are only two technical cookies: the session cookie (carries your identity once you log in and cannot be read by JavaScript) and your language preference.",
        items: [],
      },
      {
        title: "Your rights",
        body: "Under GDPR Art. 15–22 you have the following rights:",
        items: [
          "To learn what data we hold about you and receive a copy",
          "To have incorrect or incomplete data corrected",
          "To have data erased once no statutory retention period applies",
          "To object to the processing of your data",
          "To receive your data in a portable format",
        ],
      },
      {
        title: "Contact us",
        body: "To exercise these rights, or for any privacy question, please get in touch. We respond within 30 days at the latest.",
        items: [],
      },
    ],
  },

  contact: {
    eyebrow: "Get in Touch",
    title: "Have a question? Reach out to us!",
    description: "We are happy to help.",

    addressHeading: "Address",
    emailHeading: "Email",
    phoneHeading: "Phone",

    faqTitle: "Frequently Asked Questions About Antalya VIP Transfers",

    metaTitle: "Contact | Kalypso Exclusive - Antalya VIP Transfer",
    metaDescription:
      "Get in touch for your Antalya VIP airport transfer. We are available 24/7 by phone, email or WhatsApp.",

    form: {
      formLabel: "Contact form",
      fullName: "Full Name",
      email: "Email",
      phone: "Phone",
      message: "Your Message",
      optional: "(optional)",
      submit: "Send",
      sending: "Sending…",

      privacyLinkText: "I have read the privacy policy",
      privacyAfter: " and accept it.",

      successMessage:
        "Your message has been received; we will get back to you shortly.",
    },
  },

  pages: {
    home: {
      metaTitle:
        "Antalya Airport Transfer | VIP Private Transfer – Kalypso Exclusive",
      metaDescription:
        "Safe and comfortable Antalya airport transfers – to hotels, villas and private addresses. Fair fixed prices, certified chauffeurs, 24/7 support. Book now!",
      keywords: [
        "Antalya airport transfer",
        "Antalya VIP transfer",
        "Antalya private transfer",
        "airport hotel transfer",
        "Kalypso Exclusive",
      ],
    },
    hotels: {
      metaTitle: "Antalya Airport to Hotel Transfers | Kalypso Exclusive",
      metaDescription:
        "Private, safe and fixed-price VIP transfers from Antalya Airport to your hotel. Door-to-door service across 48 regions, from Lara to Alanya and Kemer to Kaş.",
    },
    about: {
      metaTitle: "About Us | Kalypso Exclusive – Antalya VIP Transfer",
      metaDescription:
        "Get to know Kalypso Exclusive, providing safe, comfortable and professional VIP transfers in Antalya since 2020.",
    },
    references: {
      metaTitle: "References",
      metaDescription:
        "Real experiences, guest reviews and a photo gallery from our Antalya VIP airport transfers.",
      title: "References",
      body: "We will gather the full gallery here, along with reviews written by our guests.",
    },
    blog: {
      metaTitle: "Antalya Travel Tips and Transfer Guide | Blog - Kalypso Exclusive",
      metaDescription:
        "Antalya travel tips, routes and transfer know-how. Advice on the Kalypso Exclusive blog for a relaxed holiday and a smooth airport transfer.",
      title: "Blog",
      body: "Our articles on Antalya airport transfers, area guides and travel tips will be here shortly.",
    },
    contact: {
      metaTitle: "Contact",
      metaDescription:
        "Kalypso Exclusive contact details: our Antalya Airport, Antalya city centre and Alanya offices, phone numbers and email address.",
      title: "Contact",
      body: "The addresses of our three offices, their positions on the map and a contact form will appear on this page. For now you can reach us by phone or email.",
    },
    booking: {
      metaTitle: "Book Your Transfer | Kalypso Exclusive",
      metaDescription:
        "Antalya airport VIP transfer booking. Choose your destination and see your fixed price instantly.",
      title: "Booking",
      body: "The booking form where you can choose destination, date, time and vehicle is being prepared. In the meantime we can take your booking by phone or email.",
    },
  },
};

export default en;
