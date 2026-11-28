import AttendanceCaseStudy from "./AttendanceCaseStudy";
import ProjectMedia from "./ProjectMedia";
import Modal from "../../components/ui/Modal";
import { externalProjectUrl } from "./projectModel";
export default function ProjectDetails({ project, onClose }) {
  const github = externalProjectUrl(project.github);
  const live = externalProjectUrl(project.live);
  return (
    <Modal title={project.title} onClose={onClose} className="case-dialog">
      <ProjectMedia src={project.coverImage} title={project.title} />
      <p className="eyebrow">{(project.categories || []).join(" / ")}</p>
      <p className="detail-description">{project.description}</p>
      {project.id === "rp-smart-attendance-preview" ? (
        <AttendanceCaseStudy />
      ) : (
        <div className="project-overview">
          <h3>Tools & technologies</h3>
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
          <div className="action-row">
            {github && (
              <a
                className="button button-secondary"
                href={github}
                target="_blank"
                rel="noreferrer"
              >
                Repository link ↗
              </a>
            )}
            {live && live !== github && (
              <a
                className="button button-primary"
                href={live}
                target="_blank"
                rel="noreferrer"
              >
                Visit project ↗
              </a>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
