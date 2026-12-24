import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/new/LegalPage";
import { contact } from "@/lib/contact";
import { guaranteeSentence } from "@/lib/guarantee";
import { careLimits, formatCad, pricing } from "@/lib/pricing";
import { siteConfig } from "@/lib/seo";

const description =
  "Launch24 terms: the 24-hour guarantee, when the clock starts, what's included, and what doesn't count.";

export const metadata: Metadata = {
  title: "Terms",
  description,
  alternates: { canonical: "/terms" },
  openGraph: { title: "Terms | Launch24", description, url: `${siteConfig.url}/terms` },
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms"
      updated="Last updated: December 2026. Plain language, not a substitute for a formal contract."
    >
      <LegalSection title="The offer">
        <p>
          Launch24 delivers the first version of an agreed Launch Package
          within 24 hours of the clock starting. {guaranteeSentence}
        </p>
      </LegalSection>

      <LegalSection title="When the 24-hour clock starts">
        <p>The clock starts when all three are in:</p>
        <ul>
          <li>Your deposit</li>
          <li>Your intake (business name, what you do, contact details)</li>
          <li>Your content, or you tell us to write it</li>
        </ul>
        <p>The scope must also be agreed. It&apos;s the Launch Package, not a custom rebuild.</p>
      </LegalSection>

      <LegalSection title="What doesn't count toward the 24 hours">
        <ul>
          <li>Time we wait on you: slow replies, missing content, or answers to our questions</li>
          <li>Domain, DNS, or hosting connection delays</li>
          <li>Revision rounds after first delivery</li>
          <li>Delays at third-party platforms</li>
          <li>Scope changes after the scope is agreed (extra pages, e-commerce, booking, custom features)</li>
        </ul>
      </LegalSection>

      <LegalSection title="Pricing">
        <p>
          The Launch Package is {formatCad(pricing.launchPackage)} {pricing.currency}{" "}
          plus HST, one time. You get a free proposal first and see the exact
          price before paying anything. Half is paid as a deposit when we start;
          the other half is due before your site goes live. Bigger or custom work
          is quoted separately.
        </p>
      </LegalSection>

      <LegalSection title="What's included">
        <p>
          Responsive design, a contact form, basic SEO, homepage copy, one
          revision round before you go live, and the first year of domain,
          hosting, and care. Not included unless quoted: extra pages, e-commerce,
          online booking, custom photography, and ads.
        </p>
      </LegalSection>

      <LegalSection title="First year and care plan">
        <p>
          The first year starts the day your site goes live. It covers one
          standard .ca or .com domain, hosting, the security certificate, fixes
          if something breaks, and small updates.
        </p>
        <ul>
          <li>
            Small updates: up to {careLimits.updatesPerYear} a year and up to{" "}
            {careLimits.updatesPerMonth}{" "}
            a month. Unused updates don&apos;t carry
            over to the next year.
          </li>
          <li>
            A small update is one request that takes up to{" "}
            {careLimits.minutesPerUpdate} minutes, such as new hours, photos,
            prices, or text. Anything bigger is quoted first.
          </li>
          <li>
            After the first year, the care plan is {formatCad(pricing.careYearly)}{" "}
            a year or {formatCad(pricing.careMonthly)} a month, plus HST, and
            covers the same things.
          </li>
          <li>
            We remind you 30 days before the first year ends. The care plan only
            starts if you say yes. Once you sign up, it renews until you cancel.
          </li>
          <li>
            Cancel anytime by email or text. Your plan runs to the end of the
            period you paid for.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="You own the site">
        <p>
          The website and the domain are yours. If we register the domain, we
          register it for your business. If you already have one, it stays in
          your own account, you keep paying for it there, and the care plan price
          is the same. If you leave, we hand over your site files and move the
          domain to your own account.
        </p>
      </LegalSection>

      <LegalSection title="Contact">
        <p>
          Questions? <a href={`mailto:${contact.email}`}>{contact.email}</a>
        </p>
      </LegalSection>
    </LegalPage>
  );
}
