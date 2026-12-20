// Long-form machine-readable content for LLM crawlers.
// This is the verbose companion to /llms.txt and includes the full
// description prose for each service, FAQs, methodology, and tech stack.
// Domain sections are generated from lib/domains.ts so they never drift.

import { CALENDLY_URL, domainPath, domains, whatsappUrl } from "@/lib/domains";
import { pageUrl } from "@/lib/seo";

export const dynamic = "force-static";

const domainSections = `## 3 Core Pillars

GrowMos sells business outcomes, not tasks. Landing pages, ad creatives, tracking, dashboards, and custom scripts are built into each pillar as deliverables.

` + domains
  .map(
    (d) => `### ${d.num}. ${d.name}

${d.tagline}

URL: ${pageUrl(domainPath(d.slug))}

${d.cardSummary}

Target KPI: ${d.kpi}

Problems it solves:

${d.painPoints.map((p) => `- ${p.title}: ${p.body}`).join("\n")}

${d.modules
  .map(
    (m) => `#### ${m.title}

Business outcome: ${m.outcome}

Included automatically:

${m.included.map((i) => `- ${i}`).join("\n")}`
  )
  .join("\n\n")}`
  )
  .join("\n\n") + `

### Full Growth Partnership

All three pillars under one team, one roadmap, and one profit dashboard.`;

const body = `# GrowMos (Long-Form Reference)

> GrowMos uses Data, AI, and smart ads to turn your budget into real sales and profit. We combine Online Presence & Strategy, GTM Engineering, and AI Automation into one unified system, so clients get more customers, stop wasting ad spend, and see their real net profit every day. Founded in 2022, we work with e-commerce, D2C, retail, SaaS, and service businesses across the Americas, Europe, and Asia.

## Who We Are

GrowMos was founded in 2022 with one belief: marketing spend should be judged by the profit it returns, not by clicks or platform-reported ROAS. We are senior strategists, data engineers, and automation specialists. Every engagement starts with a fixed-fee discovery and profit audit, then a written roadmap, then build sprints with weekly demos, then an ongoing partnership for monitoring and optimisation.

We are best-fit for:

- E-commerce and D2C brands already spending on Meta or Google Ads
- Retail, SaaS, and service businesses with multi-channel customer journeys
- Founders who want one partner for growth, data, and automation instead of three agencies
- Lean teams that need to handle more customer volume without extra hiring

We're not the best fit if:

- You only want one-off tasks with no link to leads or sales
- You want AI agents with no human oversight or hand-off
- You are not yet selling or running any marketing

${domainSections}

## Integrations

### Salesforce

URL: https://www.growmos.com/integrations/salesforce

Sync Salesforce contacts, accounts, opportunities, and custom objects into your warehouse. Full lineage, multi-touch attribution, and lead-scoring.

### HubSpot

URL: https://www.growmos.com/integrations/hubspot

Sync HubSpot contacts, deals, and engagement into your warehouse. Multi-touch attribution, lifecycle analytics, and lead scoring.

## Methodology

Our engagements follow a 5-step methodology:

1. **Discovery & Profit Audit** (about 1 week, fixed-fee): tracking gaps, unit economics, and a 90-day plan.
2. **Strategy & Roadmap**: offers, channels, data sources, automations, and target KPIs.
3. **Build & Launch**: tracking, dashboards, funnels, and AI agents shipped in weekly sprints.
4. **Validate & Scale**: numbers reconciled against real revenue, then budget scaled on proven unit economics.
5. **Monitor & Optimise**: ongoing monitoring, monthly profit reviews, and continuous optimisation.

## Tech Stack

Tracking: server-side GTM (sGTM), Meta Conversions API, Google Enhanced Conversions.
Ads: Meta Ads, Google Ads.
Ingestion: Fivetran, Airbyte, custom APIs and webhooks.
Transformation: dbt.
Warehouses: BigQuery, Snowflake, Microsoft Fabric, Postgres.
BI: Power BI, Metabase.
CRM: HubSpot, Salesforce.
Automation & AI: n8n, Python, WhatsApp Business API, LLM-based sales agents, reverse ETL.

## Frequently Asked Questions

Q: What does GrowMos actually do?
A: We use data, AI, and smart ads to turn your budget into real sales and profit, through three pillars: Online Presence & Strategy, GTM Engineering, and AI & Business Automation.

Q: Who do you work with?
A: Founders and business owners in e-commerce, D2C, retail, SaaS, and service businesses who already spend on ads and want clear answers on what is profitable.

Q: Do you manage social media and content?
A: Yes, as part of Online Presence & Strategy: profile setup, ads and outreach, and content distribution, tied to leads and sales rather than likes.

Q: How does an engagement start?
A: With a fixed-fee discovery and profit audit of about one week, followed by weekly build sprints and an ongoing partnership.

## Contact

- Email: hello@growmos.com
- WhatsApp: ${whatsappUrl("Hi GrowMos")}
- Book a call: ${CALENDLY_URL}
- Contact page: https://www.growmos.com/contact
- Blog: https://www.growmos.com/blog
- About: https://www.growmos.com/about
- Privacy Policy: https://www.growmos.com/privacy-policy
- Terms of Service: https://www.growmos.com/terms-of-service
`;

export function GET() {
  return new Response(body, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}