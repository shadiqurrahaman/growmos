"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { CALENDLY_URL, domainPath, domains } from "@/lib/domains";

const iconColor: Record<string, string> = { blue: "blue", violet: "purple", green: "green" };
const CLOSE_DELAY_MS = 200; // grace period so a wobbly pointer doesn't close the menu

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const servicesRef = useRef<HTMLLIElement | null>(null);

  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };
  // Hover only drives the menu on devices that really hover (mouse / trackpad);
  // touch devices use the click toggle instead.
  const canHover = () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (min-width: 992px)").matches;

  const onEnter = () => {
    if (!canHover()) return;
    cancelClose();
    setServicesOpen(true);
  };
  const onLeave = () => {
    if (!canHover()) return;
    cancelClose();
    closeTimer.current = setTimeout(() => setServicesOpen(false), CLOSE_DELAY_MS);
  };

  const closeMenu = () => {
    cancelClose();
    setMenuOpen(false);
    setServicesOpen(false);
  };

  // Escape closes; a click outside the Services item closes the dropdown.
  useEffect(() => {
    if (!servicesOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setServicesOpen(false);
        servicesRef.current?.querySelector<HTMLButtonElement>(".nav__link--dropdown")?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (servicesRef.current && !servicesRef.current.contains(e.target as Node)) setServicesOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [servicesOpen]);

  useEffect(() => cancelClose, []);

  return (
    <header className="header" id="header">
      {menuOpen && (
        <div
          className="nav__overlay"
          onClick={closeMenu}
          aria-hidden="true"
        ></div>
      )}
      <nav className="nav container" aria-label="Main">
        <Link href="/" className="nav__logo" onClick={closeMenu}>
          <Image
            src="/images/brand/growmos-logo-light.png"
            alt="GrowMos"
            width={420}
            height={126}
            priority
            unoptimized /* pre-sized file; the optimizer's AVIF encode hangs on this logo */
            className="site-logo"
          />
        </Link>

        <div className={`nav__menu${menuOpen ? " show-menu" : ""}`} id="nav-menu">
          <ul className="nav__list">
            <li
              ref={servicesRef}
              className={`nav__item nav__item--has-dropdown${servicesOpen ? " is-open" : ""}`}
              onMouseEnter={onEnter}
              onMouseLeave={onLeave}
            >
              <button
                type="button"
                className="nav__link nav__link--dropdown"
                aria-expanded={servicesOpen}
                aria-controls="services-dropdown"
                onClick={() => {
                  cancelClose();
                  // With a mouse, hovering already opened it: a click must not toggle it shut.
                  // On touch / small screens the click is the only way in, so it toggles.
                  setServicesOpen((o) => (canHover() ? true : !o));
                }}
              >
                Services
                <i className="fa-solid fa-chevron-down nav__dropdown-arrow" aria-hidden="true"></i>
              </button>

              <div className="nav__dropdown" id="services-dropdown">
                <div className="nav__dropdown-section">
                  <div className="nav__dropdown-section-title">3 Core Pillars</div>
                  <ul className="nav__svc-list">
                    {domains.map((d) => (
                      <li className="nav__svc-item" key={d.slug}>
                        <Link
                          href={domainPath(d.slug)}
                          className="nav__svc-toggle"
                          onClick={closeMenu}
                          tabIndex={servicesOpen ? 0 : -1}
                        >
                          <span className={`nav__dropdown-icon nav__dropdown-icon--${iconColor[d.tone]}`} aria-hidden="true">
                            <i className={d.icon}></i>
                          </span>
                          <span className="nav__svc-info">
                            <span className="nav__svc-name">{d.num}. {d.name}</span>
                            <span className="nav__svc-desc">{d.tagline}</span>
                          </span>
                          <i className="fa-solid fa-arrow-right nav__svc-chevron" aria-hidden="true"></i>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/#services"
                    className="nav__dropdown-all"
                    onClick={closeMenu}
                    tabIndex={servicesOpen ? 0 : -1}
                  >
                    Overview of all 3 pillars <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
                  </Link>
                </div>
              </div>
            </li>

            <li className="nav__item">
              <Link href="/about" className="nav__link" onClick={closeMenu}>
                About
              </Link>
            </li>
            <li className="nav__item">
              <Link href="/blog" className="nav__link" onClick={closeMenu}>
                Blog
              </Link>
            </li>
            <li className="nav__item">
              <Link href="/contact" className="nav__link" onClick={closeMenu}>
                Contact
              </Link>
            </li>
          </ul>

          <button
            type="button"
            className="nav__close"
            id="nav-close"
            aria-label="Close menu"
            onClick={closeMenu}
          >
            <i className="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </div>

        <div className="nav__actions">
          <a
            href={CALENDLY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--primary"
          >
            Book a call
          </a>
          <button
            type="button"
            className="nav__toggle"
            id="nav-toggle"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="nav-menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <i className="fa-solid fa-bars" aria-hidden="true"></i>
          </button>
        </div>
      </nav>
    </header>
  );
}
