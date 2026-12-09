import { homepageProjects } from "./homeProjects";
export default function CurrentlyBuilding({ projects = [], onSelect }) {
  const { building } = homepageProjects(projects);
  if (!building.length) return null;
  return (
    <section id="building" className="building-section">
      <div className="wrap section-block">
        <div className="building-heading">
          <p className="eyebrow">04 / ON MY WORKBENCH</p>
          <span className="status-tag">CURRENTLY BUILDING</span>
        </div>
        {building.map((project) => (
          <article
            className="building-grid cms-building-project"
            key={project.id}
          >
            <div>
              <h2>{project.title}</h2>
              {project.status && (
                <p className="building-lead">{project.status}</p>
              )}
              {project.role && <p className="eyebrow">{project.role}</p>}
              <p>{project.description}</p>
              <button className="text-link" onClick={() => onSelect(project)}>
                Project details ↗
              </button>
            </div>
            {project.nextSteps?.length > 0 && (
              <div className="learning-notes">
                <span className="eyebrow">NEXT STEPS & LEARNING</span>
                {project.nextSteps.map((step, index) => (
                  <article key={index}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <p>{step}</p>
                  </article>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
