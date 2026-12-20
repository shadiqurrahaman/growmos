import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ContactForm from "@/components/ContactForm";
import DomainPreview from "@/components/DomainPreview";
import WhatsAppContact from "@/components/WhatsAppContact";
import { JsonLd } from "@/lib/jsonld";
import { defaultOgImage, defaultOgImageAlt, pageUrl, siteName, siteUrl } from "@/lib/seo";
import {
  CALENDLY_URL,
  domainPath,
  domains,
  domainWhatsappMessage,
  getDomain,
  whatsappUrl,
} from "@/lib/domains";

// Only the 3 core domains exist; anything else under /services/ is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return domains.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const domain = getDomain(slug);
  if (!domain) return {};
  const url = pageUrl(domainPath(domain.slug));
  const title = `${domain.seo.title} | ${siteName}`;
  return {
    title: { absolute: title },
    description: domain.seo.description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName,
      title,
      description: domain.seo.description,
      url,
      images: [{ url: defaultOgImage, width: 1200, height: 630, alt: defaultOgImageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: domain.seo.description,
      images: [defaultOgImage],
    },
  };
}

export default async function DomainPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const domain = getDomain(slug);
  if (!domain) notFound();

  const url = pageUrl(domainPath(domain.slug));
  const waMessage = domainWhatsappMessage(domain);

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: domain.name,
    description: domain.cardSummary,
    url,
    serviceType: domain.name,
    provider: { "@type": "Organization", name: siteName, url: siteUrl },
    areaServed: "Worldwide",
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: domain.name,
      itemListElement: domain.modules.map((m) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: m.title, description: m.outcome },
      })),
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Services", item: pageUrl("/#services") },
      { "@type": "ListItem", position: 3, name: domain.name, item: url },
    ],
  };

  return (
    <main className={`main domain-page domain-page--${domain.tone}`}>
      <JsonLd data={[serviceJsonLd, breadcrumbJsonLd]} />

      {/* 1 + 2 · Breadcrumb and domain hero */}
      <section className="domain-hero" aria-labelledby="domain-title">
        <div className="container">
          <nav className="domain-crumbs" aria-label="Breadcrumb">
            <ol>
              <li>
                <Link href="/"><i className="fa-solid fa-arrow-left" aria-hidden="true"></i> Back to Home</Link>
              </li>
              <li><Link href="/#services">Services</Link></li>
              <li aria-current="page">{domain.name}</li>
            </ol>
          </nav>

          <div className="domain-hero__grid">
            <div className="domain-hero__content">
              <span className="domain-hero__eyebrow">
                <i className={domain.icon} aria-hidden="true"></i> {domain.num} · {domain.tagline}
              </span>
              <h1 id="domain-title" className="domain-hero__title">
                {domain.hero.headlineLead}
                <em>{domain.hero.headlineAccent}</em>
              </h1>
              <p className="domain-hero__desc">{domain.hero.description}</p>
              <div className="domain-hero__kpi">
                <span>Target KPI</span>
                <strong><i className="fa-solid fa-arrow-trend-up" aria-hidden="true"></i> {domain.kpi}</strong>
              </div>
              <div className="domain-hero__actions">
                <a href="#contact" className="btn btn--primary btn--lg">
                  {domain.hero.cta} <i className="fa-solid fa-arrow-down" aria-hidden="true"></i>
                </a>
                <a href={whatsappUrl(waMessage)} target="_blank" rel="noopener noreferrer" className="hero-premium__secondary">
                  <i className="fa-brands fa-whatsapp" aria-hidden="true"></i> Chat on WhatsApp
                </a>
              </div>
            </div>

            <aside className="domain-hero__panel" aria-label={`What ${domain.name} includes`}>
              <span className="domain-hero__panel-label">What you get</span>
              <ol className="domain-hero__modules">
                {domain.modules.map((m, i) => (
                  <li key={m.id}>
                    <a href={`#${m.id}`}>
                      <span className="domain-hero__module-num">{String(i + 1).padStart(2, "0")}</span>
                      <span>{m.title}</span>
                      <i className="fa-solid fa-arrow-down" aria-hidden="true"></i>
                    </a>
                  </li>
                ))}
              </ol>
              <span className="domain-hero__panel-label">Included automatically</span>
              <ul className="domain-chips">
                {domain.deliverables.map((d) => <li key={d}>{d}</li>)}
              </ul>
            </aside>
          </div>
        </div>
      </section>

      {/* 3 · Pain points solved */}
      <section className="domain-section domain-pains" aria-labelledby="pains-title">
        <div className="container">
          <header className="domain-section__head">
            <span className="section__badge">Problems this solves</span>
            <h2 id="pains-title" className="domain-section__title">Sound familiar?</h2>
            <p className="domain-section__lede">The problems business owners bring to us before {domain.name} is in place.</p>
          </header>
          <ul className="domain-pains__grid">
            {domain.painPoints.map((p) => (
              <li className="domain-pain" key={p.title}>
                <span className="domain-pain__icon" aria-hidden="true"><i className={p.icon}></i></span>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4 · The 4 core modules */}
      <section className="domain-section domain-modules" aria-labelledby="modules-title">
        <div className="container">
          <header className="domain-section__head">
            <span className="section__badge">How we deliver it</span>
            <h2 id="modules-title" className="domain-section__title">{domain.modules.length} modules, one outcome</h2>
            <p className="domain-section__lede">You buy the business result. Everything needed to reach it comes included.</p>
          </header>
          <div className="domain-modules__list">
            {domain.modules.map((m, i) => (
              <article className="domain-module" id={m.id} key={m.id} aria-labelledby={`${m.id}-title`}>
                <div className="domain-module__head">
                  <span className="domain-module__num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="domain-module__icon" aria-hidden="true"><i className={m.icon}></i></span>
                  <h3 id={`${m.id}-title`} className="domain-module__title">{m.title}</h3>
                </div>
                <div className="domain-module__body">
                  <div className="domain-module__outcome">
                    <span className="domain-module__label"><i className="fa-solid fa-bullseye" aria-hidden="true"></i> Business outcome</span>
                    <p>{m.outcome}</p>
                  </div>
                  <div className="domain-module__included">
                    <span className="domain-module__label"><i className="fa-solid fa-box-open" aria-hidden="true"></i> What is included automatically</span>
                    <ul>
                      {m.included.map((item) => (
                        <li key={item}><i className="fa-solid fa-circle-check" aria-hidden="true"></i> {item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                {m.proof && m.proof.length > 0 && (
                  <div className="domain-module__proof">
                    {m.proof.map((img) => (
                      <figure key={img.src}>
                        <Image src={img.src} alt={img.alt} width={640} height={400} sizes="(max-width: 960px) 100vw, 320px" />
                        {img.caption && <figcaption>{img.caption}</figcaption>}
                      </figure>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5 · Visual preview / impact proof */}
      <section className="domain-section domain-proof" aria-labelledby="proof-title">
        <div className="container">
          <header className="domain-section__head">
            <span className="section__badge">See it in action</span>
            <h2 id="proof-title" className="domain-section__title">{domain.preview.title}</h2>
            <p className="domain-section__lede">{domain.preview.subtitle}</p>
          </header>
          <DomainPreview slug={domain.slug} />
        </div>
      </section>

      {/* 6 · Contextual contact + WhatsApp CTA */}
      <section className="contact-us domain-contact" id="contact" aria-labelledby="contact-title">
        <div className="contact-us__bg"><div className="contact-us__blob contact-us__blob--1"></div><div className="contact-us__blob contact-us__blob--2"></div><div className="contact-us__blob contact-us__blob--3"></div></div>
        <div className="container">
          <div className="contact-us__layout">
            <div className="contact-us__info">
              <span className="contact-us__badge"><i className={domain.icon} aria-hidden="true"></i> {domain.name}</span>
              <h2 id="contact-title" className="contact-us__title">Let&apos;s talk about <span>{domain.shortName}</span> for your business</h2>
              <p className="domain-contact__lede">Tell us where you are today. We reply within 24 hours with a clear next step, no obligation.</p>
              <div className="contact-us__whatsapp-card">
                <WhatsAppContact
                  variant="inline"
                  message={waMessage}
                  title="Prefer WhatsApp?"
                  subtitle={`Scan the QR or tap below. Your message about ${domain.name} is pre-filled.`}
                />
              </div>
              <ul className="contact-us__details">
                <li>
                  <span className="contact-us__detail-icon contact-us__detail-icon--whatsapp"><i className="fa-solid fa-calendar-check" aria-hidden="true"></i></span>
                  <div><strong>Schedule</strong><a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer">Book a 30-minute call</a></div>
                </li>
              </ul>
            </div>
            <div className="contact-us__card">
              <ContactForm
                defaultService={domain.formOption}
                messagePlaceholder={`What would you like to improve with ${domain.name}?`}
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
