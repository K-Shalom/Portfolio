import ProjectMedia from "./ProjectMedia";
import ProjectCaseStudy from "./ProjectCaseStudy";
import Modal from "../../components/ui/Modal";
import { projectLinks } from "./projectModel";
export default function ProjectDetails({ project, onClose }) {
  const links = projectLinks(project);
  return (
    <Modal title={project.title} onClose={onClose} className="case-dialog">
      <p className="eyebrow">{(project.categories || []).join(" / ")}</p>
      {project.summary && <p className="case-summary">{project.summary}</p>}
      <p className="detail-description">{project.description}</p>
      <div className="case-facts">
        {[
          ["STATUS", project.status],
          ["TYPE", project.projectType],
          ["MY ROLE", project.role],
        ].map(
          ([label, value]) =>
            value && (
              <div key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ),
        )}
      </div>
      {Number.isFinite(project.developmentProgress) && (
        <div className="case-progress">
          <label htmlFor="project-progress">
            Development progress · {project.developmentProgress}%
          </label>
          <progress
            id="project-progress"
            value={project.developmentProgress}
            max="100"
          />
        </div>
      )}
      <div className="action-row">
        {links.repositories.map((link) => (
          <a
            className="button button-secondary"
            key={link.url}
            href={link.url}
            target="_blank"
            rel="noreferrer"
          >
            {link.label} ↗
          </a>
        ))}
        {links.live && (
          <a
            className="button button-primary"
            href={links.live}
            target="_blank"
            rel="noreferrer"
          >
            Visit project ↗
          </a>
        )}
      </div>
      <ProjectMedia
        src={project.coverImage}
        screenshots={project.screenshots}
        title={project.title}
      />
      <ProjectCaseStudy project={project} />
      {(project.tags?.length > 0 || project.languages?.length > 0) && (
        <section className="case-section">
          <h3>Tools & languages</h3>
          <ul className="tag-list">
            {[
              ...new Set([
                ...(project.tags || []),
                ...(project.languages || []),
              ]),
            ].map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        </section>
      )}
      {links.documentation.length > 0 && (
        <section className="case-section">
          <h3>Documentation</h3>
          <div className="action-row">
            {links.documentation.map((link) => (
              <a
                className="text-link"
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noreferrer"
              >
                {link.label} ↗
              </a>
            ))}
          </div>
        </section>
      )}
    </Modal>
  );
}
