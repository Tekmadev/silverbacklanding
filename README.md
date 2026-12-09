# Silverback Auto Detailing: Paid-Ad Funnel

`book.silverbackdetail.com` · Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind v4 · Supabase · Vercel

| Route | Purpose |
| --- | --- |
| `/` | Funnel selector: Winter Interior vs. PPF/Ceramic/Tint, plus the 3-tap quote widget |
| `/winter-interior` | Mid-ticket ad landing page ($279–$499) |
| `/ppf-ceramic` | High-ticket ad landing page ($349–$2,499+) |
| `/owner/prices` | Private editor for prices, promo banner and Google rating/review count (noindex, password sign-in, httpOnly session cookie) |
| `/api/lead` · `/api/track` · `/api/owner/pricing` | Lead capture, click beacons, owner saves |
| `/llms.txt` · `/sitemap.xml` · `/robots.txt` | AEO/SEO (llms.txt is generated from live prices) |

## 1. Database (once)

Supabase → SQL Editor → paste **`supabase/schema.sql`** → Run.
It is idempotent: re-running never overwrites prices the owner has edited.

## 2. Environment

```bash
cp .env.example .env.local
```

Fill the same 12 keys in Vercel → Project → Settings → Environment Variables.
Every key is optional for `npm run build`: without Supabase the site serves
`src/config/pricing-fallback.ts`, and any tracking tag without an ID is skipped.

Set `OWNER_PASSWORD` (12+ characters) and bookmark `https://book.silverbackdetail.com/owner/prices`
on the owner's phone. The password is typed on the page, never put in the URL; a sign-in lasts
12 hours, and changing the password (then redeploying) signs everyone out.

## 3. Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Domain

Vercel → Domains → add `book.silverbackdetail.com`, then add the CNAME it shows
(`cname.vercel-dns.com`) at the DNS host of silverbackdetail.com. The WordPress site is untouched.

## GTM triggers (Custom Event names)

| dataLayer `event` | Fired on | Extra keys |
| --- | --- | --- |
| `whatsapp_lead` | Quote widget submit | `event_id`, `service`, `value_cad`, `currency`, `user_data.phone_number` (E.164, for Enhanced Conversions) |
| `phone_call_click` | Any Call button | `button_location` |
| `whatsapp_direct_click` | Sticky bar / floating / CTA WhatsApp | `button_location` |
| `directions_click` | Footer address | `button_location` |

Meta Pixel fires `Lead` (with `eventID` = `event_id`) and `Contact`. When `META_CAPI_ACCESS_TOKEN`
is set, `/api/lead` also sends a server-side `Lead` with the same `event_id`, so Meta deduplicates it.

## Owner content (no code changes needed beyond these files)

- **Logo:** put the file in `public/images/` and set `LOGO` in `src/config/media.ts`.
- **Before/after slider:** add real same-angle photo pairs to `BEFORE_AFTER_SETS`. The section stays hidden until then.
- **Google reviews are live:** set `GOOGLE_PLACES_API_KEY` and the rating, review count and Google's 5 most relevant
  reviews refresh about once an hour (header, hero, reviews section, JSON-LD, page descriptions, llms.txt).
  Without the key, the fallback numbers in `src/config/site.ts` show. The "Leave a Google review" button uses `writeReviewUrl`.

## Google rating and review count

Change both in `/owner/prices` → **Google reviews** → **Save & publish**. The header, hero, reviews
section, JSON-LD, page descriptions and `llms.txt` all update on the next page load, with no redeploy.
Once the Places API key below is set, live Google numbers replace them automatically.

## Live Google reviews setup (about 5 minutes)

1. console.cloud.google.com → create or pick a project → make sure billing is on (usage stays inside the free tier).
2. APIs & Services → Library → enable **Places API (New)**.
3. Credentials → Create credentials → API key → Edit → API restrictions → **Places API (New)** only.
4. Add it in Vercel as `GOOGLE_PLACES_API_KEY` (Production + Preview) and redeploy.

Google's rules this follows: nothing is stored in the database, each review shows the author's avatar, name and
profile link, every review links to Google Maps, and the section notes the ordering and credits "Google Maps".

## Implementation notes

- **ISR:** with Cache Components enabled, `export const revalidate` is not allowed, so pricing uses
  `'use cache'` + `cacheLife('hours')` (1 h) + `cacheTag('pricing')`. Saving in the owner editor calls
  `revalidateTag('pricing', { expire: 0 })` and `revalidatePath('/', 'layout')`.
- **Quote fail-safe:** WhatsApp opens immediately on submit and never waits for `/api/lead`. If the visitor
  taps before JavaScript loads, the form POSTs to `/api/lead`, which saves the lead and 303-redirects to WhatsApp.
- **Hero images** are AI-generated abstract macro shots (water beading, leather), not customer vehicles.
  They load on desktop only; phones get a solid obsidian hero so the headline is the LCP element.
- **Fonts:** Barlow Condensed 800 for display; native system UI stack for body copy (zero font download).
