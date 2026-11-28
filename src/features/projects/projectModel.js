export function filterProjects(projects, category, query) {
  const search = query.trim().toLowerCase();
  return projects.filter(
    (project) =>
      project.published !== false &&
      (category === "All" || (project.categories || []).includes(category)) &&
      (!search ||
        [
          project.title,
          project.description,
          ...(project.tags || []),
          ...(project.languages || []),
        ]
          .join(" ")
          .toLowerCase()
          .includes(search)),
  );
}
export { externalUrl as externalProjectUrl } from "../../utils/urls.js";
