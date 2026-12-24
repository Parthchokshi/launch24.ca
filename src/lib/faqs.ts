import { guaranteeSentence } from "@/lib/guarantee";
import { careLimits, formatCad, pricing } from "@/lib/pricing";

const care = `${formatCad(pricing.careYearly)} a year or ${formatCad(pricing.careMonthly)} a month, plus HST`;

export const faqs = [
  {
    q: "When does the 24-hour clock start?",
    a: "When three things are in: your deposit, your intake (business name, what you do, contact details), and your content (or you tell us to write it). Until then the clock hasn't started.",
  },
  {
    q: "What's included?",
    a: `The Launch Package is ${formatCad(pricing.launchPackage)} ${pricing.currency}, one time. It includes responsive design, a contact form, basic SEO, homepage copy, one revision round, and your first year of domain, hosting, and care. Extra pages, online booking, and e-commerce are quoted separately.`,
  },
  {
    q: "Can I change things after you deliver?",
    a: `Yes. You get one revision round before you go live, then ${careLimits.updatesPerYear} small updates in your first year, up to ${careLimits.updatesPerMonth} a month. A small update is new hours, photos, prices, or text, up to ${careLimits.minutesPerUpdate} minutes of work. Bigger changes, like new pages or booking, get a separate quote.`,
  },
  {
    q: "What happens after the first year?",
    a: `You choose. Keep the care plan for ${care}. It covers your domain, hosting, fixes, and ${careLimits.updatesPerYear} small updates a year. Or take your site and domain with you. We remind you 30 days before, and nothing renews unless you say yes.`,
  },
  {
    q: "How do I pay?",
    a: "You get a free proposal first, so you see the exact price before paying anything. When you're ready, you pay half as a deposit (card through a secure Stripe link, or e-Transfer) and we start. The other half is due before your site goes live. Prices are plus HST. Nothing is charged before you say go.",
  },
  {
    q: "What is your money-back guarantee?",
    a: `${guaranteeSentence} The full rules are in the guarantee box above and in our Terms.`,
  },
  {
    q: "Do I own the website?",
    a: "Yes. The site and the domain are yours. We register a new domain in your business name and look after the hosting. Already have a domain? Keep it in your own account and we'll connect it. If you leave, we hand everything over.",
  },
] as const;
