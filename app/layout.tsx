import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./tailwind-only.css";
import {
  siteUrl,
  siteName,
  siteDescription,
  siteTagline,
  siteKeywords,
  siteKnowsAbout,
  siteServiceTypes,
  siteSocialLinks,
  siteEmail,
  sitePhone,
  siteCalendly,
  siteFounder,
  defaultOgImage,
  defaultOgImageAlt,
  pageUrl,
} from "@/lib/seo";
import { JsonLd } from "@/lib/jsonld";

const gaId = process.env.NEXT_PUBLIC_GA_ID || "G-YJHB4R4V6R";

const defaultTitle = "Data Engineering & BI for B2B | dbt, BigQuery, Power BI | GrowMos";

export const viewport: Viewport = {
  themeColor: "#0b1220",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  colorScheme: "light",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: siteName,
  authors: [{ name: siteName, url: siteUrl }],
  creator: siteName,
  publisher: siteName,
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  title: {
    default: defaultTitle,
    template: "%s | GrowMos",
  },
  description: siteDescription,
  keywords: siteKeywords,
  category: "Data Engineering & Business Intelligence",
  classification: "B2B Technology Services",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  // app/favicon.ico is picked up automatically (16/32/48 multi-size).
  icons: {
    icon: [
      { url: "/icons/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/icons/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    siteName,
    locale: "en_US",
    title: defaultTitle,
    description: siteDescription,
    url: siteUrl,
    images: [
      {
        url: defaultOgImage,
        width: 1200,
        height: 630,
        alt: defaultOgImageAlt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: siteDescription,
    images: [defaultOgImage],
    creator: "@growmos",
    site: "@growmos",
  },
  alternates: {
    canonical: siteUrl,
    languages: {
      // Site is en-US only; declare explicitly so search engines don't
      // infer a wrong language variant. x-default points at the canonical
      // English URL for users whose locale doesn't match.
      en: siteUrl,
      "x-default": siteUrl,
    },
    types: {
      "text/markdown": [
        { url: pageUrl("/llms.txt"), title: `${siteName} for LLMs (short)` },
        { url: pageUrl("/llms-full.txt"), title: `${siteName} for LLMs (full)` },
      ],
    },
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Organization", "ProfessionalService"],
      "@id": `${siteUrl}#organization`,
      name: siteName,
      legalName: siteName,
      url: siteUrl,
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/images/brand/growmos-icon-512.png`,
        width: 512,
        height: 512,
      },
      image: {
        "@type": "ImageObject",
        url: `${siteUrl}/images/brand/og-image.png`,
        width: 1200,
        height: 630,
      },
      description: siteDescription,
      slogan: siteTagline,
      email: siteEmail,
      telephone: sitePhone,
      priceRange: "$$$",
      foundingDate: "2022",
      areaServed: { "@type": "Place", name: "Worldwide" },
      address: {
        "@type": "PostalAddress",
        addressCountry: "Worldwide",
      },
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          opens: "09:00",
          closes: "18:00",
        },
      ],
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer service",
        email: siteEmail,
        telephone: sitePhone,
        url: siteCalendly,
        availableLanguage: ["English"],
      },
      knowsAbout: siteKnowsAbout,
      serviceType: siteServiceTypes,
      sameAs: siteSocialLinks,
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}#website`,
      url: siteUrl,
      name: siteName,
      description: siteDescription,
      publisher: { "@id": `${siteUrl}#organization` },
      inLanguage: "en-US",
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${siteUrl}/blog?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
    {
      // E-E-A-T: explicit Person + founder-of link to Organization.
      // Search engines use this for author/entity authority signals.
      "@type": "Person",
      "@id": `${siteUrl}#founder`,
      name: siteFounder.name,
      jobTitle: siteFounder.jobTitle,
      description: siteFounder.bio,
      knowsAbout: siteFounder.expertise,
      worksFor: { "@id": `${siteUrl}#organization` },
      url: pageUrl("/about"),
      sameAs: [siteFounder.linkedinUrl, ...siteSocialLinks],
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <Script
          async
          src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());

            // Google Consent Mode v2 — required for EEA compliance (Mar 2024+).
            // Default all four consent signals to 'denied'. Any future CMP can
            // call gtag('consent', 'update', {...}) to grant specific signals.
            gtag('consent', 'default', {
              ad_storage: 'denied',
              ad_user_data: 'denied',
              ad_personalization: 'denied',
              analytics_storage: 'denied',
              wait_for_update: 500
            });

            // For non-EEA regions where consent isn't required, grant analytics
            // storage by default so GA4 still records sessions without a CMP.
            gtag('consent', 'default', {
              region: ['US','CA','AU','NZ','JP','SG','IN','BR','ZA','GB'],
              analytics_storage: 'granted'
            });

            gtag('config', '${gaId}', { anonymize_ip: true });
          `}
        </Script>

        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        {/*
          Font Awesome. Rendered as a plain blocking <link>. The previous
          deferred-load pattern (media="print" + inline script flip) mutated
          the SSR <link> during React hydration on warm caches, producing
          hydration-mismatch warnings on the media attribute. Removing the
          swap entirely eliminates the race; the small render-blocking cost
          is acceptable for an auth-gated admin route.
        */}
        <link
          rel="preload"
          as="style"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
        />

        <JsonLd data={organizationJsonLd} />

        {/*
          Speculation Rules API — Chromium-based browsers will prefetch or
          prerender the high-confidence navigations below. This dramatically
          improves perceived navigation speed for users clicking the hero
          CTAs. Conservative defaults: prerender only on pointer-down of
          matching URLs to avoid wasting bandwidth.
        */}
        <Script
          id="speculation-rules"
          type="speculationrules"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              prefetch: [
                {
                  source: "document",
                  where: {
                    and: [
                      { href_matches: "/*" },
                      { not: { href_matches: ["/admin/*", "/api/*", "/logout"] } },
                      { not: { selector_matches: "a[rel~='nofollow']" } },
                    ],
                  },
                  eagerness: "moderate",
                },
              ],
              prerender: [
                {
                  source: "document",
                  where: { href_matches: ["/contact", "/about"] },
                  eagerness: "moderate",
                },
              ],
            }),
          }}
        />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}