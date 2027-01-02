/**
 * Bespoke preview sites for prospects, served at /p/<slug> (see docs/previews.md).
 * Each HTML file is in ./sites, its photos in public/p/<slug>/img/.
 */
export type PreviewSite = { slug: string; business: string; createdAt: string; expiresAt: string };

export const previewSites: PreviewSite[] = [
  { slug: "hx231w-gb-hand-pulled-noodles", business: "GB Hand-Pulled Noodles", createdAt: "2026-10-26", expiresAt: "2027-01-31" },
  { slug: "g0myuz-honest-burgers-fried-chicken", business: "The Honest Burgers & Fried Chicken", createdAt: "2026-10-26", expiresAt: "2027-01-31" },
  { slug: "eq3ohr-btown-bakers", business: "B-Town Bakers", createdAt: "2026-10-26", expiresAt: "2027-01-31" },
  { slug: "bxzoza-keyfades", business: "KeyFades Fresh Fades", createdAt: "2026-10-26", expiresAt: "2027-01-31" },
  { slug: "2wzb43-unique-auto-collision", business: "Unique Auto Collision Centre", createdAt: "2026-10-26", expiresAt: "2027-01-31" },
  { slug: "x4fukw-active-auto-repairs", business: "Active Auto Repairs & Sales", createdAt: "2026-10-26", expiresAt: "2027-01-31" },
  { slug: "l9xv6w-eazy-auto-service", business: "EAZY Auto Service", createdAt: "2026-10-26", expiresAt: "2027-01-31" },
  { slug: "tjr4ig-pet-spa-toronto", business: "Pet Spa Toronto", createdAt: "2026-10-26", expiresAt: "2027-01-31" },
  { slug: "94ju9m-sobaka-grooming", business: "SOBAKA Grooming Salon", createdAt: "2026-10-26", expiresAt: "2027-01-31" },
  { slug: "a767d1-pawny-tail-grooming", business: "Pawny Tail Pet Grooming & More", createdAt: "2026-10-26", expiresAt: "2027-01-31" },
  { slug: "5wc1xk-lumiere-loft", business: "Lumiere Loft", createdAt: "2026-12-23", expiresAt: "2027-01-31" },
  { slug: "k7wq3d-brampton-eye-clinic", business: "Brampton Eye Clinic", createdAt: "2026-12-24", expiresAt: "2027-01-31" },
  { slug: "qstm4h-trusted-key-auto", business: "Trusted Key Auto", createdAt: "2026-12-23", expiresAt: "2027-01-31" },
  { slug: "v8ncke-izzis-bubble-tea", business: "Izzi's Bubble Tea + Corndogs", createdAt: "2026-12-24", expiresAt: "2027-01-31" },
  { slug: "m6xr2t-geely-scarborough", business: "Geely Scarborough", createdAt: "2026-12-28", expiresAt: "2027-01-11" },
  { slug: "r4hq8t-audi-mechanic-maple", business: "Audi Mechanic (Joe, Maple)", createdAt: "2027-01-01", expiresAt: "2027-01-15" },
  { slug: "n3vd8q-pinnacle-consultant", business: "Pinnacle Consultant", createdAt: "2027-01-02", expiresAt: "2027-01-16" },
];

/** The live preview for a slug, or null if unknown or expired (expiresAt is the last day it shows). */
export function getPreviewSite(slug: string, now = new Date()) {
  const p = previewSites.find((x) => x.slug === slug);
  if (!p) return null;
  return now.getTime() > new Date(`${p.expiresAt}T23:59:59-05:00`).getTime() ? null : p;
}
