export function filterLabEntries(projects, category = "All", query = "") {
  const search = query.trim().toLowerCase();
  return projects.filter(project => project.labEntry === true && project.published !== false &&
    (category === "All" || project.labCategory === category) &&
    (!search || [project.title, project.summary, project.description, project.labCategory,
      ...(project.tags || []), ...(project.languages || []), ...(project.lessonsLearned || []),
    ].join(" ").toLowerCase().includes(search)));
}
