export const pricing = {
  currency: "CAD",
  launchPackage: 699,
  /** Care plan after the included first year. Payment links: see docs/PRD.md §4. */
  careYearly: 299,
  careMonthly: 30,
} as const;

export function formatCad(amount: number) {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: pricing.currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export const launchPackagePriceLabel = formatCad(pricing.launchPackage);

/** Value of the first year of care that comes with the package (12 x the monthly price). */
export const firstYearCareValue = formatCad(pricing.careMonthly * 12);

/** Limits on what counts as a small update, in the first year and on the care plan. */
export const careLimits = { updatesPerYear: 30, updatesPerMonth: 3, minutesPerUpdate: 15 } as const;

/** What the Launch Package includes. Shared by the page, FAQ, and JSON-LD. */
export const launchPackageIncludes = [
  "Responsive design that works on any phone",
  "Contact form that emails you",
  "Basic SEO so Google can find you",
  "Homepage copy, written for your business",
  "One revision round before you go live",
  "Your domain and hosting for the first year",
  `First-year care: ${careLimits.updatesPerYear} small updates (worth ${firstYearCareValue})`,
] as const;
