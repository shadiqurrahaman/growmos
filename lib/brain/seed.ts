import { domains, CALENDLY_URL, WHATSAPP_PHONE, type Domain } from "@/lib/domains";
import { siteUrl } from "@/lib/seo";

/**
 * Starter documents built from the website's own content (lib/domains.ts), so
 * the Brain starts with facts that are already public and approved. Nothing
 * here is invented: prices and client results are left for a person to add.
 */
export function starterDocs() {
  return [guideDoc(), overviewDoc(), ...domains.map(serviceDoc)];
}

function guideDoc() {
  return {
    path: "guide.md",
    title: "How the GrowMos Brain works",
    tags: ["guide"],
    content: `# How the GrowMos Brain works

This is the single source of truth for GrowMos. Every agent and every Claude Code session reads from it.

## Folders
- \`company/\`: who we are, contact details, how we work
- \`services/\`: one document per pillar, what we deliver and the outcome
- \`offers/\`: fixed-price offers and pricing
- \`sales/\`: ideal customers, objections, outreach angles that work
- \`faq/\`: answers to questions prospects and clients ask
- \`decisions/\`: company decisions and the reason behind them

## Rules for agents
1. Search the Brain before answering anything about GrowMos.
2. Never invent facts, prices, client names or results. If the Brain has no answer, report a knowledge gap.
3. To change a document, submit a suggestion with the full new text and a reason. A person approves it before it goes live.
4. Keep each document about one topic, with headings named the way a customer would ask.
`,
  };
}

function overviewDoc() {
  const pillars = domains.map((d) => `- **${d.num}. ${d.name}**: ${d.tagline}. ${d.cardSummary}`).join("\n");
  return {
    path: "company/overview.md",
    title: "GrowMos company overview",
    tags: ["company"],
    content: `# GrowMos company overview

GrowMos helps businesses grow through three core pillars. We sell the business result; tools and deliverables come inside each pillar.

## The three pillars
${pillars}

## Contact
- Website: ${siteUrl}
- Book a call: ${CALENDLY_URL}
- WhatsApp: +${WHATSAPP_PHONE}
- Email: hello@growmos.com
`,
  };
}

function serviceDoc(d: Domain) {
  const pains = d.painPoints.map((p) => `- **${p.title}**: ${p.body}`).join("\n");
  const modules = d.modules
    .map((m) => `### ${m.title}\n**Outcome:** ${m.outcome}\n\nIncluded:\n${m.included.map((i) => `- ${i}`).join("\n")}`)
    .join("\n\n");
  return {
    path: `services/${d.slug}.md`,
    title: d.name,
    tags: ["service", d.slug],
    content: `# ${d.num}. ${d.name}

${d.tagline}.

${d.hero.description}

**Main result:** ${d.kpi}

Service page: ${siteUrl}/services/${d.slug}

## Problems we solve
${pains}

## What we deliver
${modules}
`,
  };
}
