// The shop's facts in one place, and the schema.org data that search engines and AI assistants read.
// The home page (public/index.html) carries the same LocalBusiness JSON; test/faq.test.mjs checks they match.

export const ORIGIN = "https://zadcsc.com";
export const PHONE = "+96896569646";
export const PHONE_SHOWN = "+968 9656 9646";
export const WA_NUMBER = "96896569646";
export const MAP_URL = "https://maps.app.goo.gl/rAVxtum4hyQSAJ4B7";
export const INSTAGRAM = "https://instagram.com/zad_tires";

// Opening hours, Salalah time (Zaad, Jan 1 2027): every day 9:00 AM to 11:30 PM, Friday 5:00 PM to 11:30 PM.
// The FAQ text says the same (PH.hours in src/faq.js).
export const HOURS = [
  { days: ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"], opens: "09:00", closes: "23:30" },
  { days: ["Friday"], opens: "17:00", closes: "23:30" },
];

const SERVICES = [
  "Tyre sales and fitting",
  "Wheel balancing",
  "Wheel alignment",
  "Oil change",
  "Car batteries",
  "Auto electrics",
  "Car AC repair",
  "Suspension repair",
  "Gear oil change",
  "Injector cleaning",
  "TPMS tyre pressure sensors",
  "Engine repair",
  "Brake pads",
  "Brake disc and drum machining",
  "Rim repair",
  "Full car inspection",
];

export function shopLd() {
  const ld = {
    "@context": "https://schema.org",
    "@type": ["TireShop", "AutoRepair"],
    "@id": `${ORIGIN}/#shop`,
    name: "Zad Tires",
    alternateName: ["Zad CSC", "زاد للإطارات", "زاد"],
    description: "Tyre shop and car service centre in Sahalnoot Industrial Area, Salalah, Oman: tyres with dealer warranty, oil change, alignment, batteries, AC, suspension, brakes and rim repair.",
    url: `${ORIGIN}/`,
    logo: `${ORIGIN}/icon-512.png`,
    image: [`${ORIGIN}/og-image.png`, `${ORIGIN}/news/zad-shop-front.jpg`],
    telephone: PHONE,
    priceRange: "$$",
    currenciesAccepted: "OMR",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Sahalnoot Industrial Area (صناعية صحلنوت)",
      addressLocality: "Salalah",
      addressRegion: "Dhofar",
      addressCountry: "OM",
    },
    geo: { "@type": "GeoCoordinates", latitude: 17.082458, longitude: 54.1914133 },
    hasMap: MAP_URL,
    areaServed: { "@type": "City", name: "Salalah" },
    availableLanguage: ["ar", "en", "fa"],
    sameAs: [INSTAGRAM, MAP_URL],
    makesOffer: SERVICES.map(name => ({ "@type": "Offer", itemOffered: { "@type": "Service", name } })),
  };
  if (Array.isArray(HOURS) && HOURS.length) {
    ld.openingHoursSpecification = HOURS.map(h => ({ "@type": "OpeningHoursSpecification", dayOfWeek: h.days, opens: h.opens, closes: h.closes }));
  }
  return ld;
}

// JSON that is safe inside <script type="application/ld+json">: no "<" can close the tag early.
export const ldJson = obj => JSON.stringify(obj).replace(/</g, "\\u003c");
