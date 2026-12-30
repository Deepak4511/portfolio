"use client";

import { useEffect, useRef, useState } from "react";
import ActionButton from "@/components/ui/ActionButton";
import SectionHeading from "@/components/ui/SectionHeading";
import { useScene } from "@/components/layout/PortfolioShell";

export default function ContactSection({ contact, services }) {
  const [copied, setCopied] = useState(false);
  const [formNote, setFormNote] = useState("");
  const copyTimerRef = useRef(0);
  const mailTimerRef = useRef(0);
  const { fly } = useScene();

  useEffect(() => {
    return () => {
      window.clearTimeout(copyTimerRef.current);
      window.clearTimeout(mailTimerRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const fields = event.target.elements;
    fly();

    const body = `${fields.brief.value}\n\nService: ${fields.service.value}\nBudget: ${fields.budget.value}\n\n${fields.name.value}\n${fields.email.value}`;
    setFormNote(contact.statusNotice);

    window.clearTimeout(mailTimerRef.current);
    mailTimerRef.current = window.setTimeout(() => {
      window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(
        `Project enquiry from ${fields.name.value}`
      )}&body=${encodeURIComponent(body)}`;
    }, 900);
  };

  return (
    <section className="section-band contact-section" id="contact" data-sec="paper">
      <div className="ui-wrap">
        <div className="contact-top">
          <div className="contact-head-copy">
            <SectionHeading>{contact.heading}</SectionHeading>
            <p className="ui-lead" style={{ maxWidth: "27em" }}>
              {contact.lead}
            </p>
          </div>
          <div className="ui-form-anchor" data-form="plane" />
        </div>

        <div className="contact-grid">
          <div className="contact-info">
            <h3>{contact.subheading}</h3>
            <div>
              <div className="contact-row">
                <a className="contact-link" href={`mailto:${contact.email}`}>
                  {contact.email}
                </a>
                <button
                  className="ui-ghost"
                  type="button"
                  onClick={handleCopyEmail}
                >
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
              <a className="contact-link" href={contact.phoneHref}>
                {contact.phone}
              </a>
            </div>
            <p>
              {contact.location}
              <br />
              {contact.responseTime}
            </p>
            <div className="contact-socials">
              {contact.socials.map((item) => (
                <a
                  key={item.label}
                  className="ui-ghost"
                  href={item.href}
                  {...(item.external
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>

          <form className="contact-form" onSubmit={handleSubmit}>
            <div>
              <label className="ui-label" htmlFor="f-name">
                Your name
              </label>
              <input
                id="f-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                className="ui-input"
                placeholder="Your full name"
              />
            </div>

            <div>
              <label className="ui-label" htmlFor="f-mail">
                Email address
              </label>
              <input
                id="f-mail"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="ui-input"
                placeholder="name@company.com"
              />
            </div>

            <div>
              <label className="ui-label" htmlFor="f-serv">
                Primary service
              </label>
              <select id="f-serv" name="service" className="ui-select">
                {services.map((service) => (
                  <option key={service.id} value={service.title}>
                    {service.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="ui-label" htmlFor="f-bud">
                Estimated budget
              </label>
              <select
                id="f-bud"
                name="budget"
                defaultValue={contact.defaultBudget}
                className="ui-select"
              >
                {contact.budgetOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="contact-form-wide">
              <label className="ui-label" htmlFor="f-msg">
                Project brief &amp; scope
              </label>
              <textarea
                id="f-msg"
                name="brief"
                required
                className="ui-textarea"
                placeholder="Goals, timelines, and visual references"
              />
            </div>

            <div className="contact-form-actions">
              <ActionButton
                type="submit"
                variant="blue"
                style={{ minWidth: "220px" }}
              >
                {contact.submitLabel}
              </ActionButton>
              <span role="status" className="text-[#434A78]">
                {formNote}
              </span>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
