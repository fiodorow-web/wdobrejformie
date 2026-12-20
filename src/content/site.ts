/**
 * Single source of truth for the practice's identity and contact data.
 *
 * Everything here is transcribed from the current site (kontakt.pdf / the live
 * footer), NOT invented. The prototype's Footer.jsx hardcoded most of this — it
 * lives here instead so the JSON-LD, the footer and the contact page can never
 * drift apart.
 */

export const site = {
  name: 'W Dobrej Formie',
  legalName: 'W Dobrej Formie — poradnia dietetyczna',
  shortDescription:
    'Poradnia dietetyczna w Węgrowie. Konsultacje, indywidualne plany żywieniowe, analiza składu ciała i strefa zabiegowa modelowania sylwetki.',
  url: 'https://wdobrejformie.net',
  locale: 'pl_PL',
  lang: 'pl',

  /** Where patients actually come — the consulting room. */
  address: {
    street: 'ul. Staszica 4, I piętro',
    city: 'Węgrów',
    /** TODO(klientka): potwierdzić kod pocztowy — nie występuje w żadnym źródle. */
    postalCode: '07-100',
    country: 'PL',
    countryName: 'Polska',
  },

  /**
   * Registered office of the business, which differs from the consulting room.
   * Taken from the regulamin on the current site — needed on legal pages and in
   * the JSON-LD, and easy to get wrong if you only read the contact page.
   */
  legalEntity: {
    name: 'Poradnia dietetyczna W DOBREJ FORMIE Magdalena Skolimowska',
    street: 'ul. Kupientyńska 74A',
    city: 'Sokołów Podlaski',
  },

  phone: '+48 516 462 624',
  /** E.164, for tel: links and structured data. */
  phoneHref: '+48516462624',
  email: 'wdobrejformie@gmail.com',

  nip: '823 162 39 98',
  regon: '146780045',
  bankAccount: '92 1950 0001 2006 0043 7723 0001',

  openingHours: {
    label: 'Poniedziałek – piątek, 8:00–18:00',
    /** schema.org openingHoursSpecification source */
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const,
    opens: '08:00',
    closes: '18:00',
  },

  /**
   * Menus reach patients through DietetykPro's phone app. Its web panel
   * (pacjent.dietetykpro.pl) has not been supported since 23.10.2025, so the site
   * links only to the two app stores — the links come from that panel's own page.
   */
  patientApp: {
    name: 'DietetykPro – dieta i przepisy',
    appStore: 'https://apps.apple.com/pl/app/dietetykpro-dieta-i-przepisy/id6479309416?l=pl',
    googlePlay: 'https://play.google.com/store/apps/details?id=pl.dietetykpro.diet&hl=pl',
  },

  /**
   * Google review form — the link behind the QR code and NFC tag on the
   * "oceń nas w Google" stand in the gabinet (decoded from the client's photo
   * of it, 2026-11). public/qr/opinia-google.svg encodes the same address.
   */
  googleReviewUrl: 'https://g.page/r/CRHiRlR8HiAeEAE/review',

  /** The poradnia's own Google profile — the same short link without /review. */
  googleMapsUrl: 'https://g.page/r/CRHiRlR8HiAeEAE',

  /**
   * The nutrition questionnaire as a PDF to print, fill in by hand and bring.
   * The online version is /formularz-zywieniowy (questions: nutrition-form.ts).
   */
  nutritionForm: {
    pdf: '/dokumenty/formularz-zywieniowy-pacjenta.pdf',
  },

  /** The poradnia's own profiles, supplied by the client (tracking query stripped). */
  social: {
    instagram: 'https://www.instagram.com/w_dobrej_formie/',
    facebook: 'https://www.facebook.com/wdobrejformie.net/',
  },

  /** Response promise made on the current /kontakt/ page for online enquiries. */
  onlineReplyPromise: 'W ciągu 24 godzin otrzymasz od nas wiadomość zwrotną.',
} as const;

export type Site = typeof site;
