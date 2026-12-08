/**
 * Fallback platform configuration.
 *
 * This is ONLY the seed/fallback. The source of truth at runtime is the
 * `Setting` table (see prisma/schema.prisma) managed from
 * Admin > Settings, so the brand name, currency, timezone, country,
 * tax, and provider config can all change without a code deploy.
 * `src/lib/settings.ts` reads from the database and falls back to these
 * values only if a key is missing (e.g. on first boot before seeding).
 */
export const siteConfigDefaults = {
  platformNameAr: "ميدان",
  platformNameEn: "MIDAN",
  tagline: {
    ar: "اكتشف رياضتك. احجز مكانك. وابدأ الآن.",
    en: "Discover your sport. Book your spot. Get started.",
  },

  country: "QA",
  countryNameAr: "قطر",
  countryNameEn: "Qatar",

  currency: "QAR",
  currencySymbolAr: "ر.ق",
  currencySymbolEn: "QAR",

  timezone: "Asia/Qatar",
  phoneCountryCode: "+974",

  defaultLocale: "ar",
  supportedLocales: ["ar", "en"] as const,

  dateFormat: "DD/MM/YYYY",

  // Tax is OFF by default and fully configurable per Setting > invoice.tax
  tax: {
    enabled: false,
    label: null as string | null,
    rate: 0,
  },

  cities: ["الدوحة", "الريان", "لوسيل", "الوكرة", "الخور"] as const,
} as const;

export type SiteConfig = typeof siteConfigDefaults;
