import SectionHeading from "../../components/ui/SectionHeading";
import { homepageProjects } from "./homeProjects";
export default function FeaturedWork({ projects, onSelect }) {
  const { featured } = homepageProjects(projects);
  if (!featured.length) return null;
  return (
    <section id="featured" className="section-block wrap">
      <SectionHeading
        eyebrow="01 / SELECTED WORK"
        title={
          <>
            Ideas made tangible<span className="accent">.</span>
          </>
        }
        description="Selected projects from my portfolio. Explore the work and the ideas behind it."
      />
      <div className="selected-work-list cms-featured-list">
        {featured.map((project, index) => (
          <article className="selected-work" key={project.id}>
            <button
              className="selected-cover"
              aria-label={"View " + project.title}
              onClick={() => onSelect(project)}
            >
              {project.coverImage ? (
                <img src={project.coverImage} loading="lazy" alt="" />
              ) : (
                <span className="cover-placeholder">
                  {project.title.charAt(0)}
                </span>
              )}
              <span>{String(index + 1).padStart(2, "0")}</span>
              {project.coverImage && (
                <small className="cover-caption">Editorial cover</small>
              )}
            </button>
            <div>
              <p className="eyebrow">
                {(project.categories || []).join(" / ")}
              </p>
              <h3>{project.title}</h3>
              {project.status && (
                <span className="status-tag">{project.status}</span>
              )}
              <p className="muted">{project.summary || project.description}</p>
              <button className="text-link" onClick={() => onSelect(project)}>
                Project details <span aria-hidden="true">↗</span>
              </button>
            </div>
          </article>
        ))}
      </div>
      <a className="button button-secondary" href="#projects">
        View all projects →
      </a>
    </section>
  );
}
