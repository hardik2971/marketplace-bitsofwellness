export const DEFAULT_SITE_URL = "https://marketplace-bitsofwellness.vercel.app";

export const site = {
  name: "BitesOfWellness",
  legalName: "BitesOfWellness",
  url: (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, ""),
  title: "BitesOfWellness – Herbalife Nutrition Products & Kits Online",
  description:
    "Shop Herbalife Nutrition shakes, protein, energy drinks and ready-made kits online. Pay securely with Razorpay and get them delivered to your home in India.",
  // Contact details and social links are set in the admin (Settings → Marketplace). These are the fallback.
  email: "support@bitesofwellness.in",
  phone: "+91 8866993323",
  whatsapp: "918866993323",
  locale: "en_IN",
  currency: "INR",
  keywords: [
    "Herbalife products online",
    "Herbalife Formula 1 shake",
    "Herbalife ShakeMate",
    "Herbalife Afresh energy drink",
    "Herbalife kit",
    "meal replacement shake India",
    "protein powder",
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

export const nav = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/kits", label: "Kits" },
  { href: "/contact-us", label: "Contact Us" },
] as const;

export const footerNav = [
  {
    title: "Shop",
    links: [
      { href: "/", label: "Home" },
      { href: "/products", label: "Products" },
      { href: "/kits", label: "Kits" },
      { href: "/cart", label: "Cart" },
      { href: "/account", label: "My Orders" },
    ],
  },
  {
    title: "Support",
    links: [
      { href: "/contact-us", label: "Contact Us" },
      { href: "/help-center", label: "Help Center" },
      { href: "/faqs", label: "FAQs" },
    ],
  },
  {
    title: "Terms & Policies",
    links: [
      { href: "/privacy-policy", label: "Privacy Policy" },
      { href: "/refund-policy", label: "Refund Policy" },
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
