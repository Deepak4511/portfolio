import SectionHeading from "@/components/ui/SectionHeading";

export default function TestimonialsSection({ heading, lead, items }) {
  return (
    <section
      className="section-band testimonials-section"
      id="testimonials"
      data-sec="ultra"
    >
      <div className="ui-wrap">
        <div className="testimonials-top">
          <div className="testimonials-head-copy">
            <SectionHeading>{heading}</SectionHeading>
            <p className="ui-lead">{lead}</p>
          </div>
          <div className="ui-form-anchor" data-form="quotes" />
        </div>

        <div className="testimonials-grid">
          {items.map((item, index) => (
            <figure
              className="testimonials-card"
              key={item.name}
              data-v="1"
              style={{ "--k": index }}
            >
              <blockquote>{item.quote}</blockquote>
              <figcaption>
                <span className="testimonials-avatar" aria-hidden="true">
                  {item.initials}
                </span>
                <span>
                  <strong>{item.name}</strong>
                  {item.role}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
