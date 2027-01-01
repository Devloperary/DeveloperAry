"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { SITE, SITE_MONOGRAM } from "@/config/site";
import { useActiveSection } from "@/lib/useActiveSection";

const links = [
  ["Work", "work"],
  ["Stack", "stack"],
  ["Journey", "journey"],
  ["About", "about"],
  ["Contact", "contact"],
] as const;

export function MobileBar() {
  const home = usePathname() === "/" ? "" : "/";
  const active = useActiveSection();
  const [menuOpen, setMenuOpen] = useState(false);
  const activeName = links.find(([, id]) => id === active)?.[0] ?? "Home";

  return (
    <div className="mobile-navigation">
      {menuOpen && (
        <nav className="mobile-menu-panel" aria-label="Mobile navigation">
          {links.map(([label, id]) => (
            <a key={id} href={`${home}#${id}`} className={active === id ? "active" : ""} onClick={() => requestAnimationFrame(() => setMenuOpen(false))}>{label}</a>
          ))}
          <a className="mobile-menu-resume" href={SITE.resume} download>Résumé ↓</a>
        </nav>
      )}
      <nav className="mobile-bar" aria-label="Mobile navigation">
        <a href={`${home}#top`} className="mobile-logo">{SITE_MONOGRAM}</a>
        <span className="mobile-active-name label">{activeName}</span>
        {links.map(([label, id]) => (
          <a key={id} href={`${home}#${id}`} className={`mobile-wide-link ${active === id ? "active" : ""}`}>{label}</a>
        ))}
        <button
          type="button"
          className="mobile-menu-toggle"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
        <a className="mobile-resume" href={SITE.resume} download>Résumé ↓</a>
      </nav>
    </div>
  );
}
