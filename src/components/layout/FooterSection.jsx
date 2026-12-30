"use client";

import { useEffect, useState } from "react";
import ActionButton from "@/components/ui/ActionButton";
import SectionHeading from "@/components/ui/SectionHeading";
import { useScene } from "./PortfolioShell";

function LiveClock() {
  const [time, setTime] = useState("IST");

  useEffect(() => {
    const formatIst = () =>
      new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }).format(new Date());

    const initialTimer = window.setTimeout(() => setTime(formatIst()), 0);
    const intervalId = window.setInterval(() => setTime(formatIst()), 15000);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(intervalId);
    };
  }, []);

  return <span className="footer-clock-time">{time}</span>;
}

export default function FooterSection({ footer, navLinks }) {
  const { go } = useScene();

  const handleAnchor = (event, href) => {
    event.preventDefault();
    go(href);
  };

  return (
    <footer className="section-band footer-section" id="end" data-sec="navy">
      <div className="ui-form-anchor" data-form="crane" />
      <div className="ui-wrap">
        <SectionHeading>
          {footer.headingLines.map((line, index) => (
            <span key={line}>
              {line}
              {index < footer.headingLines.length - 1 ? <br /> : null}
            </span>
          ))}
        </SectionHeading>

        <div className="footer-mid">
          <ActionButton href="#top" onClick={(e) => handleAnchor(e, "#top")}>
            {footer.backToTopLabel}
          </ActionButton>
          <span className="footer-clock">
            {footer.cityLabel} <LiveClock />
          </span>
        </div>

        <div className="footer-end">
          <span>{footer.copyright}</span>
          <span>{footer.credits}</span>
          <nav aria-label="Footer">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleAnchor(e, link.href)}
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
