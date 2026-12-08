import { prisma } from "@/lib/prisma";
import { siteConfigDefaults } from "@/config/site";

/**
 * Runtime settings resolver.
 *
 * Reads platform config (name, currency, timezone, tax, provider config...)
 * from the `Setting` table so it's editable from Admin > Settings without
 * a code change. Falls back to `siteConfigDefaults` for any key that
 * hasn't been seeded yet. Cached per-request via React's fetch memoization
 * is not applicable here (this hits Postgres, not fetch), so callers in
 * hot paths should pass results down rather than re-querying per component.
 */
export async function getSettings() {
  const rows = await prisma.setting.findMany();
  const overrides = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  const str = (key: string, fallback: string) => (typeof overrides[key] === "string" ? (overrides[key] as string) : fallback);

  return {
    platformNameAr: str("general.platformNameAr", siteConfigDefaults.platformNameAr),
    platformNameEn: str("general.platformNameEn", siteConfigDefaults.platformNameEn),
    country: str("general.country", siteConfigDefaults.country),
    currency: str("general.currency", siteConfigDefaults.currency),
    timezone: str("general.timezone", siteConfigDefaults.timezone),
    phoneCountryCode: str("general.phoneCountryCode", siteConfigDefaults.phoneCountryCode),
    defaultLocale: str("general.defaultLocale", siteConfigDefaults.defaultLocale),
    tax: (overrides["invoice.tax"] as typeof siteConfigDefaults.tax | undefined) ?? siteConfigDefaults.tax,
  };
}
