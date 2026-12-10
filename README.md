# BitesOfWellness – Product Store

Shop for Herbalife Nutrition products and kits, delivered in India.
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
| Store → Products | Products and kits (category Combos = kit). The same list as the mobile app |
| Settings → Store | Delivery charge and the free-delivery amount |
| Marketplace → Orders, Customers | `/account`, `/order-success` |
| Marketplace → Reviews, FAQs | Testimonials (hidden when there are none), FAQ page |
| Settings → Marketplace | Email, phone, WhatsApp, social links |
| Website → Contact Messages (From: Marketplace) | Contact form |

Public pages are cached and refresh within a minute or two of a change (`src/lib/catalog.ts`). If the admin is down, the
last good version stays up.

## Pages

| Route | Description |
| --- | --- |
| `/` | Home – search, featured products, kits, testimonials, why us, FAQ |
| `/products` | All products with search, category and price filters + sorting (`?q=` / `?category=` supported) |
| `/products/[slug]` | Product – photo, price, quantity, description. The slug ends in the product id |
| `/kits` | Kits only |
| `/cart`, `/checkout`, `/order-success`, `/account` | Buying and orders (login needed to check out) |
| `/contact-us`, `/faqs`, `/help-center` | Help |
| `/privacy-policy`, `/cookies-policy`, `/refund-policy`, `/terms-and-conditions` | Policies (`src/data/pages.ts`) |

## Project structure

```
src/
  app/                 routes, sitemap.ts, robots.ts, manifest.ts, icons
  components/          Header, Footer, ProductCard, ProductsExplorer, PurchaseBox, Faq, …
  data/                policy and help pages (pages.ts)
  lib/                 admin-api.ts + catalog.ts (data from the admin), auth.ts, orders.ts, pricing.ts,
                       site.ts (brand, nav)
public/
  main-logo.png        brand logo (colours in globals.css are derived from it)
  images/*.webp        home page backgrounds
design/                original design references (git-ignored)
```

To add a product or kit, use Store → Products in the admin. The card, detail page, sitemap entry and structured data
follow automatically.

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
- JSON-LD: Organization, WebSite (SearchAction), BreadcrumbList, ItemList, Product (Offer), FAQPage.
- Every page is statically prerendered; CSS is inlined (`experimental.inlineCss`) to remove the render-blocking request.
- Native system font stack (no web-font download) so the hero heading paints in the first frame.
- Offscreen home sections use `content-visibility: auto`.

Measure Lighthouse against the **production build** (`npm run build && npm start`), not `npm run dev`.

## Accounts, cart & checkout

| Route | What it does |
| --- | --- |
| `/register` | Sign-up: first/last name, email, phone (+country code), company (optional), country, password + confirm (strength rules), terms, newsletter opt-in |
| `/login` | Email + password, show/hide password, "remember me" (30 days), returns to `?next=` |
| `/forgot-password` | Emails a link to `/reset-password` (sent by the admin, works for 1 hour) |
| `/cart` | Products, quantity, delivery charge, total |
| `/checkout` | Delivery address in India (name and contact pre-filled), terms → places the order and opens Razorpay |
| `/order-success` | Where Razorpay returns: paid, or a Pay now button |
| `/account` | Profile, orders with delivery progress, invoices and Pay now, logout |

- **Guests** who click *Add to Cart* / *Buy Now* are sent to login; their selection is remembered and added to the cart
  right after they log in or register. `/cart`, `/checkout`, `/account`, `/order-success` are protected by `src/proxy.ts`.
- **Security:** accounts live in the admin (bcrypt). `bow_session` is an `httpOnly`, `SameSite=Lax` cookie holding the
  token the admin issued; changing the password ends old sessions. Prices are worked out by the admin, so a tampered cart
  can't change the charge. `?next=` redirects are restricted to same-site paths.
- **Payments:** Razorpay, through the admin's keys. An order becomes paid only when Razorpay confirms it.

## Cookie banner & social links

- **Cookie consent** (`src/components/CookieConsent.tsx`): shown on first visit; *Accept* / *Decline* is saved in
  `localStorage` (`bow_cookie_consent`). Load analytics/marketing scripts only after consent – listen for the
  `bow:consent` window event or check `consent === "accepted"` from `useStore()`. Policy page: `/cookies-policy`.
- **Social links**: Settings → Marketplace in the admin (also used for Organization `sameAs` structured data).
