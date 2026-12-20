/**
 * The 3 core pillars (internally "domains"): single source of truth for the homepage domain cards,
 * the /services/[slug] detail pages, header + footer navigation, the contact
 * form "Service Interested In" options, the sitemap, and llms.txt.
 *
 * Positioning rule (Outcome-as-a-Service): sell the business result. Landing
 * pages, ad creatives, tracking, scripts, etc. are listed only as deliverables
 * *inside* a domain, never as standalone services.
 */

export type DomainSlug = "online-presence" | "gtm-engineering" | "ai-automation";
export type DomainTone = "blue" | "violet" | "green";

export interface ProofImage {
  /** Path under /public, e.g. /images/proof/profile-after.webp */
  src: string;
  alt: string;
  caption?: string;
}

export interface DomainModule {
  /** Anchor id on the detail page, e.g. /services/gtm-engineering#server-side-tracking */
  id: string;
  title: string;
  /** Short label for header / footer navigation. */
  shortTitle: string;
  icon: string;
  /** What the business owner gets. */
  outcome: string;
  /** Deliverables that come with it automatically. */
  included: string[];
  /** Real visual proof (screenshots, GIFs). Rendered on the detail page when present. */
  proof?: ProofImage[];
}

export interface DomainPainPoint {
  icon: string;
  title: string;
  body: string;
}

export interface Domain {
  slug: DomainSlug;
  num: "01" | "02" | "03";
  name: string;
  shortName: string;
  /** One-line "what's inside", shown under the name on cards and in the hero. */
  tagline: string;
  /** Exact label used in the contact form dropdown. */
  formOption: string;
  icon: string;
  tone: DomainTone;
  cardSummary: string;
  /** Built-in deliverables shown as chips on the homepage card. */
  deliverables: string[];
  kpi: string;
  hero: {
    headlineLead: string;
    headlineAccent: string;
    description: string;
    cta: string;
  };
  painPoints: DomainPainPoint[];
  modules: DomainModule[];
  preview: { title: string; subtitle: string };
  seo: { title: string; description: string };
}

// GrowMos WhatsApp: 01531961756 (Bangladesh), in international format for wa.me links
// (country code 880 replaces the leading 0; digits only).
export const WHATSAPP_PHONE = "8801531961756";
export const CALENDLY_URL = "https://calendly.com/hello-growmos/30min";

export const domains: Domain[] = [
  {
    slug: "online-presence",
    num: "01",
    name: "Online Presence & Strategy",
    shortName: "Online Presence",
    tagline: "Social presence, ads & outreach, content",
    formOption: "01. Online Presence & Strategy",
    icon: "fa-solid fa-bullhorn",
    tone: "blue",
    cardSummary:
      "A credible, consistent presence where your buyers already spend time, plus ads, outreach, and content that turn attention into conversations and sales.",
    deliverables: ["Profile setup & branding", "Meta & Google Ads", "Outreach sequences", "Content calendar"],
    kpi: "More Qualified Reach & Inbound Leads",
    hero: {
      headlineLead: "Show up where your buyers are, and ",
      headlineAccent: "turn attention into sales.",
      description:
        "We set up and optimise your social profiles, launch ads and outreach that reach the right people, and run a content plan that keeps you visible every week. Every post and campaign is tied back to leads and revenue, not likes.",
      cta: "Get my presence plan",
    },
    painPoints: [
      {
        icon: "fa-solid fa-user-xmark",
        title: "Profiles that don't build trust",
        body: "Incomplete bios, mixed branding, and old posts make buyers hesitate before they ever message you.",
      },
      {
        icon: "fa-solid fa-shuffle",
        title: "Posting with no plan",
        body: "Content goes out whenever someone has time, with no clear audience, message, or goal.",
      },
      {
        icon: "fa-solid fa-money-bill-wave",
        title: "Ads that burn budget",
        body: "Boosted posts and broad campaigns collect likes and views, but very few leads.",
      },
      {
        icon: "fa-solid fa-hourglass-half",
        title: "Waiting instead of reaching out",
        body: "There is no outreach system, so you wait for inbound instead of contacting the buyers you want.",
      },
    ],
    modules: [
      {
        id: "social-profiles",
        title: "Social Media Presence & Profile Setup",
        shortTitle: "Profile setup",
        icon: "fa-solid fa-id-badge",
        outcome:
          "Every profile looks credible and consistent, so buyers trust you before the first conversation.",
        included: [
          "Facebook, Instagram, LinkedIn, and TikTok profile setup",
          "Bios, highlights, and branded cover visuals",
          "Google Business Profile and WhatsApp Business setup",
          "Consistent branding templates for every post",
        ],
      },
      {
        id: "ads-outreach",
        title: "Ads & Outreach Setup",
        shortTitle: "Ads & outreach",
        icon: "fa-solid fa-bullseye",
        outcome:
          "The right buyers see you and hear from you, through paid ads and direct outreach that start real conversations.",
        included: [
          "Meta Ads and Google Ads campaign setup",
          "Audience research and targeting",
          "Ad creatives and landing pages",
          "Outreach sequences on email, LinkedIn, and WhatsApp",
        ],
      },
      {
        id: "content-distribution",
        title: "Content Distribution & Strategy",
        shortTitle: "Content strategy",
        icon: "fa-solid fa-calendar-days",
        outcome:
          "You stay visible every week with content that answers buyer questions and moves them to act.",
        included: [
          "Content pillars and a monthly content calendar",
          "Posts, reels, and carousels planned around buyer questions",
          "Scheduling and cross-platform distribution",
          "Monthly report on reach, leads, and sales",
        ],
      },
    ],
    preview: {
      title: "See the difference, not just the plan",
      subtitle:
        "Switch between a profile before and after setup, a month of planned content, and an ads and outreach launch.",
    },
    seo: {
      title: "Online Presence & Strategy: Social Profiles, Ads, Outreach & Content",
      description:
        "Social media profile setup, Meta and Google Ads, outreach sequences, and a content distribution strategy tied to leads and sales. More qualified reach and inbound leads.",
    },
  },
  {
    slug: "gtm-engineering",
    num: "02",
    name: "GTM Engineering",
    shortName: "GTM Engineering",
    tagline: "Data collection, pipelines & warehousing",
    formOption: "02. GTM Engineering",
    icon: "fa-solid fa-chart-pie",
    tone: "violet",
    cardSummary:
      "Data collection, pipelines, and warehousing that connect your ad spend, daily sales, finance, and inventory into one source of truth, so every decision is backed by real numbers.",
    deliverables: ["Server-side tracking", "Meta CAPI", "Data warehouse", "Profit dashboards"],
    kpi: "True Net Profit & Accurate Attribution",
    hero: {
      headlineLead: "See your ",
      headlineAccent: "real net profit, every day.",
      description:
        "We connect your ad platforms, store, bank, finance, and inventory into one source of truth. Tracking is fixed at the source, data lands in a tested warehouse, and dashboards show what you actually earned after costs, shipping, and refunds.",
      cta: "Get my profit audit",
    },
    painPoints: [
      {
        icon: "fa-solid fa-code-compare",
        title: "Ad platforms and the bank disagree",
        body: "Meta reports one ROAS, Google another, and your bank balance tells a third story.",
      },
      {
        icon: "fa-solid fa-eye-slash",
        title: "Tracking leaks conversions",
        body: "Browser restrictions and ad blockers hide real purchases, so the algorithms optimise for the wrong people.",
      },
      {
        icon: "fa-solid fa-table-cells",
        title: "Reports rebuilt by hand every month",
        body: "Someone spends days copy-pasting exports into spreadsheets, and the numbers are stale when they arrive.",
      },
      {
        icon: "fa-solid fa-boxes-stacked",
        title: "Stock-outs and cash surprises",
        body: "You find out a best-seller is out of stock, or cash is tight, after it is already hurting sales.",
      },
    ],
    modules: [
      {
        id: "server-side-tracking",
        title: "AdTech Signal & Server-Side Tracking",
        shortTitle: "Server-side tracking",
        icon: "fa-solid fa-satellite-dish",
        outcome:
          "Ad algorithms learn from real buyers, so they find more people like them and waste less budget.",
        included: [
          "Server-side GTM (sGTM) setup and hosting",
          "Meta Conversions API (CAPI)",
          "Google Enhanced Conversions",
          "Pixel and server event deduplication",
        ],
      },
      {
        id: "data-pipelines",
        title: "Automated Data Pipelines & Warehousing",
        shortTitle: "Pipelines & warehouse",
        icon: "fa-solid fa-database",
        outcome:
          "Every number lands in one place automatically, with no manual exports.",
        included: [
          "Automated ingestion with Airbyte, Fivetran, or custom APIs",
          "BigQuery, Snowflake, or Microsoft Fabric warehouse",
          "Clean, tested dbt transformation models",
          "Pipeline monitoring and failure alerts",
        ],
      },
      {
        id: "profit-dashboards",
        title: "Net Profit & Attribution BI Dashboards",
        shortTitle: "Profit dashboards",
        icon: "fa-solid fa-chart-column",
        outcome:
          "One dashboard shows what you really earned after every cost, not what ad platforms claim.",
        included: [
          "Executive dashboards in Metabase or Power BI",
          "Ad spend reconciled with bank-verified revenue",
          "Net profit after COGS, shipping, and refunds",
          "Channel and campaign-level attribution",
        ],
      },
      {
        id: "sales-finance-inventory",
        title: "Sales, Finance & Inventory Intelligence",
        shortTitle: "Sales, finance & inventory",
        icon: "fa-solid fa-warehouse",
        outcome:
          "Sales, finance, and operations work from the same numbers and catch problems early.",
        included: [
          "Cash flow and P&L tracking",
          "Sales team performance reporting",
          "SKU-level stock levels and sell-through",
          "Low-stock and supply chain alerts",
        ],
      },
    ],
    preview: {
      title: "Ad spend vs. real net profit",
      subtitle:
        "Ad platforms count their own conversions. We reconcile every channel against bank-verified revenue, then subtract product cost, shipping, and refunds. Switch views to see the gap.",
    },
    seo: {
      title: "GTM Engineering: Data Collection, Pipelines & Warehousing",
      description:
        "Server-side GTM, Meta CAPI, automated pipelines into BigQuery, Snowflake, or Fabric, and net-profit dashboards in Power BI or Metabase. One source of truth for ads, sales, finance, and inventory.",
    },
  },
  {
    slug: "ai-automation",
    num: "03",
    name: "AI & Business Automation",
    shortName: "AI Automation",
    tagline: "AI agents, CRM & workflow automation",
    formOption: "03. AI & Business Automation",
    icon: "fa-solid fa-robot",
    tone: "green",
    cardSummary:
      "Instant 24/7 customer replies, zero leaked leads, and automated internal workflows so a lean team can handle 10x volume without extra hiring.",
    deliverables: ["WhatsApp AI agent", "CRM pipeline", "n8n workflows", "Custom scripts & tools"],
    kpi: "Instant Replies & Zero Leaked Leads",
    hero: {
      headlineLead: "Answer every customer ",
      headlineAccent: "in seconds, 24/7.",
      description:
        "AI agents handle the first conversation on WhatsApp and Messenger, your CRM follows up automatically, and repetitive internal work runs on its own. A lean team handles 10x the volume without extra hiring.",
      cta: "Automate my sales",
    },
    painPoints: [
      {
        icon: "fa-solid fa-hourglass-half",
        title: "Messages wait hours for a reply",
        body: "Customers ask on WhatsApp or Messenger at night and buy from a competitor by morning.",
      },
      {
        icon: "fa-solid fa-user-slash",
        title: "Leads go cold after the first chat",
        body: "Nobody follows up, and inquiries sit in inboxes with no owner and no next step.",
      },
      {
        icon: "fa-solid fa-signal",
        title: "Ad platforms never learn who bought",
        body: "Phone orders and offline sales never reach Meta or Google, so bidding stays blind.",
      },
      {
        icon: "fa-solid fa-copy",
        title: "Your team is buried in copy-paste work",
        body: "Order updates, reports, and data entry eat hours that should go to selling.",
      },
    ],
    modules: [
      {
        id: "ai-sales-agents",
        title: "24/7 WhatsApp & Messenger AI Sales Agents",
        shortTitle: "WhatsApp AI agents",
        icon: "fa-brands fa-whatsapp",
        outcome:
          "Every inquiry gets an instant, accurate answer, and qualified buyers are booked while you sleep.",
        included: [
          "AI agent trained on your catalog, prices, and FAQs",
          "Lead qualification and order or appointment booking",
          "Hand-off to a human for complex cases",
          "WhatsApp Business API and Messenger setup",
        ],
      },
      {
        id: "crm-follow-up",
        title: "CRM & Automated Follow-Up Workflows",
        shortTitle: "CRM follow-ups",
        icon: "fa-solid fa-address-book",
        outcome:
          "No inquiry goes cold, and every lead has an owner and a next step.",
        included: [
          "HubSpot, Salesforce, or custom CRM pipeline",
          "Automated follow-up sequences on WhatsApp, email, and SMS",
          "Lead scoring and assignment rules",
          "Pipeline and response-time reporting",
        ],
      },
      {
        id: "reverse-etl",
        title: "Reverse ETL & Smart Signal Sync",
        shortTitle: "Reverse ETL & signal sync",
        icon: "fa-solid fa-arrows-left-right",
        outcome:
          "Meta and Google bid for customers who actually pay, not just people who click.",
        included: [
          "Offline sales milestones sent back to Meta and Google Ads",
          "Net-profit values used as conversion values",
          "Audiences synced from CRM and warehouse segments",
          "Scheduled syncs with monitoring",
        ],
      },
      {
        id: "workflow-automation",
        title: "Custom Internal Tools & Workflow Automation",
        shortTitle: "Custom tools & workflows",
        icon: "fa-solid fa-gears",
        outcome:
          "Repetitive work runs itself, so your team spends its time on customers, not copy-paste.",
        included: [
          "n8n, Python, and webhook automations",
          "Order, invoice, and report automation",
          "Bespoke internal tools when off-the-shelf apps fall short",
          "Documentation and hand-over to your team",
        ],
      },
    ],
    preview: {
      title: "A WhatsApp sale, start to finish",
      subtitle:
        "The AI agent answers in seconds, qualifies the buyer, books the order, updates the CRM, and sends the sale back to Meta, all without a human touching it.",
    },
    seo: {
      title: "AI & Business Automation: WhatsApp AI Agents & CRM Automation",
      description:
        "24/7 WhatsApp and Messenger AI sales agents, automated CRM follow-ups, reverse ETL to Meta and Google Ads, and n8n workflow automation. Instant replies and zero leaked leads.",
    },
  },
];

export const FULL_PARTNERSHIP_OPTION = "Full Growth Partnership (all 3 pillars)";

/** Options for every "Service Interested In" dropdown on the site. */
export const SERVICE_OPTIONS: string[] = [
  ...domains.map((d) => d.formOption),
  FULL_PARTNERSHIP_OPTION,
];

export function getDomain(slug: string): Domain | undefined {
  return domains.find((d) => d.slug === slug);
}

export function domainPath(slug: DomainSlug): string {
  return `/services/${slug}`;
}

export function whatsappUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
}

export function domainWhatsappMessage(domain: Domain): string {
  return `Hi GrowMos, I want to learn more about ${domain.name}`;
}
