import ActionButton from "@/components/ui/ActionButton";
import SectionHeading from "@/components/ui/SectionHeading";

export default function AboutSection({ heading, bio, ctaLabel, ctaHref, portraitLabel }) {
  return (
    <section
      className="section-band stage-section about-stage"
      id="about"
      data-sec="ultra"
      data-stage="1"
    >
      <div className="stage-pin about-pin">
        <div className="ui-wrap about-grid">
          <div
            className="ui-form-anchor"
            data-form="portrait"
            role="img"
            aria-label={portraitLabel}
          />
          <div className="about-copy" data-pass="1">
            <SectionHeading>{heading}</SectionHeading>
            <p className="about-read">
              <span>{bio}</span>
            </p>
            <ActionButton href={ctaHref}>{ctaLabel}</ActionButton>
          </div>
        </div>
      </div>
    </section>
  );
}
