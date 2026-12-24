# Launch24 — Product Requirements & Source of Truth

> **Last updated:** 2026-12-24
> This is the single source of truth for what launch24.ca is, what it does today, and why.
> **Claude Code must read this before working, and update it in the same commit as any
> change that affects behavior, a decision, a setting, or a removed feature.**
> Never put secret values in this file (names of settings only).

## How to keep this file current
- Changed behavior or design → update **§3 Current state** (and **§4 Settings** if a flag/env var is involved).
- Made, reversed, or replaced a decision → add a dated entry to **§5 Decisions**. If it replaces an older one, mark the old one `SUPERSEDED by …` and keep it. Do not delete history.
- Removed or hid a feature → add it to **§6 Removed / parked** with the reason and how to bring it back.
- Something is waiting on the owner or unverified → **§7 Open items**. Remove it when resolved.
- Every change → one line at the top of **§8 Change log** (newest first).

---

## 1. Product and goal
**Launch24** sells custom websites for local Canadian businesses (GTA / Ontario): *"Website in 24 hours. Or it's free."*
Visitors mostly arrive by scanning a QR code on a lawn sign or a printed ad, on a phone. Everyone sees the same site: the dark "Night Shift" design (chosen 2026-10-23; replaced the yellow/black sign-style page).

**One goal:** get the visitor to call, text, WhatsApp, or send a voice note within ~30 seconds. No long form above the fold.

**Offer:** Launch Package, **$699 CAD + HST (13% in Ontario), one-time**, paid as a 50% deposit to start and 50% before go-live (Stripe Payment Links; HST added by Stripe Tax). Includes responsive design, contact form, basic SEO, homepage copy, one revision round, **and the first year of domain, hosting and care** (worth $360). **Care plan after year one: $299/year or $30/month + HST**, same price if the client brings their own domain (it stays in their account, on their card). Care = domain, hosting, SSL, fixes, up to 30 small updates a year (max 3 a month, up to 15 minutes each). Opt-in: remind 30 days before, starts only if the client says yes. Free proposal first, deposit only when work starts, the client owns the site. Bigger projects → custom quote.

**Guarantee (exact sentence, use verbatim wherever the guarantee is stated; the words "money-back guarantee" are deliberate, owner's rule 2026-11-17):**
> "Money-back guarantee: if we miss the 24 hours, your deposit is refunded in full."
>
> Source constant: `src/lib/guarantee.ts`. Headline: "Website live in 24 hours, money-back guarantee." (guarantee card heading: "24 hours. Or your money back.").

**24-hour clock:** starts when deposit, intake, and content (or "we write it") are all in. It waits on client replies; domain/DNS delays and revision rounds don't count. Full rules: `/terms`.

**Brand (site, "Night Shift"):** near-black `#08090C` background, surfaces `#101218`/`#161922`, text `#EEF0F5`, muted `#8F97A8`, brand gold `#FFD60A` used as light/accent (soft glows allowed), WhatsApp green `#25D366` for the WhatsApp button. Headlines Bricolage Grotesque (sentence case), body Onest, labels JetBrains Mono. Gold "24" square logo + LAUNCH24 wordmark. No stock photos. Share images and icons match the site (since 2026-10-23); lawn signs stay yellow/black. Tone: plain, confident, no jargon. **Never use fake stats or fake testimonials.**
Contact: phone 437-365-2475 (`tel:`, `sms:`, WhatsApp `wa.me/14373652475`), email hi@launch24.ca.

## 2. Stack and hosting
- Next.js 16.2.10 (App Router), React 19, Tailwind CSS 4, TypeScript. **Next 16 has breaking changes: read `node_modules/next/dist/docs/` before writing Next code** (see `AGENTS.md`).
- Hosting: Vercel project `launch24-ca`; production deploys from `main`. Preview deploys do **not** have the storage env vars.
- Email: Resend. Storage: Cloudflare D1 database `launch24` (HTTP API). Analytics: Google Ads tag, GA4 (not active yet), Vercel Web Analytics.
- Fonts are bundled in the repo and loaded with `next/font/local`, so builds never download from Google: Bricolage Grotesque + Onest + JetBrains Mono (`src/app/fonts/`, default design; root layout). Share images and the Apple icon use bundled WOFF copies of the same fonts (`src/app/assets/`, see `FONTS.md`); Anton is no longer used anywhere. Hanken Grotesk belongs to the parked old design, is bundled in the repo (`src/components/old/HankenGrotesk-latin.woff2`, since 2026-12-24) and loads only when that design is shown (`src/components/old/font.ts`).

- **Client sites (paid) go on Cloudflare** (since 2026-12-24): one Cloudflare Pages project per client, named `l24-<business>`, in the owner's Cloudflare account. Free up to 100 Pages projects per account; past that use Workers static assets (US$5/month, 500 sites). New domains: Cloudflare Registrar, in the client's business name. Existing domains stay at the client's registrar; the bare domain needs its nameservers pointed at Cloudflare, so **copy all DNS records, especially email (MX, SPF, DKIM, DMARC), before switching**. launch24.ca and the `/p/` previews stay on Vercel.

## 3. Current state

### 3.1 One URL, one default design (old design parked)
`/` renders the **NEW** yellow/black design (`src/components/new/`) for **everyone**. Canonical `https://launch24.ca/`. The page renders per request because it reads `searchParams` (the `?design=` preview).
- Switch: `NEW_DESIGN_MODE` in `src/lib/flags.ts` (`"everyone"` default, or `"off"` to show the OLD design to everyone). Logic: `resolveDesign()` in `src/lib/design.ts`; page: `src/app/page.tsx`. No cookie is involved in choosing a design.
- `?design=old` / `?design=new` force a version for previewing.
- The **OLD** (original lavender) design is **parked**: code kept in `src/components/old/`, loaded only when shown (dynamic import; its font loads only then). It does not appear on the live site.
- Each design is wrapped in `.design-new` / `.design-old` with its own CSS variables (`src/app/globals.css`) so they can't affect each other.
- `/terms` and `/privacy` use the NEW (Night Shift) styling.

### 3.2 NEW design: "Night Shift" (`src/components/new/`)
Dark, premium look; styles are plain CSS classes scoped to `.design-new` in `src/app/globals.css` (Tailwind only for a few utilities in the form). Order: Top bar (logo + "Taking new projects") → Hero → business-type strip → **"One chat. One live site."** story → How it works (4 tiles) → Pricing + Guarantee (side by side on desktop) → "Rather we call you?" form → FAQ (7) → *[Our work — hidden, see §6]* → Final CTA → Footer. Sticky bottom bar (WhatsApp + Call) on phones (< 640px).
- **Hero:** kicker (mono, with gold dot), H1 "Website live in 24 hours, money-back guarantee." with "24 hours" in glowing gold, "Custom-designed. Mobile-ready. You own it.", the guarantee sentence (gold left rule), buttons in this order: **WhatsApp us** (green, primary, light sweep) / Call / Text us. **Phones (< 768px):** WhatsApp full width, then Call and Text side by side; the Call button reads "Call" (number in its `aria-label`, and printed under the final CTA). **From 768px:** one row `1fr 1.5fr 1fr`, Call reads "Call 437-365-2475" and never wraps (in the hero at 880–1099px WhatsApp goes full width with Call and Text below, because the column is too narrow for three). Then "Send a 30-second voice note" (scrolls to the form and focuses Record; does not auto-start the mic). Right column (below the buttons on phones): decorative 24-hour dial (`Dial.tsx`) whose short hand sweeps around the rim (never across the countdown) and clock counts down from 24:00:00. **From 880px (two columns, 1.4 : 1):** the headline is sized to its column, `clamp(42px, 5vw, 55px)` on three lines, "24 hours" and "money-back" never split, the gold glow sits behind the dial, and the whole hero fits in a 1280×680 window. The whole hero (through the voice-note link) fits above the sticky bar on a 375×667 phone (verified 2026-11-17 with the money-back headline: link ends at 509px, bar starts at 592px; the headline size below 880px is `clamp(34px, 8.6vw, 112px)`).
- **Hero copy** (`src/lib/hero.ts`): one version for everyone: kicker "LOCAL BUSINESS?", the H1 above. Lawn-sign and v2b variants removed 2026-11-17 (§6). UTMs are still captured and attached to events and leads.
- **Story** (`Story.tsx`): an **example** WhatsApp chat (a Brampton bakery asks for a site, sends photos and menu, is told the preview comes within 24 hours) → gold arrow → a phone showing a **sample** "Brampton Bakehouse" site, then a "Preview ready" badge. Plays once when scrolled into view (IntersectionObserver; without JS or with reduced motion it is simply shown), "Play again" button. Always labelled "Example chat and sample website, made up to show how it works. Not a real customer." Never present it as a real client.
- **Form** (`LeadForm.tsx`, logic unchanged): fields NAME, PHONE (`type=tel`), BUSINESS NAME, each a real `<label>`+`<input>` with autocomplete `name` / `tel` / `organization`. Then a dropdown "How did you hear about us?" (optional in behavior, but the label deliberately does **not** say "optional"; it is never required) (`heard_from`: Lawn sign, Google, Friend or family, Facebook or Instagram, WhatsApp, Other; one shared list in `src/lib/heard-from.ts`, same dropdown on the CURRENT form; never preselected, so the answer is genuinely self-reported). Optional voice note: record in browser or upload audio (max 8 MB; recording max 2 min). Button text "Call me back" (gold), disabled while sending (also guarded against double-tap). Success: **"Got it. We'll call you back as soon as we can."** (never promise a specific time). Honeypot field `_hp`.
- **Accessibility:** tap targets ≥ 48px, 4.5:1 contrast (muted text 6.8:1 on the background, 6.4:1 on cards), visible gold focus rings, skip link, `prefers-reduced-motion` turns all animation off.
- Text and WhatsApp buttons open with a short fill-in message (`MESSAGE_TEMPLATE` in `src/lib/contact.ts`): "Hi Launch24! I'd like a website." then blank lines for "Business name:", "What we do:", "City:". **No tracking tag in the message** (removed 2026-10-23). Clicks are still tracked as events with UTMs.
- `/terms` and `/privacy` use the same dark styling (`LegalPage.tsx`). Browser theme colour and manifest colours are `#08090C`.

### 3.2a Prospect previews (`/p/<slug>`)
Bespoke one-page sites for businesses that don't have a website, sent privately as a sales tool (see `docs/previews.md`). Each is its own design (no shared template, owner's call 2026-10-25), stored as one self-contained HTML file in `src/previews/sites/<slug>.html`, photos in `public/p/<slug>/img/`, listed in `src/previews/index.ts` (slug, business, createdAt, expiresAt). Served by the route handler `src/app/p/[slug]/route.ts` (read per request; outside the site layout, so no Launch24 header, Google Ads tag or GA on these pages).
- **Shared Launch24 layer** (same in every preview): thin "Preview made for X by Launch24. Not live yet." bar, a **Make it yours** button opening a drawer with colour swatches (on phones < 768px the drawer closes as soon as a colour is tapped so the change is visible; on desktop it stays open), editable name/tagline, a checklist, "$699 + HST, one-time", the included first year of domain, hosting and care (the price after year one is deliberately not shown on previews, owner's call 2026-12-24), and the guarantee sentence, **Pay $349.50 deposit** (Stripe deposit Payment Link, `client_reference_id` = business name with non-alphanumerics as `_`) and **WhatsApp us** (prefilled with the chosen colour and edits, addressed to Launch24). The intro card is headed "A note from Launch24" and says "We made this…". **No owner name anywhere on a preview** (owner's rule 2026-12-15). Source: `docs/previews-kit/l24-layer.html`.
- **Private:** `noindex` meta + `X-Robots-Tag` on pages, photos, scripts and fonts, `Cache-Control: private, no-store`, `/p/` disallowed in robots, not in the sitemap, not linked from the site, slugs start with 6 random characters. **404 after `expiresAt`** (end of that day, Toronto time; default 14 days after creation).
- **Truth rules:** only the business's own public info (Google listing, Instagram); reviews quoted word for word with first name + initial; stock photos labelled "Sample photos. We'll use yours."; no invented prices, awards or claims. The business's own public listing/social photos may be used instead of stock when the page says where they came from (no customer faces saved in the repo).
- **Social videos** (first used on Lumiere Loft): official Instagram (`/reel/<code>/embed/`) and TikTok (`/player/v1/<id>`) players in a pop-up, loaded only when tapped; video files are never copied. Reels with licensed music only play on Instagram, so check each one plays inline first.
- The drawer's "we added …" line can be changed per preview with `L24CFG.added` (default: "your hours, address and Google reviews").
- **Lead questions** (first used on Trusted Key Auto): a guided request that branches by need (buy, sell, paint film, tint) and ends with one full lead summary. On a preview nothing is sent or stored; on a paid site it must be wired to the business's email or WhatsApp.
- **Coverage checker and booking request** (first used on Brampton Eye Clinic): age + condition → whether OHIP covers the exam (rules from ontario.ca, checked 2026-12-24) → pre-filled appointment request. Nothing is sent or stored on a preview. A "Larger text" button is included for patients with poor sight.
- **Redesigns of an existing site** must look and work nothing like it (owner's rule 2026-12-24), and must show the owner what the business gains. First used on Brampton Eye Clinic: a **What you gain** button in the preview bar opens an owner-only panel with a sample lead, an extra-exams calculator (their own published price × a number they choose, labelled as arithmetic, never a forecast), and a swipe before/after of their real home page. The booking form asks different questions for each need, sends sudden symptoms to a phone call instead, and shows the lead the front desk would get. The clinic's own Instagram videos each have a booking button; `?from=instagram` opens them and marks the lead as from Instagram.
- **Regulated health clinics:** no testimonials, review scores, superlatives, comparisons or "specialist" wording on Ontario optometry pages (College of Optometrists of Ontario advertising rules, O. Reg. 119/94 Part I, s. 22). Check the profession's own rules before building for another regulated clinic.
- **Full rebrand with a 3D scene** (Izzi's Bubble Tea + Corndogs, `/p/v8ncke-izzis-bubble-tea`, first used 2026-12-24): new logo (one i is a straw, the other a corndog), guava pink / milk / syrup palette, Bodoni Moda Black Italic at its smallest optical size (`opsz` 6, thicker thin strokes, owner's pick 2026-12-24) + Familjen Grotesk. The cup and corndog are scaled to the free space (`fit()` in `page.js`) so they never touch the headline, tabs, names or buttons; the headline turns dark on light backgrounds. In-page jumps use `goTo()` in `page.js`, which re-measures the target while scrolling; don't go back to `scroll-margin`. On phones the floating "Make it yours" button hides over the menu. Reviews are speech bubbles with 3D renders, plus one burst of 320–460 hearts the first time the section is reached (none with reduced motion). A live three.js cup pours and floods the screen on scroll, then refills for each of 33 drinks and swaps to a corndog that changes coating for the 8 corndogs. 51 items from their Square order page. Reduced motion shows still renders with no pour; without WebGL a still cup image is used. Food photos and packaging are AI-made and labelled as illustrations in the footer. Source and rebuild steps: `docs/previews-kit/izzis/`; the script and fonts sit in `public/p/<slug>/`.
- Workflow: Claude finds leads, builds previews and drafts outreach; the owner approves every message before it is sent.

### 3.3 OLD design (parked) (`src/components/old/`)
The original lavender site: Hero, Process, Pricing, FAQ, GetStarted (call/WhatsApp/text/email + form). **Not shown** unless `NEW_DESIGN_MODE = "off"` or `?design=old`. Its form needs phone + email + (note or voice memo) and has the "How did you hear about us?" dropdown. It has click events for call/text/WhatsApp (`OldClickTracking`). Its copy uses older wording (e.g. "You don't pay"); the one-sentence guarantee rule applies to the NEW design only.

### 3.4 Tracking and attribution
- **UTMs:** `utm_source/medium/campaign/content` saved on first load to localStorage key `l24_utm` (cookie fallback, 30 days). A URL that carries UTMs replaces stored ones; a plain visit keeps them. Code: `src/lib/tracking.ts`, mounted via `UtmCapture` in the root layout.
- **Every event and form submission carries the four UTMs and `design_version`** (`new`, or `old` while previewing the parked design). `design_version` is read from `data-design` on the page wrapper; pages without it (terms, privacy) count as `new`.
- **Events:** `page_view`, `cta_call_click`, `cta_text_click`, `cta_whatsapp_click`, `voice_note_start`, `form_submit`, plus `preview_view` (open), `preview_changes_click` (WhatsApp us), `preview_claim_click` (Pay the deposit) on `/p/<slug>`, sent to D1 only (no GA there) with `path = /p/<slug>`. Sent to GA4 via `gtag` and, as a first-party copy, to `/api/event` → D1 table `events` (with an anonymous visitor id in localStorage `l24_vid`).
- **GA4:** loads only if `NEXT_PUBLIC_GA_MEASUREMENT_ID` is set; its automatic page_view is turned off (we send our own). Marking events as conversions must be done in the GA4 admin UI (not in code).
- **Google Ads:** tag `AW-18341001020` loads on every page; the lead-form conversion fires on a successful submit (plus a backup pixel). Config in `src/lib/ads.ts`.
- **Google Business Profile links** use `utm_source=google&utm_medium=organic&utm_campaign=gbp&utm_content=gbp_<placement>` (`gbp_website`, `gbp_booking`, `gbp_product`, `gbp_post_*`), so GBP visits show as their own rows in `/report` and on leads. No code change needed. Guide and upload-ready images (Night Shift style since 2026-10-23, rendered from `source/*.html` with the bundled fonts): `brand/google-business-profile/`.
- **Social profile links** (LinkedIn, X, Instagram, Facebook, Reddit) use `utm_source=<linkedin|x|instagram|facebook|reddit>&utm_medium=social&utm_campaign=profile|post&utm_content=<li|x|ig|fb|rd>_profile|_bio|_page|_post_<topic>`, so each platform shows as its own row in `/report`. Setup guide, field-by-field copy and upload-ready images (Night Shift): `brand/social/`.
- **Vercel Web Analytics:** `<Analytics />` in the root layout (page views/visitors only).
- No cookie is set by us. Storage used: `l24_utm`, `l24_vid` (localStorage; UTMs also fall back to a cookie of the same name if storage is blocked).

### 3.5 Leads and storage
- `POST /api/lead` (both forms; the new form sends `design_version=new`). Validation depends on `design_version`: **new** = name + phone (≥7 digits) + business; **old** = phone + email + (message or voice note). Voice note max 8 MB.
- Each lead is **emailed to hi@launch24.ca** (Resend; voice note attached; includes UTMs, `design_version`, "Heard about us", page URL) **and** inserted into D1 `leads`. The visitor sees success if either worked. If neither is configured on a deployed site, the form returns an error instead of faking success.
- D1 `launch24` (id `4bc0863d-2e5d-46f3-8e2c-7027aa065ab9`): tables `leads` (incl. `heard_from` from both forms; blank when unanswered; unknown values are stored as blank), `events`; views `design_report`, `leads_by_variant`. Schema: `docs/leads.sql` (already applied). Code: `src/lib/leads-db.ts`.
- Voice notes are **not** stored in D1, only emailed.

### 3.6 `/report`
Private page (`/report?key=<REPORT_KEY>`, 404 without the right key; noindex; disallowed in robots, as are `/api/` and `/p/`). Table per `design_version` × `utm_content`: visitors (unique browsers loading `/`), call / text / WhatsApp clicks, form submissions. All time. Same data: `SELECT * FROM design_report;` in D1.

### 3.7 SEO and metadata
Title "Launch24: Website live in 24 hours, money-back guarantee." Meta and OG descriptions contain the guarantee sentence. Canonical `https://launch24.ca/` is set as an explicit `<link>` in `src/app/page.tsx` (Next trims the slash from metadata canonicals). OG/Twitter images (Night Shift: dark background, gold glow and dial arc, "24 hours." in gold, include the guarantee sentence; `src/lib/og.tsx`), favicon (`icon.svg` + `favicon.ico`: rounded gold square, black "24" as outlines), Apple icon (gold square, black "24"), Apple icon, manifest, sitemap, robots, JSON-LD (Organization, WebSite, ProfessionalService with offer, FAQPage). Terms and Privacy links in every footer.

## 4. Settings and where they live
| Setting | Where | Notes |
|---|---|---|
| `NEW_DESIGN_MODE` = `"everyone"` \| `"off"` | `src/lib/flags.ts` | Default `"everyone"` (new design for all). `"off"` = old design for all. Redeploy after changing. |
| `SHOW_PORTFOLIO` = `false` | `src/lib/flags.ts` | Shows "Our work" on the NEW design. Content in `src/lib/proof.ts`. |
| Contact details | `src/lib/contact.ts` (+ `NEXT_PUBLIC_PHONE`, `NEXT_PUBLIC_PHONE_DISPLAY`, `NEXT_PUBLIC_EMAIL`) | |
| Pricing, package list | `src/lib/pricing.ts` (new) / `src/lib/old/pricing.ts` (current) | |
| Guarantee sentence | `src/lib/guarantee.ts` | |
| Hero copy | `src/lib/hero.ts` | Single version, no UTM variants. |
| Env (production): `RESEND_API_KEY`, `RESEND_FROM` | Vercel | Lead email |
| Env (production): `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_D1_DATABASE_ID`, `CLOUDFLARE_API_TOKEN` | Vercel | D1 storage; token needs D1 Edit |
| Env (production): `REPORT_KEY` | Vercel | Unlocks `/report` |
| Env (not set yet): `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Vercel | Turns GA4 on; redeploy after setting (build-time value) |
| Env (not set yet): `GOOGLE_PLACES_API_KEY` | Claude cloud environment (not Vercel) | Lets Claude search Google Maps for leads (Places API, Text Search + Place Details). Not used by the site. |
| Preview expiry, list of live previews | `src/previews/index.ts` | Change `expiresAt` to extend a preview; delete its entry, HTML file and `public/p/<slug>/` to take it down. |
| Stripe Payment Links: deposit $349.50 + HST (`buy.stripe.com/5kQaEWfXA6hcaibfLUe7m0n`) and balance $349.50 + HST (`buy.stripe.com/3cI4gyaDg20Waib9nwe7m0o`) | Stripe (Vir Ventures account, metadata `app=launch24`); deposit link is `PAY` in `docs/previews-kit/l24-layer.html`, baked into each preview's HTML. The "Launch24 Leads - Troy" Google Sheet (owner's own, name kept from a former salesperson) builds per-business links in its Leads tab. | Public links, not secrets. Automatic tax on (Stripe Tax, Canada GST/HST registration). The old full-price $699 link (`9B65kC9…`) is no longer used. |
| Stripe care plan Payment Links (product `Launch24 Care Plan`, metadata `app=launch24`): yearly $299 + HST (`buy.stripe.com/aFabJ012G49475Z0R0e7m0p`), monthly $30 + HST (`buy.stripe.com/eVq00ibHkcFAcqjczIe7m0q`) | Stripe | Charge right away and renew until cancelled, so send only when the first year ends. Append `?client_reference_id=Business_Name`. Not linked from the site. |
| Care plan prices and limits | `src/lib/pricing.ts` (`careYearly`, `careMonthly`, `careLimits`) | Used by the pricing card, FAQ and /terms. |
| Browser storage keys | `l24_utm` (UTMs, 30d cookie fallback), `l24_vid` (visitor id) | Disclosed on `/privacy`. No design cookie. |

## 5. Decisions
Newest first. Superseded entries are kept.

- **2026-12-24 — Izzi's preview is a complete rebrand, not a tidy-up.** Owner asked for it (a friend's shop): 3D tea pouring out of the cup, scroll-driven menu, playful copy. Copy is exaggerated about taste only; no awards, "first in Peterborough" or family-owned claims because we couldn't confirm them.

- **2026-12-24 — Troy no longer works with Launch24.** There is no salesperson now; don't write outreach as from Troy or plan work around them. The rule that previews never show the owner's name stays.

- **2026-12-24 — Bundle all site fonts instead of downloading them from Google at build time.** The download failed a third Vercel build. Same font files as before, so the look is unchanged; Latin characters only.

- **2026-12-24 — First year of domain, hosting and care is included in the $699; care plan is $299/year or $30/month + HST after that.** Owner's offer. Update size and monthly limit added so the hours stay predictable. SUPERSEDES the earlier "no care plans / optional add-on" rule (2026-10-23) and the "one revision round, no ongoing maintenance, domain and hosting on your own accounts" copy.
- **2026-12-24 — Host client sites on Cloudflare, not Vercel.** Cheapest (free for simple sites), and domain, DNS and hosting sit in one place. launch24.ca itself stays on Vercel.

- **2026-12-24 — Smaller desktop headline.** Owner said the desktop hero looked absurd: the headline grew to 112px in a half-width column, stacked six lines and pushed the buttons off the screen. Desktop now caps at 55px on three lines so the headline, guarantee and buttons are all visible at once. Phone layout unchanged.

- **2026-12-24 — Brampton Eye Clinic preview: professional look, one Book button per screen.** Owner found the orange and playful type "kiddish", disliked the 1-or-2 focus game, and counted three Book buttons on the phone hero. Now navy and teal, Source Serif 4 + Libre Franklin, a labelled form instead of fill-in-the-blanks, and a hero photo that comes into focus by itself about two seconds after it loads. On phones the sticky bottom bar holds the only Book button and the header has a menu; on desktop Book is in the header. Insurers are separate pills in their own section. SUPERSEDES the look, lens game and fill-in-the-blanks form in the entry below.

- **2026-12-24 — Brampton Eye Clinic preview rebuilt from scratch.** The owner said the first version looked like the clinic's existing site with tidier content, so it gave them no reason to buy, and asked for visible business value (right questions, better contact form, Instagram). New look (ink, tangerine, sky; Lexend + Atkinson Hyperlegible Next), "1 or 2?" lens hero, see-through-their-eyes condition viewer, one-slide exam price, fill-in-the-blanks booking, videos and the owner panel. Replaces the first design (git history: merge of PR #25). The page no longer says how many optometrists there are, because the clinic's Instagram names a Dr. Purba who isn't on its website.

- **2026-12-24 — Brampton Eye Clinic redesign leaves out its testimonials and "4.9" rating, and shows every optometrist.** Ontario optometrists can't advertise with testimonials or superlatives, so business comes from answering patients' first questions instead: coverage, cost ($140, from the clinic's own article), languages, doctors and booking. Owner asked that all optometrists be shown: Dr. Carvalho, Dr. Pelia and Dr. Uzuana (the three on the clinic's site) appear in full profiles in the doctors section, each with a booking button. (They were also in the hero at first; removed from there the same day at the owner's request.)

- **2026-12-24 — Trusted Key Auto preview follows the brand guide the owner sent.** Charcoal `#0B0D12`, gold `#C8A348`, stone `#F5F6F7`, slate `#6B7280`, Montserrat headings, Inter body, its logo, service icons and wording. A client's own brand guide wins over the previews brief (which normally rules out Inter). Replaces the light silver look of 2026-12-23. The guide's business-card phone, email and website are not used: the number is a placeholder (555) and `trustedkeyauto.ca` returned 404 with no email set up.

- **2026-12-23 — Trusted Key Auto preview qualifies leads before contact.** Owner said the broker answers the same questions over and over (which car, budget, buying stage, details of a car being sold), so the form collects them all up front. No licence, price, savings or review claims are made because none could be verified.

- **2026-12-23 — Previews may embed the business's own social videos.** Owner asked for it on the Lumiere Loft preview. Official players only, loaded on tap, with the creator credited. Their $200/hour Tagvenue rate is left off the page because it may be out of date.

- **2026-12-15 — Price is $699 + HST, paid 50/50.** Owner is over the $30k small-supplier limit, so HST is charged on top (Stripe Tax). Customers pay a $349.50 + HST deposit to start and $349.50 + HST before go-live, through two Stripe Payment Links; the salesperson sends each lead's link with the business name as `client_reference_id`. Previews' pay button now opens the deposit link. Site pricing card, FAQ, /terms and JSON-LD say plus HST.

- **2026-12-15 — No owner name on previews.** The owner asked that previews say "A note from Launch24" and never show their name (a salesperson, Troy, did outreach then; no longer, see 2026-12-24). Note heading, WhatsApp button ("WhatsApp us"), the prefilled WhatsApp text ("Hi Launch24!") and "We made this" changed in all 10 previews and the kit.

- **2026-11-17 — Headline reworded to "Website live in 24 hours, money-back guarantee." (owner, later same day; replaces the "Guaranteed or your money back." headline below).**
- **2026-11-17 — Say "money-back guarantee" everywhere; headline says "Guaranteed or your money back."** Owner wants that word on the site. New sentence in §1 replaces "If we miss the 24 hours, you pay nothing. Your deposit is refunded in full." (SUPERSEDED, and the 2026-10-07 "or it's free stands alone only in headlines" rule is superseded too). The guarantee card tag/heading, FAQ question ("What is your money-back guarantee?"), page title, meta and share image follow. Same day: **lawn-sign/v2b hero variants removed** (owner: signs no longer used); one hero for everyone. Not changed: the parked old design and the already-built `/p/` previews (they still carry the old sentence; update `docs/previews-kit/l24-layer.html` and the HTML files if any are still live).

- **2026-10-25 — Previews are bespoke designs, not one template.** The owner rejected the template previews ("literally the same template… I need each website studio quality and unique"). Each preview is now a hand-built HTML page with its own look and one interactive idea from the business's reviews, plus the shared Launch24 layer; hosted on launch24.ca/p/ (owner asked 2026-10-26). Replaces the one-template/four-niches part of the 2026-10-23 previews entry. Launch24 is described as Markham-based in outreach.

- **2026-10-23 — Sell with pre-built previews; Claude does the work, the owner approves.** Find established businesses without a website (Google Maps via the Places API, Instagram by hand), build a private preview at `/p/<slug>`, and send it with a short message. The owner approves every outreach message before it's sent; Claude sends approved emails from hi@launch24.ca, the owner sends Instagram/WhatsApp with one tap. Care plans are an optional add-on, not counted in the plan. Plan: https://claude.ai/artifact/3HXpr15yC9ebTchdGzV8cN (template part SUPERSEDED 2026-10-25: bespoke previews, see above)

- **2026-10-23 — No ref tag in WhatsApp/text messages; use a fill-in template instead.** The owner saw "(ref: lawn_sign/v2b)" in a real WhatsApp draft and wanted it gone. The prefilled message is now a short note with "Business name / What we do / City" for the visitor to complete. Replaces the "sign ref tags stay ON" part of the 2026-10-08 entry. Attribution for texts/WhatsApps now relies on the click events (which still carry UTMs) and on asking.

- **2026-10-23 — Site redesigned as "Night Shift" (dark, gold light).** The owner felt the yellow/black page looked like a taxi and too basic. From four concepts (Apple-style clean, Night Shift, warm editorial, refined yellow) they picked Night Shift and asked for the example chat + live-preview story (first shown in the warm concept) to be added. Replaces the 2026-10-06 yellow/black look. Kept: WhatsApp first, all tracking/UTM behavior, form fields and logic, hero variants, guarantee sentence, no-fake-proof rule. Changed because of the new hero: on phones Call and Text sit side by side under a full-width WhatsApp button (Call shows the number from 768px up) so the hero still fits above the sticky bar. Lawn signs stay yellow. (Share images and icons were restyled to match the same day.)

- **2026-10-22 — Don't show a spoken-languages line.** The owner asked to remove "We speak English, Gujarati, and Hindi." (added the same day) from the hero and final CTA. Replaces the language-line part of the entry below; WhatsApp-first stays.

- **2026-10-22 — WhatsApp first; ~~say "We speak English, Gujarati, and Hindi."~~ (language line SUPERSEDED the same day, see above)** Many visitors now come from a printed community-calendar ad (its QR goes to plain `launch24.ca`, no UTMs), and that audience messages on WhatsApp first. WhatsApp is now the first/primary button in the hero, final CTA, and mobile sticky bar (sticky bar is WhatsApp + Call; Text stays in the hero and final CTA). Owner's rules: **no colour change, no founder photo, nothing temple- or community-specific on the site** (it also serves lawn signs and general offline marketing), so the language line was the only audience-specific touch.

- **2026-10-08 — NEW (yellow/black) design is the default for everyone; old design parked.** `NEW_DESIGN_MODE = "everyone"`. Owner said UTM/cookie tracking is fine to keep wherever it serves the new design, so **UTM capture, UTM-aware hero, UTMs on events/leads, visitor id, first-party events, `/report`, and sign ref tags stay ON** (ref tags SUPERSEDED 2026-10-23: removed). **Removed as no longer relevant:** the design cookie (`l24_design`) and the "new design only for lawn-sign visitors" mode, since there is one default design. (A same-day attempt to park all tracking was reversed on the owner's say-so.)

- **2026-10-08 — Ask "How did you hear about us?" on BOTH forms (new and current).** Never required, but the label does not say "(optional)" so it feels like a normal question. Self-reported source complements `utm_source=lawn_sign`: the UTM says which link they scanned, the answer says what they remember. Not preselected even for lawn-sign visitors, to avoid biasing it. Stored in its own `heard_from` column (not only emailed) so answers can be counted per design and compared with `utm_source`. Query: `SELECT heard_from, count(*) FROM leads GROUP BY 1;`

- **2026-10-07 — Keep this PRD as the source of truth.** `docs/PRD.md`, imported by `CLAUDE.md`, updated in the same commit as every change; a Stop hook (`.claude/hooks/prd-check.sh`) warns if `src/` changed without it.
- **2026-10-07 — Store leads/events in Cloudflare D1.** Replaces Postgres/Neon (see below). The site calls D1's HTTP API from Vercel; Claude's MCP connection can't be used at runtime.
- **2026-10-07 — Add Vercel Web Analytics** for page views/visitors only. Custom events stay in GA4 and D1 (Vercel custom events need a paid plan).
- **2026-10-07 — One guarantee sentence everywhere** (exact text in §1). Step 4 of "How it works" became "You're live" and the FAQ/final CTA use the sentence, so "or it's free" stands alone only in headlines.
- ~~**2026-10-07 — NEW design only for lawn-sign visitors (for now).**~~ **SUPERSEDED by the 2026-10-08 default-design decision (mode and cookie removed).** Flag `NEW_DESIGN_MODE`; same URL and canonical; 30-day cookie so a visitor keeps their version; `?design=` for previews.
- **2026-10-07 — Compare designs with a first-party events table + `/report`**, because GA4 can't be queried from here and Vercel Analytics lacks custom events.
- **2026-10-07 — Success message does not promise a time.** "We'll call you back as soon as we can" replaces "within the hour".
- ~~**2026-10-06 — Single-page, conversion-first redesign** with Anton/Archivo, flat yellow/black blocks, mobile-first, big tap targets, sticky Call/Text bar.~~ **Look SUPERSEDED by the 2026-10-23 Night Shift decision** (single page, mobile-first, big tap targets and sticky bar kept).
- **2026-10-06 — Render `/` per request** (not static) so the hero kicker/H1 are correct in the first HTML for lawn-sign/v2b visitors, with no flash. Load time not yet measured against the 2 s target.
- **2026-10-06 — UTM rule:** a URL with UTMs overwrites stored ones, otherwise keep stored (so scanning a sign always wins).
- **2026-10-06 — Voice-note link scrolls to the form and focuses Record** instead of auto-starting the microphone (no surprise permission prompt).
- **2026-10-06 — Form is Name / Phone / Business** (email dropped); voice note optional.
- **2026-10-06 — Lead accepted if email OR database succeeds**, so one outage doesn't lose a lead.
- ~~**2026-10-06 — Store leads in Postgres (Neon).**~~ **SUPERSEDED by the 2026-10-07 D1 decision.** Never deployed.

## 6. Removed / parked
| What | Status | Why | How to bring back |
|---|---|---|---|
| Design cookie (`l24_design`) and the "new design only for lawn-sign visitors" mode | **Removed** 2026-10-08 | One default design now; nothing to remember | Git history (commits before 2026-10-08 "Make the new design the default"); would need `DesignPersist` + UTM-based `resolveDesign` |
| OLD (lavender) design | **Parked** (code kept, not shown) | New design is the main one | `NEW_DESIGN_MODE = "off"` for everyone, or `?design=old` to preview |
| "Our work" section with Placeholder 1/2/3 (NEW design) | **Hidden** (code kept) | No real testimonials/sample sites yet; placeholders looked unfinished | Add real entries to `src/lib/proof.ts`, set `SHOW_PORTFOLIO = true` |
| Email field on the NEW form | Removed | Spec: only Name, Phone, Business | Re-add to `LeadForm.tsx` and the API's new-design validation |
| "Founding rate / 90% of projects land here" pricing copy | Removed from NEW design (still in CURRENT design) | Replaced by the plain $699 CAD one-time offer | Restore from `src/lib/old/pricing.ts` |
| Postgres / Neon storage | Removed | Replaced by D1 | Git history (commit `d0a9d25`…`dab716e`) |
| "We'll call you within the hour" | Removed | Can't promise a time | — |
| Old-style Terms/Privacy for CURRENT-design visitors | Removed | One shared pair of legal pages | Would need per-design legal pages |
| "We speak English, Gujarati, and Hindi." line (hero + final CTA) | Removed 2026-10-22 | Owner asked to remove it | Re-add a `<p>` under the hero subline in `Hero.tsx` and to the final CTA copy in `Sections.tsx`; re-check the 375×667 v2b fit |
| Yellow/black sign-style look of the NEW design (Anton/Archivo, flat blocks) | **Replaced** 2026-10-23 by Night Shift | Owner felt it looked like a taxi and too basic | Git history: `src/components/new/` and the NEW block of `src/app/globals.css` at commit `0853979` |
| "(ref: <utm_source>/<utm_content>)" tag in prefilled WhatsApp/text messages | **Removed** 2026-10-23 | Owner didn't want it in customers' messages | Git history: `refTag`/`prefilled`/`smsHref`/`whatsappHref` in `src/lib/tracking.ts` at commit `4f1b7e1`, plus the click-time href rewrite in `ActionButtons.tsx`/`StickyBar.tsx` |
| One-template previews (`PreviewSite`/`PreviewBanner`, four niches, JSON data, `sample-home` demo) | **Replaced** 2026-10-26 by bespoke HTML previews | Owner said they all looked the same and not studio quality | Git history: commit `e958030` |
| Lawn-sign hero variants (`utm_source=lawn_sign` kicker "SAW OUR SIGN?", `utm_content=v2b` H1 "No website? We'll build it in 24 hours. Or it's free.") | **Removed** 2026-11-17 | Lawn signs not used anymore | Git history: `src/lib/hero.ts` before 2026-11-17 (`heroCopy(query)`) and `Hero`/`NewHome` taking `query` |

## 7. Open items
- **Izzi's preview live until 2027-01-07** (`/p/v8ncke-izzis-bubble-tea`): ask the shop to approve the logo; supply real food photos; give the prices for Pineapple Slush and Strawberry Slush (cut off in our copy of the order page); confirm item descriptions and allergens; send the categories we don't have (SpecialTeas, Fuzion Teas, Creme Cloud, desserts, sauces). 3D smoothness was only checked in a software renderer: try it on a real phone.
- **Cloudflare domain purchases:** the API token in the Claude environment can create Pages projects but gets an authentication error on Registrar. Buy domains in the Cloudflare dashboard, or add the Registrar permission to the token.
- **Old Stripe maintenance prices still active:** $99/year Payment Link (`buy.stripe.com/4gM5kCdPsbBw0HB2Z8e7m06`) and a $9.99/month price. Owner chose to keep them for now (2026-12-24).
- **Brampton Eye Clinic preview live until 2027-01-07** (`/p/k7wq3d-brampton-eye-clinic`): ask whether Dr. Purba (named in their Instagram captions, not on their website) should be added; before a real launch confirm the doctor list and languages, get permission to use the Instagram videos and covers, get consent wording for the exam-due text reminder (CASL) and health details in the form (PHIPA), the $140 fee, the insurer list, which dry-eye tests and OCT they have, holiday hours, and whether bookings should go to their LensCrafters booking page or to the clinic. Their 43 articles still link to the current site and need moving. Optometrist to approve all clinical wording.
- **Social pages (owner to do):** create LinkedIn, X, Instagram, Facebook and Reddit profiles with the handle `launch24ca` (check availability) and fill them in from `brand/social/README.md`; then add them to the Google Business Profile.
- **Trusted Key Auto preview live until 2027-01-06** (`/p/qstm4h-trusted-key-auto`): phone number, hours and dealer registration are unknown (the brand guide only shows a placeholder 555 number, and `trustedkeyauto.ca` returned 404 with no email set up on 2026-12-24); ask for the original logo file (ours is cut from the brand sheet image); confirm OMVIC registration and whether they do film and tint themselves before a real launch.
- **Lumiere Loft preview live until 2027-01-06** (`/p/5wc1xk-lumiere-loft`): play the two TikTok videos on a normal phone or laptop (TikTok rate-limits our test server, so only the three Instagram ones were confirmed playing). Confirm with them whether tables and chairs are included (Eventective says yes, Tagvenue says extra).
- **10 previews live until 2027-01-31** (extended 2026-12-24 at the owner's request; `src/previews/index.ts`; first window ran out 2026-11-09 with none sent, reopened 2026-12-15 after re-checking all 10 still have no website). The previews still show October review counts. Check the Stripe Payment Link is in CAD and collects name, phone and business name.
- **Lead search needs a Google Places API key:** create one in Google Cloud (Places API (New) enabled, restricted to that API), add it to the Claude cloud environment as `GOOGLE_PLACES_API_KEY`.
- **Send outreach email as hi@launch24.ca:** the connected Gmail is the owner's personal account. Add hi@launch24.ca under Gmail → Settings → Accounts → "Send mail as" (needs that mailbox's SMTP details) or connect a Google Workspace account for launch24.ca.
- **Google Business Profile (owner to do in the GBP app):** replace the old yellow logo, cover and post images with the Night Shift ones, rename to plain "Launch24" (tagline in the name risks suspension), replace "Canada"/"Ontario" service areas with real cities, upload logo/cover, add services/product/posts with the `gbp_*` links. Steps: `brand/google-business-profile/README.md`.
- **GA4 not active:** set `NEXT_PUBLIC_GA_MEASUREMENT_ID` in Vercel and redeploy; then mark `cta_call_click`, `cta_text_click`, `cta_whatsapp_click`, `form_submit` as key events in GA4 (Admin → Events). Optionally register `design_version` and `utm_content` as custom dimensions.
- **Live write path not yet verified:** D1 has no real data yet. Visit `/?utm_source=lawn_sign&utm_content=v2b` on a phone, tap Call/Text, then check D1 `events`; and submit the form once (emails hi@launch24.ca, creates a lead row to delete).
- `/api/event` is unauthenticated (anyone could inflate counts); no rate limiting yet.
- **Vercel Web Analytics** may need enabling in the Vercel project's Analytics tab (setup screen was still showing).
- **Load time** target (< 2 s on mobile) not measured on production.
- Confirm Resend sending domain `launch24.ca` is verified so lead emails deliver.

## 8. Change log
- 2026-12-24 — Izzi's preview: "Goes with" links, menu tabs and Visit now land exactly on the item or heading (they stopped about 180px early or drifted with the phone toolbar); floating "Make it yours" hidden over the menu on phones (the top bar still has it).
- 2026-12-24 — Izzi's preview: footer centred.
- 2026-12-24 — Izzi's preview: cup no longer overlaps tabs or text, easier-to-read Bodoni cut, letters no longer clipped on iPhone, dark headline on light colours, reviews redesigned with speech bubbles and a one-time heart burst.
- 2026-12-24 — New preview `/p/v8ncke-izzis-bubble-tea`: full rebrand and 3D scroll site for Izzi's Bubble Tea + Corndogs, Peterborough; expires 2027-01-07.
- 2026-12-24 — Previews and kit: removed the "After that, $299 a year or $30 a month" sentence from the price box (owner's request).
- 2026-12-24 — Notes updated: Troy (salesperson) has left.
- 2026-12-24 — Extended the first 10 previews from 2026-12-29 to 2027-01-31.
- 2026-12-24 — All 13 previews and the kit: the price box now says the first year of domain, hosting and care is included, and what it costs after.
- 2026-12-24 — Site fonts (Bricolage Grotesque, Onest, JetBrains Mono) bundled in `src/app/fonts/`; no more build-time download.
- 2026-12-24 — New offer on the pricing card, FAQ (new "What happens after the first year?") and /terms: first year of domain, hosting and care included, then $299/year or $30/month + HST. Stripe care plan links created. Client sites now go on Cloudflare.
- 2026-12-24 — Desktop hero: headline cut from up to 112px on six lines to 55px on three, wider text column, glow centred behind the dial, dial hand shortened so it no longer crosses the countdown (all screen sizes).
- 2026-12-24 — Brampton Eye Clinic preview: the exam-cost box keeps the same size at every age (the slider used to resize and jump at age 20); under 20 the condition checkboxes are greyed out instead of hidden.
- 2026-12-24 — Brampton Eye Clinic preview: calmer navy and teal design, self-focusing hero photo (game removed), one Book button per screen, phone menu, labelled booking form, insurance section with pills.
- 2026-12-24 — Brampton Eye Clinic preview rebuilt with a completely new design, need-based booking questions with a front-desk lead card, Instagram videos that lead to bookings, and a "What you gain" owner panel with before/after.
- 2026-12-24 — Brampton Eye Clinic preview: removed the optometrists row from the hero (profiles stay in the doctors section) and fixed the hero photo, which was broken on high-resolution phones.
- 2026-12-24 — New preview `/p/k7wq3d-brampton-eye-clinic` (redesign of bramptoneyeclinic.com): OHIP coverage checker, all three optometrists with language picker, nine services, fees and insurers, booking / lens reorder / question form, 43-article library, larger-text button; expires 2027-01-07.
- 2026-12-24 — Trusted Key Auto preview rebranded to their brand guide: dark hero and header with the real logo, six services with icons (trade-in and detailing added, each with its own questions), brand promises row, brand-only colour swatches.
- 2026-12-24 — Bundled the parked old design's font (Hanken Grotesk) instead of downloading it at build time; the download failed two Vercel builds.
- 2026-12-24 — Trusted Key Auto preview: hero text and buttons now line up with the headline and the services row below; softer shadow under the car.
- 2026-12-23 — New preview `/p/qstm4h-trusted-key-auto` (auto broker, GTA): light silver-and-gold design, tint and paint-film try-on, and a guided buy/sell/film/tint request that builds a full lead; expires 2027-01-06.
- 2026-12-23 — New preview `/p/5wc1xk-lumiere-loft` (event loft, Scarborough): lit arches with a dimmer, five Instagram/TikTok videos, room planner; expires 2027-01-06. Kit layer: optional `L24CFG.added` text.
- 2026-12-15 — Preview pay button: label shortened to "Pay $349.50 deposit →", padded and kept on one line (it overflowed on iPhone); KeyFades header fits 320px phones. All 10 previews checked at 320/375/1280 (no sideways scroll, images load, no JS errors, drawer, WhatsApp link, view/claim events).
- 2026-12-15 — $699 + HST, 50% deposit / 50% before go-live: previews' pay button now opens the deposit link (and use the current guarantee sentence); pricing card, FAQ "How do I pay?", /terms Pricing and JSON-LD mention HST and the split.
- 2026-12-15 — Previews: removed the owner's name ("A note from Launch24", "WhatsApp us", "Hi Launch24!", "We made this") in all 10 previews and `docs/previews-kit/l24-layer.html`.
- 2026-12-15 — Reopened the 10 previews (they had expired 2026-11-09 unsent): `expiresAt` now 2026-12-29.
- 2026-11-17 — Headline simplified to "Website live in 24 hours, money-back guarantee." (owner wording); title, share image alt/image follow.
- 2026-11-17 — "Money-back guarantee" wording everywhere (new guarantee sentence, headline "Website in 24 hours. Guaranteed or your money back.", guarantee card, FAQ question, title/meta/OG image); removed the lawn-sign/v2b hero variants (`hero.ts` now constants; `Hero`/`NewHome` no longer take `query`).
- 2026-11-09 — Added `brand/social/`: logos, LinkedIn/X/Facebook/Reddit covers, three 4:5 launch posts, Instagram highlight covers, render script, and a fill-in guide for each platform with `utm_medium=social` links.
- 2026-10-26 — Replaced the template previews with 10 bespoke preview sites served as HTML by `/p/[slug]` route handler (noindex headers, no-store, 14-day expiry, open/pay/WhatsApp events to D1); removed `PreviewSite`, `PreviewBanner`, niches, JSON data, `sample-home` and the preview CSS block.
- 2026-10-23 — Added prospect previews: `/p/<slug>` route, one template for four niches, Launch24 banner with Make changes / Make it mine, 14-day expiry, noindex + robots disallow, three preview events, `docs/previews.md`, and a made-up `sample-home` demo. Removed an unused import in `tracking.ts`.
- 2026-10-23 — `/terms` "The offer" now uses the exact guarantee sentence (from `src/lib/guarantee.ts`) instead of "If we miss that window, it's free: we refund your deposit and you pay nothing." (owner asked).
- 2026-10-23 — WhatsApp and text buttons now open with a fill-in message (Business name / What we do / City); removed the "(ref: …)" tracking tag from it and the click-time link rewrite. Privacy page no longer mentions the tag.
- 2026-10-23 — Redid the Google Business Profile images (logo, spare dark logo replacing the yellow one, cover, 4 posts) in Night Shift style; call-us post now leads with WhatsApp. Anton removed.
- 2026-10-23 — Restyled the share images (OG/Twitter), favicon and Apple icon to Night Shift; bundled Bricolage/Onest/JetBrains Mono WOFFs for them and removed the unused Anton file.
- 2026-10-23 — Redesigned the home page and legal pages as "Night Shift": dark background, gold accents, Bricolage Grotesque/Onest/JetBrains Mono, 24-hour dial in the hero, business-type strip, new "One chat. One live site." example story, bento steps, pricing + guarantee cards, dark form, numbered FAQ, outlined "24" final CTA. Headlines now sentence case. Phones: Call + Text side by side under WhatsApp. Theme/manifest colour `#08090C`.
- 2026-10-22 — Removed the "We speak English, Gujarati, and Hindi." line from the hero and final CTA (owner request). WhatsApp-first stays.
- 2026-10-22 — WhatsApp is now the first, primary button (hero, final CTA) and the sticky bar is WhatsApp + Call (was Call + Text). Added "We speak English, Gujarati, and Hindi." to the hero and final CTA. Hero still fits above the sticky bar on 375×667 with the v2b headline (verified).
- 2026-10-16 — Added `brand/google-business-profile/` (GBP setup guide, logo, cover, 4 post images, HTML sources + render script) and the `utm_campaign=gbp` link convention.
- 2026-10-08 — Fixed the phone number wrapping onto two lines in the Call button (hero and final CTA) on desktop: buttons never wrap, and from 768px the Call column is wider (`1.6fr 1fr 1fr`).
- 2026-10-08 — Made the NEW yellow/black design the default for everyone (`NEW_DESIGN_MODE = "everyone"`); old design parked (previewable with `?design=old`, its font loads only then). Kept UTM capture, sign-aware hero, events, visitor id, `/report`, and ref tags. Removed the design cookie and the lawn-sign-only mode. (Replaces an earlier same-day change that parked all tracking.) Privacy page: "Which version" section replaced by "Counting visitors".
- 2026-10-08 — Removed the "(optional)" text from the "How did you hear about us?" label on both forms; the field is still not required.
- 2026-10-08 — Added optional "How did you hear about us?" dropdown to BOTH forms (new and current design); new `leads.heard_from` column (applied to the live D1 database), shown in the lead email. Form subtitle now "A few quick fields."
- 2026-10-07 — Created this PRD; added CLAUDE.md rule + `@docs/PRD.md` import and the PRD Stop hook.
- 2026-10-07 — Added Vercel Web Analytics; privacy page mentions it.
- 2026-10-07 — Moved lead/event storage from Postgres to Cloudflare D1; `/report` reads from D1.
- 2026-10-07 — Two designs on one URL with `NEW_DESIGN_MODE`/`SHOW_PORTFOLIO` flags, 30-day cookie, `?design=` overrides, `design_version` on all events/emails/rows, `/api/event`, `/report`, `design_report` view. New-design fixes: hid "Our work", NAME label, one guarantee sentence, new success message, double-submit guard. Canonical forced to `https://launch24.ca/`.
- 2026-10-06 — Redesigned home page as conversion-first yellow/black single page with UTM-aware hero, tracking events, short form, D1-ready lead API, SEO/OG/icons, restyled Terms/Privacy.
