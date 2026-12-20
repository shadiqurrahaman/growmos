import Link from "next/link";
import Image from "next/image";
import { CALENDLY_URL, domainPath, domains } from "@/lib/domains";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand">
            <Link href="/" className="footer__logo">
              <Image
                src="/images/brand/growmos-logo-dark.png"
                alt="GrowMos"
                width={420}
                height={126}
                unoptimized /* pre-sized file; the optimizer's AVIF encode hangs on this logo */
                className="site-logo site-logo--footer"
              />
            </Link>
            <p className="footer__tagline">
              Online Presence & Strategy, GTM Engineering, and AI Automation in
              one system, built to turn your budget into real sales and profit.
            </p>
            <div className="footer__social" aria-label="Social links">
              <a href="mailto:hello@growmos.com?subject=Social%20channel%20request" className="footer__social-link" aria-label="LinkedIn">
                <i className="fa-brands fa-linkedin-in"></i>
              </a>
              <a href="mailto:hello@growmos.com?subject=Social%20channel%20request" className="footer__social-link" aria-label="X (Twitter)">
                <i className="fa-brands fa-x-twitter"></i>
              </a>
              <a href="mailto:hello@growmos.com?subject=Social%20channel%20request" className="footer__social-link" aria-label="Facebook">
                <i className="fa-brands fa-facebook-f"></i>
              </a>
              <a href="mailto:hello@growmos.com?subject=Social%20channel%20request" className="footer__social-link" aria-label="Instagram">
                <i className="fa-brands fa-instagram"></i>
              </a>
              <a href="mailto:hello@growmos.com?subject=Social%20channel%20request" className="footer__social-link" aria-label="YouTube">
                <i className="fa-brands fa-youtube"></i>
              </a>
            </div>
          </div>

          {domains.map((d) => (
            <div className="footer__links" key={d.slug}>
              <h4 className="footer__title">
                <Link href={domainPath(d.slug)}>{d.num}. {d.name}</Link>
              </h4>
              <ul className="footer__list">
                {d.modules.map((m) => (
                  <li key={m.id}>
                    <Link href={`${domainPath(d.slug)}#${m.id}`}>{m.shortTitle}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="footer__contact">
            <h4 className="footer__title">Company</h4>
            <ul className="footer__list footer__list--company">
              <li><Link href="/about">About Us</Link></li>
              <li><Link href="/blog">Blog</Link></li>
              <li><Link href="/contact">Contact</Link></li>
            </ul>
            <ul className="footer__contact-list">
              <li>
                <i className="fa-solid fa-envelope"></i>
                <a href="mailto:hello@growmos.com">hello@growmos.com</a>
              </li>
              <li>
                <i className="fa-solid fa-calendar-check"></i>
                <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer">Book a 30-minute call</a>
              </li>
              <li>
                <i className="fa-solid fa-location-dot"></i>
                <span>Remote-first · serving global clients</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <p className="footer__copyright">
            &copy; 2026 GrowMos. All rights reserved.
          </p>
          <div className="footer__legal">
            <Link href="/privacy-policy">Privacy Policy</Link>
            <Link href="/terms-of-service">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
