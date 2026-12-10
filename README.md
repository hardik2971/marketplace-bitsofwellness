# BitesOfWellness – Product Store

Marketplace for ready-made health, food & wellness app source code and Figma UI kits.
Built with **Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4**.

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (all pages statically prerendered)
npm start          # serve the production build
```

Copy `.env.example` to `.env.local` and fill in `ADMIN_API_URL` and `ADMIN_APP_KEY`.

## Where the data is

This site stores nothing. Everything is managed in the admin panel (bitsofwellness-admin):

| In the admin | Shown here |
| --- | --- |
| Marketplace → Products, Installation Plans, Reviews, FAQs | Catalogue, installation page, testimonials, FAQ page |
| Marketplace → Orders, Customers | `/account`, `/order-success` |
| Settings → Marketplace | Email, phone, WhatsApp, social links, GST %, dollar rate |
| Website → Contact Messages (From: Marketplace) | Contact form |

Public pages are cached and refresh within a minute or two of a change (`src/lib/catalog.ts`). If the admin is down, the
last good version stays up. The catalogue in `src/data/` is only a fallback for when the admin isn't connected.

## Pages

| Route | Description |
| --- | --- |
| `/` | Home – hero search, featured products, stats, UI kits, testimonials, why-us, FAQ |
| `/products` | Catalog with search, category, price and rating filters + sorting (`?q=` / `?category=` supported) |
| `/products/[slug]` | Product detail – preview, license & installation picker, overview, features, license table, FAQs, reviews |
| `/installation` | Installation plan comparison table, benefits, requirements, CTA |
| `/contact-us` | Validated contact form (posts to `/api/contact`) |
| `/faqs`, `/login` | FAQ page, login screen (`noindex`) |
| `/privacy-policy`, `/refund-policy`, `/license-terms`, `/terms-and-conditions`, `/help-center`, `/documentation`, `/blogs`, `/exclusive-license` | Content pages (`src/data/pages.ts`) |

## Project structure

```
src/
  app/                 routes, sitemap.ts, robots.ts, manifest.ts, icons
  components/          Header, Footer, ProductCard, ProductsExplorer, PurchaseBox, Faq, …
  data/                built-in fallback catalogue, policy pages (pages.ts)
  lib/                 admin-api.ts + catalog.ts (data from the admin), auth.ts, orders.ts, pricing.ts,
                       site.ts (brand, nav), thumb-art.ts (drawn product covers)
public/
  main-logo.png        brand logo (colours in globals.css are derived from it)
  images/*.webp        photos generated with Higgsfield (GPT Image 2.5) – hero, product covers, section backgrounds
design/                original design references (git-ignored)
```

To add a product, use Marketplace → Products in the admin. The card, detail page, sitemap entry and structured data
follow automatically. Products without a photo get a cover drawn from their colours and icon (`/thumbs/<slug>.svg`).

## Brand colours (from `main-logo.png`)

| Token | Hex | Use |
| --- | --- | --- |
| `brand-600` | `#1e6b16` | primary buttons, links, prices |
| `brand-800` | `#0f3d0c` | deep green (logo "Bites") |
| `brand-400` | `#6cb42c` | lime accents |
| `accent-500` | `#f47b0a` | logo orange – stars, highlights |
| `accent-600` | `#c2570c` | orange text (AA contrast) |

## SEO & performance notes

- Per-page metadata, canonical URLs, Open Graph/Twitter cards, `sitemap.xml`, `robots.txt`, web manifest.
- JSON-LD: Organization, WebSite (SearchAction), BreadcrumbList, ItemList, Product (Offer + AggregateRating), FAQPage, Service.
- Every page is statically prerendered; CSS is inlined (`experimental.inlineCss`) to remove the render-blocking request.
- Native system font stack (no web-font download) so the hero heading paints in the first frame.
- Product artwork is served as small SVG images (tiny decorative text stays out of the "legible font size" audit);
  above-the-fold thumbnails are inlined as data URIs so the LCP image needs no extra request.
- Offscreen home sections use `content-visibility: auto`.

Measure Lighthouse against the **production build** (`npm run build && npm start`), not `npm run dev`.

## Accounts, cart & checkout

| Route | What it does |
| --- | --- |
| `/register` | Sign-up: first/last name, email, phone (+country code), company (optional), country, password + confirm (strength rules), terms, newsletter opt-in |
| `/login` | Email + password, show/hide password, "remember me" (30 days), returns to `?next=` |
| `/forgot-password` | Emails a link to `/reset-password` (sent by the admin, works for 1 hour) |
| `/cart` | Items with licence + installation plan, remove, GST, total |
| `/checkout` | Billing details (pre-filled from account), GSTIN, address, state/PIN, terms → places the order and opens Razorpay |
| `/order-success` | Where Razorpay returns: paid, or a Pay now button |
| `/account` | Profile, orders with download links, invoices and Pay now, logout |

- **Guests** who click *Add to Cart* / *Buy Now* are sent to login; their selection is remembered and added to the cart
  right after they log in or register. `/cart`, `/checkout`, `/account`, `/order-success` are protected by `src/proxy.ts`.
- **Security:** accounts live in the admin (bcrypt). `bow_session` is an `httpOnly`, `SameSite=Lax` cookie holding the
  token the admin issued; changing the password ends old sessions. Prices are worked out by the admin, so a tampered cart
  can't change the charge. `?next=` redirects are restricted to same-site paths.
- **Payments:** Razorpay, through the admin's keys. An order becomes paid only when Razorpay confirms it.

## Cookie banner, currency & social links

- **Cookie consent** (`src/components/CookieConsent.tsx`): shown on first visit; *Accept* / *Decline* is saved in
  `localStorage` (`bow_cookie_consent`). Load analytics/marketing scripts only after consent – listen for the
  `bow:consent` window event or check `consent === "accepted"` from `useStore()`. Policy page: `/cookies-policy`.
- **Currency** (`src/components/CurrencySwitcher.tsx`, footer): USD / INR display, remembered per visitor.
  The rate is in the admin (Settings → Marketplace). Checkout and orders are always charged in INR (USD visitors see an
  "≈ $" line). Server HTML and structured data stay in INR.
- **Social links**: Settings → Marketplace in the admin (also used for Organization `sameAs` structured data).
