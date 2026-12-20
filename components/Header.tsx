"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { domainPath, domains } from "@/lib/domains";

const iconColor: Record<string, string> = { blue: "blue", violet: "purple", green: "green" };

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<"services" | null>(null);
  const [openSub, setOpenSub] = useState<number | null>(null);

  const closeMenu = () => {
    setMenuOpen(false);
    setOpenDropdown(null);
    setOpenSub(null);
  };

  return (
    <header className="header" id="header">
      {menuOpen && (
        <div
          className="nav__overlay"
          onClick={closeMenu}
          aria-hidden="true"
        ></div>
      )}
      <nav className="nav container">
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
            {/* Services dropdown — trigger is an anchor to /#services */}
            <li
              className={`nav__item nav__item--has-dropdown${openDropdown === "services" ? " is-open" : ""}`}
              onMouseEnter={() => setOpenDropdown("services")}
              onMouseLeave={() => { setOpenDropdown(null); setOpenSub(null); }}
            >
              <Link
                href="/#services"
                className="nav__link nav__link--dropdown"
                onClick={closeMenu}
                aria-label="Jump to the 3 core domains"
              >
                Services
                <i className="fa-solid fa-chevron-down nav__dropdown-arrow"></i>
              </Link>
              {openDropdown === "services" && (
                <div className="nav__dropdown" id="services-dropdown">
                  <div className="nav__dropdown-section">
                    <div className="nav__dropdown-section-title">3 Core Domains</div>
                    <ul className="nav__svc-list">
                      {domains.map((d, idx) => (
                        <li className="nav__svc-item" key={d.slug}>
                          <button
                            className="nav__svc-toggle"
                            type="button"
                            aria-expanded={openSub === idx}
                            onClick={() => setOpenSub(openSub === idx ? null : idx)}
                          >
                            <span className={`nav__dropdown-icon nav__dropdown-icon--${iconColor[d.tone]}`}>
                              <i className={d.icon}></i>
                            </span>
                            <span className="nav__svc-info">
                              <span className="nav__svc-name">{d.num}. {d.name}</span>
                              <span className="nav__svc-desc">{d.kpi}</span>
                            </span>
                            <i className="fa-solid fa-chevron-right nav__svc-chevron"></i>
                          </button>
                          {openSub === idx && (
                            <ul className="nav__svc-subs">
                              {d.modules.map((m) => (
                                <li key={m.id}>
                                  <Link href={`${domainPath(d.slug)}#${m.id}`} onClick={closeMenu}>
                                    <i className="fa-solid fa-circle-dot"></i> {m.title}
                                  </Link>
                                </li>
                              ))}
                              <li className="nav__svc-page-link">
                                <Link href={domainPath(d.slug)} onClick={closeMenu}>
                                  View full details <i className="fa-solid fa-arrow-right"></i>
                                </Link>
                              </li>
                            </ul>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </li>

            <li className="nav__item">
              <Link href="/about" className="nav__link" onClick={closeMenu}>
                About
              </Link>
            </li>
            <li className="nav__item">
              <Link href="/contact" className="nav__link" onClick={closeMenu}>
                Contact
              </Link>
            </li>
          </ul>

          <div
            className="nav__close"
            id="nav-close"
            onClick={closeMenu}
          >
            <i className="fa-solid fa-xmark"></i>
          </div>
        </div>

        <div className="nav__actions">
          <a
            href="https://calendly.com/hello-growmos/30min"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--primary"
          >
            Book a call
          </a>
          <div
            className="nav__toggle"
            id="nav-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <i className="fa-solid fa-bars"></i>
          </div>
        </div>
      </nav>
    </header>
  );
}
