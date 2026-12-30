import ActionButton from "@/components/ui/ActionButton";
import SectionHeading from "@/components/ui/SectionHeading";

export default function GitHubSection({
  heading,
  profileUrl,
  ctaLabel,
  totalContributions,
  activeDays,
  levels,
  months,
  weeks,
}) {
  return (
    <section className="section-band github-section" id="github" data-sec="gold">
      <div className="ui-wrap">
        <div className="github-top">
          <SectionHeading>{heading}</SectionHeading>
          <ActionButton href={profileUrl} variant="navy" external>
            {ctaLabel}
          </ActionButton>
        </div>

        <div className="ui-form-anchor" data-form="skyline" data-levels={levels}>
          <canvas data-sky="1" aria-hidden="true" />
        </div>

        <figure className="github-card" data-v="1">
          <figcaption className="github-caption">
            <span className="github-count">
              <strong>{totalContributions}</strong> contributions in the last year
            </span>
            <span className="github-legend">
              Less
              <i className="github-cell" />
              <i className="github-cell github-cell--l1" />
              <i className="github-cell github-cell--l2" />
              <i className="github-cell github-cell--l3" />
              <i className="github-cell github-cell--l4" />
              More
            </span>
          </figcaption>

          <div
            className="github-scroll"
            tabIndex={0}
            role="img"
            aria-label={`Contribution graph, one square per day from December 2025 to December 2026. Deepak contributed on ${activeDays} of 365 days.`}
          >
            <div className="github-grid-inner" aria-hidden="true">
              <div className="github-months">
                {months.map((m) => (
                  <span
                    key={m.label}
                    style={{ gridColumn: `${m.col} / span 3` }}
                  >
                    {m.label}
                  </span>
                ))}
              </div>
              <div className="github-weekdays">
                <span style={{ gridRow: 2 }}>Mon</span>
                <span style={{ gridRow: 4 }}>Wed</span>
                <span style={{ gridRow: 6 }}>Fri</span>
              </div>
              <div className="github-weeks">
                {weeks.map((week) => (
                  <div
                    className="github-week"
                    key={week.index}
                    style={{ "--c": week.index }}
                  >
                    {week.days.map((day, dayIndex) => (
                      <i
                        key={dayIndex}
                        className={
                          day.level !== "0"
                            ? `github-cell github-cell--l${day.level}`
                            : "github-cell"
                        }
                        title={day.tooltip}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </figure>
      </div>
    </section>
  );
}
