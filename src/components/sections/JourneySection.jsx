import SectionHeading from "@/components/ui/SectionHeading";

export default function JourneySection({ heading, milestones }) {
  return (
    <section
      className="section-band stage-section journey-stage"
      id="journey"
      data-sec="navy"
      data-stage="1"
      data-steps={milestones.length}
      data-dwell=".5"
    >
      <div className="stage-pin journey-pin">
        <div className="ui-form-anchor" data-form="arcade" />
        <div className="ui-wrap journey-head">
          <SectionHeading>{heading}</SectionHeading>
        </div>
        <ol className="ui-wrap journey-list">
          {milestones.map((item, index) => (
            <li
              key={`${item.year}-${item.title}`}
              className={
                item.isCurrent
                  ? "journey-card journey-card--now"
                  : "journey-card"
              }
              style={{ "--k": index }}
            >
              <div className="journey-year">{item.year}</div>
              <h3>{item.title}</h3>
              <p className="journey-org">{item.organization}</p>
              <p className="journey-date">{item.dateLabel}</p>
              {item.summary ? <p>{item.summary}</p> : null}
              {item.highlights?.length ? (
                <ul>
                  {item.highlights.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
