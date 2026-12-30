import ActionButton from "@/components/ui/ActionButton";
import ProjectArtwork from "@/components/ui/ProjectArtwork";
import SectionHeading from "@/components/ui/SectionHeading";

export default function ProjectsSection({ heading, items }) {
  return (
    <section
      className="section-band stage-section projects-stage"
      id="projects"
      data-sec="paper"
      data-stage="1"
      data-steps={items.length}
      data-dwell=".5"
    >
      <div className="stage-pin projects-pin">
        <div className="ui-form-anchor" data-form="wave" />
        <div className="ui-wrap projects-head">
          <SectionHeading>{heading}</SectionHeading>
        </div>
        <div className="ui-wrap projects-list">
          {items.map((project, index) => (
            <article
              className="projects-item"
              key={project.id}
              style={{ "--k": index }}
            >
              <div className="projects-copy">
                <div className="projects-num">{project.number}</div>
                <h3>{project.title}</h3>
                <p className="projects-kind">{project.kind}</p>
                <p className="projects-stack">{project.stack}</p>
                <ActionButton href={project.href} variant="blue" external>
                  {project.ctaLabel}
                </ActionButton>
              </div>
              <ProjectArtwork variant={project.artwork} />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
