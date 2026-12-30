import SectionHeading from "@/components/ui/SectionHeading";
import StackIcon from "@/components/ui/StackIcon";

export default function TechStackSection({ heading, cards }) {
  return (
    <section
      className="section-band stage-section stack-stage"
      id="stack"
      data-sec="ultra"
      data-stage="1"
      data-steps={cards.length}
      data-dwell=".34"
    >
      <div className="stage-pin stack-pin">
        <div className="ui-form-anchor" data-form="atom" />
        <div className="ui-wrap stack-head">
          <SectionHeading>{heading}</SectionHeading>
        </div>
        <div className="ui-wrap stack-ring-box">
          <div className="stack-ring">
            {cards.map((card, index) => (
              <article
                className="stack-card"
                key={card.id}
                style={{ "--k": index }}
              >
                <div className="stack-card-top">
                  <StackIcon name={card.icon} />
                  <span className="stack-level">{card.level}</span>
                </div>
                <p className="stack-kind">{card.category}</p>
                <h3>{card.title}</h3>
                <p>{card.description}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
