export const DEFAULT_SITE_URL = "https://marketplace-bitsofwellness.vercel.app";

export const site = {
  name: "BitesOfWellness",
  legalName: "BitesOfWellness",
  url: (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, ""),
  title: "BitesOfWellness – Ready-Made Health, Food & Wellness App Source Code & Product Kits",
  description:
    "Buy ready-made food delivery, diet planner, fitness and wellness app source code with admin panels, plus ready-to-launch product kits and expert installation. Launch your health business faster.",
  // Contact details, social links, GST and the dollar rate are set in the admin (Settings → Marketplace).
  // These are used only until the admin is connected.
  email: "support@bitesofwellness.in",
  phone: "+91 8866993323",
  whatsapp: "918866993323",
  locale: "en_IN",
  currency: "INR",
  keywords: [
    "food delivery app source code",
    "grocery app source code",
    "diet planner app",
    "fitness app source code",
    "wellness app product kit",
    "Flutter app source code",
    "Laravel admin panel",
    "Next.js storefront",
    "health app template",
    "BitesOfWellness",
  ],
} as const;

export const social = [
  { key: "facebook", label: "Facebook", href: "https://www.facebook.com/bitesofwellness" },
  { key: "instagram", label: "Instagram", href: "https://www.instagram.com/bitesofwellness" },
  { key: "x", label: "X (Twitter)", href: "https://x.com/bitesofwellness" },
  { key: "youtube", label: "YouTube", href: "https://www.youtube.com/@bitesofwellness" },
  { key: "pinterest", label: "Pinterest", href: "https://www.pinterest.com/bitesofwellness" },
  { key: "whatsapp", label: "WhatsApp", href: "https://wa.me/918866993323" },
] as const;

export type Currency = "INR" | "USD";
/** INR per 1 USD for display, and GST, until the admin is connected. */
export const USD_RATE = 84;
export const GST_PERCENT = 18;

export const currencies: { code: Currency; label: string }[] = [
  { code: "USD", label: "USD - $" },
  { code: "INR", label: "INR - ₹" },
];

/** Format an INR amount in the chosen display currency. */
export const formatPrice = (amountInr: number, currency: Currency, usdRate: number) => {
  if (currency === "USD") {
    const usd = amountInr / usdRate;
    return "$" + usd.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
  return inr(amountInr);
};

export const nav = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/installation", label: "Installation" },
  { href: "/contact-us", label: "Contact Us" },
] as const;

export const footerNav = [
  {
    title: "Marketplace",
    links: [
      { href: "/", label: "Home" },
      { href: "/products", label: "Products" },
      { href: "/blogs", label: "Blogs" },
      { href: "/installation", label: "Installation" },
      { href: "/exclusive-license", label: "Exclusive License" },
    ],
  },
  {
    title: "Support",
    links: [
      { href: "/contact-us", label: "Contact Us" },
      { href: "/help-center", label: "Help Center" },
      { href: "/documentation", label: "Documentation" },
      { href: "/faqs", label: "FAQs" },
    ],
  },
  {
    title: "Terms & Policies",
    links: [
      { href: "/privacy-policy", label: "Privacy Policy" },
      { href: "/refund-policy", label: "Refund Policy" },
      { href: "/license-terms", label: "License Terms" },
      { href: "/terms-and-conditions", label: "Terms and Conditions" },
      { href: "/cookies-policy", label: "Cookies Policy" },
    ],
  },
] as const;

/** Deterministic Indian grouping (1,09,990) so server and client output always match. */
export const inr = (n: number) => {
  const s = Math.round(n).toString();
  if (s.length <= 3) return "₹" + s;
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `₹${rest},${last3}`;
};

export const absUrl = (path = "/") => /^https?:/.test(path) ? path : `${site.url}${path === "/" ? "" : path}`;
