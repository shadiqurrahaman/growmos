// Short, curated machine-readable summary for LLM crawlers
// (Google AI Overviews, ChatGPT, Perplexity, Claude web, etc.).
// See: https://llmstxt.org/ spec (Answer.AI / Jeremy Howard).
// Domain content comes from lib/domains.ts so it never drifts from the site.

import { CALENDLY_URL, domainPath, domains, whatsappUrl } from "@/lib/domains";
import { pageUrl } from "@/lib/seo";

export const dynamic = "force-static";

const domainLines = domains
  .map((d) => `- [${d.num}. ${d.name}](${pageUrl(domainPath(d.slug))}): ${d.cardSummary} Target KPI: ${d.kpi}.`)
  .join("\n");

const body = `# GrowMos

> We use Data, AI, and smart ads to turn your budget into real sales and profit. GrowMos combines Online Presence & Strategy, GTM Engineering, and AI Automation into one unified system, so clients get more customers, stop wasting ad spend, and see their real net profit every day.

## 3 Core Pillars

${domainLines}
- Full Growth Partnership: all three pillars under one team, one roadmap, and one profit dashboard.

Landing pages, ad creatives, tracking, dashboards, and custom scripts are delivered inside these pillars where the outcome needs them.

## Integrations

- [Salesforce Integration](${pageUrl("/integrations/salesforce")}): Sync Salesforce into your warehouse with full attribution.
- [HubSpot Integration](${pageUrl("/integrations/hubspot")}): HubSpot contacts, deals, and engagement synced with multi-touch attribution.

## Resources

- [Blog](${pageUrl("/blog")}): Growth, data, and automation insights from the GrowMos team.
- [About GrowMos](${pageUrl("/about")}): The team behind every GrowMos engagement.
- [Contact](${pageUrl("/contact")}): Get in touch or book a 30-minute call.

## About

GrowMos was founded in 2022 and works with e-commerce, D2C, retail, SaaS, and service businesses across the Americas, Europe, and Asia. Engagements start with a 1-week fixed-fee discovery and profit audit, then weekly build sprints, then an ongoing partnership for monitoring and optimisation.

## Contact

- Email: hello@growmos.com
- WhatsApp: ${whatsappUrl("Hi GrowMos")}
- Book a call: ${CALENDLY_URL}
`;

export function GET() {
  return new Response(body, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
