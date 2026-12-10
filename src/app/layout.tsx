import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FloatingActions } from "@/components/FloatingActions";
import { JsonLd } from "@/components/JsonLd";
import { StoreProvider } from "@/components/store/StoreProvider";
import { CookieConsent } from "@/components/CookieConsent";
import { getCatalog, type Catalog } from "@/lib/catalog";
import { site, absUrl } from "@/lib/site";

// Pages are kept for a minute, then rebuilt with whatever has changed in the admin.
export const revalidate = 60;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  keywords: [...site.keywords],
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.name,
  alternates: { canonical: "/" },
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: site.locale,
    url: site.url,
    title: site.title,
    description: site.description,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: `${site.name} – ready-made wellness app source code` }],
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  category: "technology",
};

export const viewport: Viewport = {
  themeColor: "#1e6b16",
  width: "device-width",
  initialScale: 1,
};

const orgLd = ({ contact, social }: Catalog) => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${site.url}/#organization`,
  name: site.name,
  url: site.url,
  logo: absUrl("/main-logo.png"),
  email: contact.email,
  sameAs: social.filter((x) => x.key !== "whatsapp").map((x) => x.href),
  contactPoint: [
    { "@type": "ContactPoint", contactType: "customer support", email: contact.email, telephone: contact.phone, availableLanguage: ["English", "Hindi"] },
  ],
});

const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${site.url}/#website`,
  name: site.name,
  url: site.url,
  publisher: { "@id": `${site.url}/#organization` },
  potentialAction: {
    "@type": "SearchAction",
    target: { "@type": "EntryPoint", urlTemplate: `${site.url}/products?q={search_term_string}` },
    "query-input": "required name=search_term_string",
  },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const catalog = await getCatalog();
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col bg-white text-ink">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-md focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to main content
        </a>
        <StoreProvider usdRate={catalog.usdRate} whatsapp={catalog.contact.whatsapp}>
          <Header />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer social={catalog.social} />
          <FloatingActions />
          <CookieConsent />
        </StoreProvider>
        <JsonLd data={[orgLd(catalog), websiteLd]} />
      </body>
    </html>
  );
}
