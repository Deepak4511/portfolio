"use client";

import { useState } from "react";
import { useScene } from "./PortfolioShell";

export default function Navbar({ links }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { go } = useScene();

  const handleLinkClick = (event, href) => {
    event.preventDefault();
    setMenuOpen(false);
    go(href);
  };

  return (
    <header className="nav-bar" data-nav="1">
      <nav className="nav-pill" aria-label="Main">
        <button
          className="nav-menu-btn"
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
        >
          Menu
        </button>
        <div className={menuOpen ? "nav-links is-open" : "nav-links"}>
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(event) => handleLinkClick(event, link.href)}
            >
              {link.label}
            </a>
          ))}
        </div>
        <span className="nav-progress" aria-hidden="true" />
      </nav>
    </header>
  );
}
