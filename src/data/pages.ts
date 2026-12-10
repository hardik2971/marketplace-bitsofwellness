import type { Block } from "@/components/ContentPage";

export type PageDef = { label: string; title: string; metaTitle: string; description: string; updated?: string; blocks: Block[] };

const UPDATED = "10 December 2026";

export const infoPages = {
  "privacy-policy": {
    label: "Privacy Policy",
    title: "Privacy Policy",
    metaTitle: "Privacy Policy",
    description: "How BitesOfWellness collects, uses and protects your personal information when you browse or buy from our store.",
    updated: UPDATED,
    blocks: [
      {
        heading: "Information We Collect",
        body: ["We collect the information you give us when you contact us, create an account or place an order."],
        list: ["Your name, email address and phone number", "Your delivery address and order history", "Technical data such as browser type and pages visited"],
      },
      {
        heading: "How We Use Your Information",
        body: ["We use it to deliver your orders, take payments, send invoices, answer your questions and improve our website. We never sell your personal data."],
      },
      {
        heading: "Who We Share It With",
        body: ["We share your name, phone number and address with the courier that delivers your order, and your payment details with our payment partner, Razorpay."],
      },
      {
        heading: "Payments",
        body: ["Payments are taken on Razorpay's own page. We never see or store your card or bank details."],
      },
      {
        heading: "Your Rights",
        body: ["You can ask to see, correct or delete your personal data at any time by emailing support@bitesofwellness.in."],
      },
    ],
  },
  "cookies-policy": {
    label: "Cookies Policy",
    title: "Cookies Policy",
    metaTitle: "Cookies Policy",
    description: "Which cookies BitesOfWellness uses, why we use them, and how you can control them.",
    updated: UPDATED,
    blocks: [
      {
        heading: "What Are Cookies?",
        body: [
          "Cookies are small text files stored on your device when you visit a website. Similar technologies such as local storage work in the same way. They help a site remember your actions and preferences.",
        ],
      },
      {
        heading: "Strictly Necessary Cookies (always on)",
        body: ["These are required for the website to work and cannot be switched off. They do not track you across other sites."],
        list: [
          "bow_session – keeps you securely logged in (HTTP-only, expires after 1 or 30 days)",
          "bow_uname – shows your first name in the header while you are logged in",
          "bow_shop_cart (local storage) – remembers the products in your cart",
          "bow_cookie_consent (local storage) – remembers your cookie choice",
        ],
      },
      {
        heading: "Analytics Cookies (off until you accept)",
        body: [
          "With your consent we may use analytics tools to understand which pages are visited and how the site performs, so we can improve it. Data is aggregated and not used to identify you personally.",
        ],
      },
      {
        heading: "Marketing Cookies (off until you accept)",
        body: [
          "With your consent we may use marketing pixels to measure the results of our advertising campaigns and show relevant offers on other platforms.",
        ],
      },
      {
        heading: "Managing Your Choice",
        body: [
          "When you first visit, you can Accept or Decline analytics and marketing cookies. If you decline, only strictly necessary cookies are used. To change your choice, clear this site's data in your browser settings and reload the page – the banner will appear again.",
          "You can also block or delete cookies in your browser settings, although some features such as login and the cart may stop working.",
        ],
      },
      {
        heading: "Contact",
        body: ["Questions about cookies or your data? Email support@bitesofwellness.in."],
      },
    ],
  },
  "refund-policy": {
    label: "Refund Policy",
    title: "Refund Policy",
    metaTitle: "Refund Policy",
    description: "How to cancel an order, and what to do if your BitesOfWellness order arrives damaged, wrong or incomplete.",
    updated: UPDATED,
    blocks: [
      {
        heading: "Cancelling an Order",
        body: ["You can cancel for a full refund any time before your order has been shipped. Contact us with your order number."],
      },
      {
        heading: "Damaged, Wrong or Missing Items",
        body: ["Please check your parcel when it arrives. Contact us as soon as you can, with your order number and photos, if:"],
        list: ["The pack is damaged or its seal is broken", "You received the wrong product", "Something is missing", "The product is past its expiry date"],
      },
      {
        heading: "What Happens Next",
        body: ["Once we have checked the photos, we will send a replacement or refund you. Refunds go back to the original payment method within 7–10 working days."],
      },
      {
        heading: "Opened Products",
        body: ["For hygiene and safety, we can't take back food products that have been opened, unless there is something wrong with them."],
      },
      {
        heading: "How to Contact Us",
        body: ["Email support@bitesofwellness.in or message us on WhatsApp. Nothing here limits your rights under the Consumer Protection Act, 2019."],
      },
    ],
  },
  "terms-and-conditions": {
    label: "Terms and Conditions",
    title: "Terms and Conditions",
    metaTitle: "Terms and Conditions",
    description: "The terms that apply when you use the BitesOfWellness website and buy our products.",
    updated: UPDATED,
    blocks: [
      {
        heading: "Use of the Website",
        body: ["By using this website you agree to these terms. Please do not misuse the site, attempt to gain unauthorised access or interfere with its normal operation."],
      },
      {
        heading: "Orders and Prices",
        body: [
          "Prices are in Indian rupees and include all taxes. Any delivery charge is shown before you pay. Your order is confirmed once we receive your payment.",
          "If a product turns out to be unavailable after you have paid, we will tell you and refund you in full.",
        ],
      },
      {
        heading: "Delivery",
        body: ["We deliver within India only. Please give a complete address and a phone number the courier can reach you on."],
      },
      {
        heading: "Health Information",
        body: [
          "Our products are nutrition products, not medicines. They are not meant to diagnose, treat, cure or prevent any disease. Results differ from person to person.",
          "Read the label before use, and ask your doctor first if you are pregnant, breastfeeding, have an allergy or a health condition, or take medication.",
        ],
      },
      {
        heading: "Trademarks",
        body: ["Herbalife and its product names are trademarks of Herbalife. BitesOfWellness runs this website."],
      },
      {
        heading: "Limitation of Liability",
        body: ["BitesOfWellness is not liable for indirect losses arising from the use of this website or our products. Nothing here limits your rights under the Consumer Protection Act, 2019."],
      },
    ],
  },
  "help-center": {
    label: "Help Center",
    title: "Help Center",
    metaTitle: "Help Center – Orders, Delivery & Payment",
    description: "Help with ordering, payment, delivery and invoices at BitesOfWellness.",
    blocks: [
      {
        heading: "Placing an Order",
        body: ["Create an account or log in, add products to your cart, enter your delivery address and pay on Razorpay's secure page."],
      },
      {
        heading: "Paying for an Unpaid Order",
        body: ["If your payment didn't go through, your order is saved. Open My Account and press the Pay button on that order."],
      },
      {
        heading: "Following Your Order",
        body: ["My Account shows when your order is packed, shipped and delivered, along with any message from our team, such as a tracking number."],
      },
      {
        heading: "Invoices",
        body: ["Paid orders have a Download invoice link in My Account."],
      },
      {
        heading: "Need More Help?",
        body: ["Contact us with your order number and a short description or photo of the problem."],
      },
    ],
  },
} satisfies Record<string, PageDef>;

export type InfoSlug = keyof typeof infoPages;
