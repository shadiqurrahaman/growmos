"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import DataStack from "@/components/DataStack";
import Reviews from "@/components/Reviews";
import Pricing from "@/components/Pricing";
import Timezones from "@/components/Timezones";
import Team from "@/components/Team";
import HeroDashboardTabs from "@/components/HeroDashboardTabs";
import WhatsAppContact from "@/components/WhatsAppContact";
import ContactForm from "@/components/ContactForm";
import MethodSnake from "@/components/MethodSnake";
import { CALENDLY_URL, domainPath, domains, FULL_PARTNERSHIP_OPTION } from "@/lib/domains";

const workedLogos = [
 { file: "Logo - GJW.webp", alt: "GJW Direct" },
 { file: "Logo - Caeserstone.webp", alt: "Caesarstone" },
 { file: "Logo - Moda.webp", alt: "Moda" },
 { file: "Logo - Aspinall.webp", alt: "The Aspinall Foundation" },
 { file: "Logo - Fusion21.webp", alt: "Fusion21" },
 { file: "Logo - iVendi.webp", alt: "iVendi" },
 { file: "Logo - Orega.webp", alt: "Orega" },
 { file: "Logo - Credera.png", alt: "Credera" },
 { file: "Logo - Lowell.webp", alt: "Lowell" },
];

type StackItem = { label: string; src?: string; icon?: string; mono?: string; color?: string };

const techStack: StackItem[] = [
 { label: "Meta CAPI", icon: "fa-brands fa-meta", color: "#0866FF" },
 { label: "sGTM", icon: "fa-brands fa-google", color: "#4285F4" },
 // The bundled Fivetran PNG is a 51x15px wordmark: too small to scale, so it gets a lettermark tile.
 { label: "Fivetran", mono: "F", color: "#0073FF" },
 { src: "/images/stack/airbyte.svg", label: "Airbyte" },
 { src: "/images/stack/dbt.svg", label: "dbt" },
 { src: "/images/stack/bigquery.svg", label: "BigQuery" },
 { src: "/images/stack/snowflake.svg", label: "Snowflake" },
 { src: "/images/stack/fabric.png", label: "Fabric" },
 { src: "/images/stack/power-bi.svg", label: "Power BI" },
 { src: "/images/stack/metabase.svg", label: "Metabase" },
 { label: "n8n", icon: "fa-solid fa-diagram-project", color: "#EA4B71" },
 { src: "/images/stack/hubspot.svg", label: "HubSpot" },
 { src: "/images/stack/salesforce.svg", label: "Salesforce" },
 { src: "/images/stack/postgresql.svg", label: "PostgreSQL" },
 { src: "/images/stack/python.svg", label: "Python" },
];

const faqs = [
 { q: "What does GrowMos actually do?", a: "We use data, AI, and smart ads to turn your budget into real sales and profit. GrowMos combines three pillars in one system: Online Presence & Strategy (social profiles, ads and outreach, content distribution), GTM Engineering (data collection, pipelines, and warehousing), and AI & Business Automation (24/7 WhatsApp AI agents, CRM follow-ups, and workflow automation)." },
 { q: "Who do you work with?", a: "Founders and business owners in e-commerce, D2C, retail, SaaS, and service businesses who already spend on ads and want clear answers on what is profitable. We work with teams across the Americas, Europe, and Asia." },
 { q: "Do you manage social media and content?", a: "Yes, as part of Online Presence & Strategy: profile setup, ads and outreach, and a content plan with distribution. Every post and campaign is tied back to leads and sales, not likes. Landing pages, ad creatives, tracking, and dashboards are included where the outcome needs them." },
 { q: "Which tools do you work with?", a: "Meta Ads, Google Ads, server-side GTM, Meta Conversions API, Fivetran, Airbyte, dbt, BigQuery, Snowflake, Microsoft Fabric, Power BI, Metabase, HubSpot, Salesforce, n8n, and Python. We choose tools based on your size and budget, not vendor preference." },
 { q: "How does an engagement start?", a: "With a fixed-fee discovery and profit audit of about one week. You get a written brief with your tracking gaps, unit economics, and a 90-day plan. From there we build in weekly sprints and stay on as your ongoing growth partner." },
];

type Post = { id: number; title: string; slug: string; excerpt: string; image_url: string | null; image_alt?: string | null; category: string; author: string; created_at: string; updated_at?: string | null };

const problemsSolutions = [
 {
 problem: "You spend on ads but can't see which ones make money.",
 resolution: "Data collection, a warehouse, and profit dashboards show the real return of every campaign, after costs.",
 capability: "GTM Engineering",
 icon: "fa-solid fa-database",
 href: "/services/gtm-engineering",
 tone: "violet",
 },
 {
 problem: "Your profiles don't build trust, so buyers hesitate.",
 resolution: "Credible, consistent profiles and a weekly content plan that keeps you visible.",
 capability: "Online Presence",
 icon: "fa-solid fa-bullhorn",
 href: "/services/online-presence",
 tone: "ink",
 },
 {
 problem: "Messages and leads go unanswered after hours.",
 resolution: "AI agents reply in seconds, 24/7, and your CRM follows up automatically.",
 capability: "AI Automation",
 icon: "fa-solid fa-robot",
 href: "/services/ai-automation",
 tone: "sage",
 },
 {
 problem: "You wait for customers instead of reaching them.",
 resolution: "Targeted ads and outreach sequences that start conversations with the buyers you want.",
 capability: "Ads & Outreach",
 icon: "fa-solid fa-bullseye",
 href: "/services/online-presence#ads-outreach",
 tone: "amber",
 },
];

const methodology = [
 { num: "01", title: "Discovery & Profit Audit", when: "Week 1", deliver: "We review your profiles, ad accounts, tracking, and numbers to find where budget leaks and where the quickest wins are. You get a written brief and a 90-day plan." },
 { num: "02", title: "Strategy & Roadmap", when: "Weeks 1–2", deliver: "A clear plan agreed with you: offers, channels, content, data sources, automations, and the KPIs we will be measured against." },
 { num: "03", title: "Build & Launch", when: "Weekly sprints", deliver: "Profiles, campaigns, tracking, dashboards, and AI agents go live in weekly sprints, each one tested before launch." },
 { num: "04", title: "Validate & Scale", when: "Ongoing", deliver: "Results are reconciled against real revenue. Budget is scaled only on what is proven to be profitable." },
 { num: "05", title: "Monitor & Optimize", when: "Every month", deliver: "A live dashboard, a monthly report, and a strategy meeting to review results and agree the next month's plan." },
];

// iOS system colours (light mode) used to give every service row its own identity.
const IOS_COLORS = ["#007AFF", "#34C759", "#FF9500", "#FF2D55", "#5856D6", "#30B0C7", "#AF52DE", "#00C7BE", "#FF3B30", "#32ADE6", "#A2845E"];
// Starting colour index per pillar so no two rows on the page share a colour.
const pillarColorOffsets = domains.map((_, i) => domains.slice(0, i).reduce((n, d) => n + d.modules.length, 0));

export default function HomePageClient() {
 const [posts, setPosts] = useState<Post[]>([]);

 useEffect(() => {
 fetch("/api/posts?published=true&limit=3&sort=recent").then(r => r.json()).then(d => setPosts(d.posts || [])).catch(() => {});
 }, []);

 const faqJsonLd = {
 "@context": "https://schema.org",
 "@type": "FAQPage",
 mainEntity: faqs.map((faq) => ({
 "@type": "Question",
 name: faq.q,
 acceptedAnswer: { "@type": "Answer", text: faq.a },
 })),
 };

 return (
 <main className="main">
 <script
 type="application/ld+json"
 dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
 />
 {/* Hero */}
 <section className="hero-new" id="hero">
 <div className="container">
 <div className="hero-premium">
 <div className="hero-premium__content">
 <span className="hero-new__badge"><span></span> Outcome-as-a-Service: Strategy · Data · AI</span>
 <h1 className="hero-new__title hero-new__title--outcome">We use Data, AI, and smart ads to turn your budget into <em>real sales and profit.</em></h1>
 <p className="hero-new__description">GrowMos combines Online Presence & Strategy, GTM Engineering, and AI Automation into one unified system, so you get more customers, stop wasting ad spend, and see your real net profit every day.</p>
 <div className="hero-new__actions">
 <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" className="btn btn--primary btn--lg">Book a 30-minute call <i className="fa-solid fa-arrow-right"></i></a>
 <a href="#services" className="hero-premium__secondary">Explore what we do <i className="fa-solid fa-arrow-down"></i></a>
 </div>
 <div className="hero-premium__assurance">
 <span><i className="fa-solid fa-circle-check"></i> No-obligation profit audit</span>
 <span><i className="fa-solid fa-circle-check"></i> Senior specialists from day one</span>
 <span><i className="fa-solid fa-circle-check"></i> Results measured in real revenue</span>
 </div>
 </div>
 <div className="hero-premium__visual">
 <div className="hero-platform">
 <HeroDashboardTabs />
 </div>
 </div>
 </div>
 </div>
 </section>

 {/* Trusted by */}
 <section className="trusted-section" aria-label="Companies we have worked with">
 <div className="container">
 <p className="trusted-section__label">Trusted to deliver for teams at</p>
 <div className="trusted-section__logos">
 {workedLogos.slice(0, 7).map((logo) => (
 <div className="trusted-section__logo" key={logo.file}>
 <Image src={`/images/workedlogos/${logo.file}`} alt={logo.alt} width={120} height={48} style={{objectFit:"contain"}} />
 </div>
 ))}
 </div>
 </div>
 </section>

 {/* Problems we solve */}
 <section className="problems" id="problems">
 <div className="container problems__layout">
 <header className="problems__header">
 <span className="section__badge">Problems we solve</span>
 <h2 className="problems__title">Four problems we fix on every <span className="gradient-text">first call</span>.</h2>
 <p className="problems__lede">Business owners spending real money on ads without clear answers. These are the four problems that bring them to us, and each one maps to a core pillar.</p>
 </header>

 <div className="problems-grid" aria-label="Problems we solve">
 {problemsSolutions.map((p) => (
 <article className={`problems-card problems-card--${p.tone}`} key={p.problem}>
 <Link href={p.href} className="problems-card__pillar">
 <span className="problems-card__icon" aria-hidden="true"><i className={p.icon}></i></span>
 <span className="problems-card__name">{p.capability}</span>
 <i className="fa-solid fa-arrow-right problems-card__go" aria-hidden="true"></i>
 </Link>
 <h3 className="problems-card__problem">{p.problem}</h3>
 <p className="problems-card__resolution"><i className="fa-solid fa-circle-check" aria-hidden="true"></i> <span>{p.resolution}</span></p>
 </article>
 ))}
 </div>
 </div>
 </section>

 {/* 3 Core Domains */}
 <section className="domains-section" id="services">
 <div className="container">
 <div className="section__header">
 <span className="section__badge">What we do · 3 core pillars</span>
 <h2 className="section__title">One system. Three pillars. <span className="gradient-text">Built around your profit.</span></h2>
 <p className="section__subtitle">Your online presence brings buyers in, GTM engineering proves what every channel returns, and AI makes sure no customer slips through. Each pillar works on its own and gets stronger together.</p>
 </div>
 <div className="pillar-phones">
 {domains.map((d, di) => (
 <article className={`pillar-phone pillar-phone--${d.tone}`} key={d.slug}>
 <div className="pillar-phone__device">
 <div className="pillar-phone__screen">
 <div className="pillar-phone__status" aria-hidden="true">
 <span>9:41</span>
 <span className="pillar-phone__island"></span>
 <span className="pillar-phone__sys"><i className="fa-solid fa-signal"></i><i className="fa-solid fa-wifi"></i><i className="fa-solid fa-battery-full"></i></span>
 </div>

 <div className="pillar-phone__body">
 <div className="pillar-phone__hero">
 <div className="pillar-phone__hero-top">
 <span className="pillar-phone__hero-icon" aria-hidden="true"><i className={d.icon}></i></span>
 <span className="pillar-phone__eyebrow">Pillar {d.num}</span>
 </div>
 <h3 className="pillar-phone__title"><span className="sr-only">{d.name}: </span><span aria-hidden="true">{d.shortName}</span></h3>
 <p className="pillar-phone__tagline">{d.tagline}</p>
 </div>

 <p className="pillar-phone__target"><i className="fa-solid fa-bullseye" aria-hidden="true"></i> <span>Target: {d.kpi}</span></p>

 <span className="pillar-phone__section">What&apos;s included</span>
 <ul className="pillar-phone__list">
 {d.modules.map((m, mi) => (
 <li key={m.id} style={{ ["--row" as string]: IOS_COLORS[(pillarColorOffsets[di] + mi) % IOS_COLORS.length] }}>
 <span className="pillar-phone__row-icon" aria-hidden="true"><i className={m.icon}></i></span>
 <span className="pillar-phone__row-text">{m.shortTitle}</span>
 <i className="fa-solid fa-chevron-right pillar-phone__chev" aria-hidden="true"></i>
 </li>
 ))}
 </ul>
 </div>

 <div className="pillar-phone__footer">
 <Link href={domainPath(d.slug)} className="pillar-phone__cta" aria-label={`View full details of ${d.name}`}>
 View details
 </Link>
 <span className="pillar-phone__home" aria-hidden="true"></span>
 </div>
 </div>
 </div>
 </article>
 ))}
 </div>
 <div className="domains-partner">
 <div>
 <strong>{FULL_PARTNERSHIP_OPTION}</strong>
 <p>All three pillars under one team, one roadmap, and one profit dashboard.</p>
 </div>
 <a href="#contact" className="btn btn--primary">Talk about a full partnership <i className="fa-solid fa-arrow-down"></i></a>
 </div>
 </div>
 </section>

 {/* Client outcomes */}
 <Reviews />

 {/* 5-Stage Data & AI Pipeline */}
 <DataStack />

 {/* Tech Stack: shown on a MacBook, tools as Launchpad-style app icons */}
 <section className="tech-stack mac-stage" id="tech-stack">
 <div className="container">
 <div className="section__header">
 <span className="section__badge">Our Stack</span>
 <h2 className="section__title">The Modern Data &amp; AI Stack, <span className="gradient-text">Done Right</span></h2>
 <p className="section__subtitle">Best-in-class tools for tracking, data, and automation, integrated and maintained by our team so you don&apos;t have to.</p>
 </div>
 <div className="mac" aria-label="Tools in the GrowMos stack">
 <div className="mac__lid">
 <span className="mac__notch" aria-hidden="true"></span>
 <div className="mac__screen">
 <div className="mac__menubar" aria-hidden="true">
 <span className="mac__menubar-left"><strong>GrowMos</strong><span>Tracking</span><span>Data</span><span>BI</span><span>Automation</span></span>
 <span className="mac__menubar-right"><i className="fa-solid fa-wifi"></i><i className="fa-solid fa-battery-three-quarters"></i><span>Mon 9:41</span></span>
 </div>
 <ul className="mac__apps">
 {techStack.map((t) => (
 <li key={t.label} className="mac-app">
 <span className="mac-app__icon" style={t.color ? { ["--brand" as string]: t.color } : undefined}>
 {t.src ? (
 <Image src={t.src} alt="" width={56} height={56} className="mac-app__img" />
 ) : t.mono ? (
 <span className="mac-app__mono" aria-hidden="true">{t.mono}</span>
 ) : (
 <i className={`${t.icon} mac-app__glyph`} aria-hidden="true"></i>
 )}
 </span>
 <span className="mac-app__label">{t.label}</span>
 </li>
 ))}
 </ul>
 <span className="mac__dots" aria-hidden="true"><i></i><i></i></span>
 </div>
 </div>
 <div className="mac__base" aria-hidden="true"></div>
 </div>
 </div>
 </section>

 {/* Methodology */}
 <section className="proc-section" id="methodology">
 <div className="container">
 <div className="section__header">
 <span className="section__badge">How we work</span>
 <h2 className="section__title">Our <span className="gradient-text">5-Step Methodology</span></h2>
 <p className="section__subtitle">A clear, outcome-driven process. You always know what is being built, why, and what it should return.</p>
 </div>
 <MethodSnake steps={methodology} />
 <ol className="proc-timeline">
 {methodology.map((step) => (
 <li className="proc-step" key={step.num}>
 <span className="proc-step__num" aria-hidden="true">{step.num}</span>
 <article className="proc-card">
 <div className="proc-card__head">
 <h3 className="proc-card__title"><span className="sr-only">Step {step.num}: </span>{step.title}</h3>
 <span className="proc-card__when">{step.when}</span>
 </div>
 <p className="proc-card__desc">{step.deliver}</p>
 </article>
 </li>
 ))}
 </ol>
 <div className="proc-cta">
 <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" className="btn btn--primary btn--lg">
 <i className="fa-regular fa-calendar" aria-hidden="true"></i> Book a free strategy call
 </a>
 </div>
 </div>
 </section>

 {/* Working across timezones */}
 <Timezones />

 {/* Team */}
 <Team />

 {/* Pricing */}
 <Pricing />

 {/* FAQ */}
 <section className="faq" id="faq">
 <div className="container">
 <div className="section__header">
 <span className="section__badge">Have Questions?</span>
 <h2 className="section__title">Frequently Asked Questions</h2>
 </div>
 <div className="faq__grid">
 {/*
 Native <details>/<summary>: the answer is rendered in the static HTML by
 default (good for SEO + AI crawlers), and toggled open/closed by the
 browser without React state. CSS handles the visual transition.
 */}
 {faqs.map((faq, i) => (
 <details key={i} className="faq__item">
 <summary className="faq__question">
 <span>{faq.q}</span>
 <i className="fa-solid fa-chevron-down faq__chevron" aria-hidden="true"></i>
 </summary>
 <div className="faq__answer"><p>{faq.a}</p></div>
 </details>
 ))}
 </div>
 </div>
 </section>

 {/* Blog: hidden until at least one post is published */}
 {posts.length > 0 && (
 <section className="blog" id="blog">
 <div className="container">
 <div className="blog__header">
 <h2 className="blog__title">Our Recent Blogs</h2>
 <p className="blog__subtitle">Insights, guides and industry deep-dives from the GrowMos team.</p>
 <Link href="/blog" className="blog__view-all">View All Posts <i className="fa-solid fa-arrow-right"></i></Link>
 </div>
 <div className="blog__grid">
 {posts.map((post, idx) => {
 const colors = ["pink","purple","green"];
 const color = colors[idx % 3];
 return (
 <Link key={post.id} href={`/blog/${post.slug}`} className="blog-card">
 <div className="blog-card__image">
 {post.image_url ? <img src={post.image_url} alt={post.image_alt || post.title} className="blog-card__img" /> : (
 <div className={`blog-card__placeholder blog-card__placeholder--${color}`}>
 <div className="blog-card__placeholder-badge">{post.category}</div>
 <div className="blog-card__placeholder-icon"><i className="fa-solid fa-newspaper"></i></div>
 </div>
 )}
 </div>
 <div className="blog-card__content">
 <span className={`blog-card__category blog-card__category--${color}`}>{post.category}</span>
 <h3 className="blog-card__title">{post.title}</h3>
 <p className="blog-card__excerpt">{post.excerpt}</p>
 <div className="blog-card__footer">
 <div className="blog-card__author">
 <div className="blog-card__avatar"><i className="fa-solid fa-user"></i></div>
 <div className="blog-card__author-info">
 <span className="blog-card__author-name">{post.author}</span>
 <span className="blog-card__date">{new Date(post.created_at).toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"})}</span>
 </div>
 </div>
 <span className="blog-card__read-more">Read more <i className="fa-solid fa-arrow-right"></i></span>
 </div>
 </div>
 </Link>
 );
 })}
 </div>
 </div>
 </section>
 )}

 {/* Contact */}
 <section className="contact-us" id="contact">
 <div className="contact-us__bg"><div className="contact-us__blob contact-us__blob--1"></div><div className="contact-us__blob contact-us__blob--2"></div><div className="contact-us__blob contact-us__blob--3"></div></div>
 <div className="container">
 <div className="contact-us__layout">
 <div className="contact-us__info">
 <span className="contact-us__badge"><i className="fa-solid fa-envelope-open-text"></i> Get In Touch</span>
 <h2 className="contact-us__title">Let&apos;s Turn Your Budget Into <span>Profit</span></h2>
 <ul className="contact-us__details">
 <li><span className="contact-us__detail-icon contact-us__detail-icon--whatsapp"><i className="fa-solid fa-calendar-check"></i></span><div><strong>Schedule</strong><a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer">Book a 30-minute call</a></div></li>
 </ul>
 <div className="contact-us__whatsapp-card">
 <WhatsAppContact variant="inline" title="Message us on WhatsApp" subtitle="Scan the QR with your phone, or tap the button below on mobile." />
 </div>
 <div className="contact-us__trust">
 <div className="contact-us__trust-item"><i className="fa-solid fa-shield-halved"></i><span>Your data is safe with us</span></div>
 <div className="contact-us__trust-item"><i className="fa-solid fa-bolt"></i><span>Response within 24 hours</span></div>
 <div className="contact-us__trust-item"><i className="fa-solid fa-star"></i><span>100+ projects delivered</span></div>
 </div>
 </div>
 <div className="contact-us__card">
 <ContactForm />
 </div>
 </div>
 </div>
 </section>
 </main>
 );
}
