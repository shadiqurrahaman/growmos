import { WHATSAPP_PHONE } from "./domains";

// Canonical site URL — always use www.growmos.com.
// Apex growmos.com → www with a 301 in next.config.ts.
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.NEXT_PUBLIC_BASE_URL?.startsWith("http://localhost")
    ? process.env.NEXT_PUBLIC_BASE_URL
    : "https://www.growmos.com");

export const siteName = "GrowMos";

// Brand colour from the logo package ("GrowMos Royal Blue").
export const brandBlue = "#2E39BB";

export const siteTagline =
  "Data, AI, and smart ads that turn your budget into real sales and profit.";

export const siteDescription =
  "GrowMos combines Online Presence & Strategy, GTM Engineering, and AI Automation into one system: social profiles, ads and outreach, content, data pipelines and warehousing, and 24/7 WhatsApp AI sales agents.";

// Homepage-specific overrides — concrete value-prop + proof + CTA.
// Used only by app/(public)/page.tsx; other routes still inherit
// `defaultTitle` and `siteDescription` from app/layout.tsx.
export const homeTitle =
  "Data, AI & Smart Ads That Turn Budget Into Profit | GrowMos";

export const homeDescription =
  "Online Presence & Strategy, GTM Engineering, and AI Automation in one system. More customers, less wasted ad spend, and your real net profit every day. Book a free 30-min call.";

export const siteKeywords = [
  "outcome-as-a-service",
  "social media profile setup",
  "content distribution strategy",
  "GTM engineering",
  "profitable Meta Ads",
  "Google Ads management",
  "server-side tracking",
  "Meta Conversions API",
  "server-side GTM",
  "net profit dashboard",
  "WhatsApp AI sales agent",
  "CRM automation",
  "n8n automation",
  "data engineering services",
  "data pipeline consulting",
  "BI dashboard development",
  "cloud data warehouse",
  "BigQuery consulting",
  "dbt consulting",
  "Power BI development",
  "Metabase consulting",
  "Fivetran implementation",
  "Snowflake consulting",
  "Microsoft Fabric",
  "CRM data integration",
  "Salesforce analytics",
  "HubSpot reporting",
  "reverse ETL",
  "managed DataOps",
];

export const siteSocialLinks = [
  "https://www.linkedin.com/company/growmos",
  "https://www.crunchbase.com/organization/growmos",
  "https://g2.com/products/growmos",
  "https://clutch.co/profile/growmos",
];

// Reusable Knows-About list (used by service schema too).
export const siteKnowsAbout = [
  "Online Presence & Strategy",
  "Social Media Management",
  "GTM Engineering",
  "AI & Business Automation",
  "Server-Side Tracking",
  "Meta Conversions API",
  "WhatsApp AI Agents",
  "Data Engineering",
  "Business Intelligence",
  "Cloud Data Warehousing",
  "Performance Marketing",
  "Revenue Operations",
  "Customer Data Platforms",
  "dbt",
  "Fivetran",
  "Airbyte",
  "Snowflake",
  "BigQuery",
  "Microsoft Fabric",
  "Power BI",
  "Metabase",
  "Reverse ETL",
  "Salesforce",
  "HubSpot",
  "Looker",
  "Tableau",
];

export const siteServiceTypes = [
  "Online Presence & Strategy",
  "GTM Engineering",
  "AI & Business Automation",
];

// Contact and conversion constants — used by layout, contact page, and llms endpoints.
export const siteEmail = "hello@growmos.com";
export const sitePhone = `+${WHATSAPP_PHONE}`; // E.164, used in Organization / ContactPage schema
export const siteWhatsApp = `https://wa.me/${WHATSAPP_PHONE}`;
export const siteCalendly = "https://calendly.com/hello-growmos/30min";

// Founder / E-E-A-T attribution. Re-used across layout JSON-LD, about page,
// and blog article bylines so search engines see consistent authorship.
export const siteFounder = {
  name: "MD Sha",
  jobTitle: "Founder & Lead Data Engineer",
  linkedinUrl: "https://www.linkedin.com/in/mdshadataanalyst/",
  bio:
    "Data engineer with 8+ years building production pipelines, warehouses and BI for B2B SaaS, e-commerce, and agency clients. Hands-on across dbt, Fivetran, BigQuery, Snowflake, Power BI and Metabase.",
  expertise: [
    "Data engineering",
    "Cloud data warehousing",
    "Business intelligence",
    "dbt",
    "BigQuery",
    "Snowflake",
    "Power BI",
    "Reverse ETL",
  ],
};

// Default OG / social share image (home + all pages without their own):
// the brand lockup, blue GrowMos icon + white GROWMOS wordmark on deep slate.
export const defaultOgImage = "/images/brand/og-image.png";

// Used everywhere `defaultOgImage` is referenced so alt stays consistent.
export const defaultOgImageAlt =
  "GrowMos logo: blue circular icon with the GROWMOS wordmark on a dark background";

// Build a canonical absolute URL from a site-rooted path.
export function pageUrl(path: string): string {
  return `${siteUrl}${path.startsWith("/") ? "" : "/"}${path}`;
}


import type { Metadata } from "next";

/**
 * Build a service/blog page Metadata object with consistent canonical,
 * OG, and Twitter cards. Pages that need extra fields can spread or
 * override the result.
 */
export function buildPageMetadata(opts: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  image?: string;
  imageAlt?: string;
  ogDescription?: string;
  type?: "website" | "article";
}): Metadata {
  const image = opts.image ?? defaultOgImage;
  const ogDesc = opts.ogDescription ?? opts.description;
  // Alt falls back to defaultOgImageAlt when the page doesn't pass a custom
  // one — ensures the image alt always describes what's in the picture,
  // not just the page title.
  const imageAlt =
    opts.imageAlt ?? (image === defaultOgImage ? defaultOgImageAlt : opts.title);
  return {
    title: opts.title,
    description: opts.description,
    keywords: opts.keywords,
    alternates: {
      canonical: pageUrl(opts.path),
      // Self-referencing hreflang for every page — keeps Google's
      // language signals consistent across the site.
      languages: {
        en: pageUrl(opts.path),
        "x-default": pageUrl(opts.path),
      },
    },
    openGraph: {
      type: opts.type ?? "article",
      title: opts.title,
      description: ogDesc,
      url: pageUrl(opts.path),
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: imageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: opts.title,
      description: ogDesc,
      images: [image],
    },
  };
}
