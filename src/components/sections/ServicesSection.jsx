import SectionHeading from "@/components/ui/SectionHeading";

export default function ServicesSection({ heading, items }) {
  return (
    <section className="section-band services-section" id="services" data-sec="paper">
      <div className="ui-wrap">
        <SectionHeading>{heading}</SectionHeading>
        <div className="services-grid">
          {items.map((item) => (
            <article className="services-item" key={item.id}>
              <div className="ui-form-anchor" data-form={item.form} data-fix="1" />
              <div className="services-copy" data-v="1">
                <div className="services-num">{item.number}</div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
