import ActionButton from "@/components/ui/ActionButton";

export default function HeroSection({ greeting, name, tagline, ctaLabel, ctaHref }) {
  return (
    <section
      className="section-band stage-section hero-stage"
      id="home"
      data-sec="ultra"
      data-stage="1"
    >
      <div className="stage-pin hero-pin">
        <div className="ui-form-anchor" data-form="laptop" />
        <div className="hero-content">
          <h1 className="hero-title">
            <span>{greeting}</span> {name}
          </h1>
          <div className="hero-sub">
            <p>{tagline}</p>
            <ActionButton href={ctaHref}>{ctaLabel}</ActionButton>
          </div>
        </div>
      </div>
    </section>
  );
}
