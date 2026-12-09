import ProjectSystems from "./ProjectSystems";
const textSections = [
  ["problemStatement", "The problem"],
  ["solution", "The solution"],
  ["architecture", "System & database architecture"],
  ["contribution", "My contribution"],
  ["implementationStatus", "Current implementation status"],
  ["databaseArchitecture", "Database architecture"],
  ["multiCollegeArchitecture", "Multi-college architecture"],
  ["privacyConsiderations", "Privacy & security considerations"],
];
const listSections = [
  ["targetUsers", "Target users"],
  ["rolePermissions", "Roles & permissions"],
  ["workflow", "Workflow"],
  ["keyFeatures", "Key features"],
  ["hardwareComponents", "Hardware"],
  ["challenges", "Challenges"],
  ["lessonsLearned", "Lessons learned"],
  ["futureImprovements", "Future improvements"],
  ["nextSteps", "Next steps & learning"],
];
export default function ProjectCaseStudy({ project }) {
  return (
    <div className="project-case-content">
      {textSections.map(
        ([key, title]) =>
          project[key] && (
            <section className="case-section" key={key}>
              <h3>{title}</h3>
              {key === "architecture" ? (
                <pre className="case-architecture">{project[key]}</pre>
              ) : (
                <p className="case-prose">{project[key]}</p>
              )}
            </section>
          ),
      )}
      <ProjectSystems project={project} />
      {project.codeSnippet && <section className="case-section">
        <h3>Code excerpt{project.codeLanguage ? ` · ${project.codeLanguage}` : ""}</h3>
        <pre className="lab-code" tabIndex={0} aria-label="Read-only code excerpt"><code>{project.codeSnippet}</code></pre>
      </section>}
      {listSections.map(
        ([key, title]) =>
          project[key]?.length > 0 && (
            <section className="case-section" key={key}>
              <h3>{title}</h3>
              {key === "workflow" ? (
                <ol className="case-list case-workflow">
                  {project[key].map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ol>
              ) : (
                <ul className="case-list">
                  {project[key].map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ),
      )}
      {project.technologyGroups?.length > 0 && (
        <section className="case-section">
          <h3>Technology stack</h3>
          <div className="technology-groups">
            {project.technologyGroups.map((group, index) => (
              <div key={index}>
                <h4>{group.name}</h4>
                <ul className="tag-list">
                  {group.items.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
