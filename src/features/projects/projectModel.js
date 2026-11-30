import { externalUrl } from "../../utils/urls.js";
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
          project.summary,
          project.projectType,
          ...(project.tags || []),
          ...(project.languages || []),
        ]
          .join(" ")
          .toLowerCase()
          .includes(search)),
  );
}
export { externalUrl as externalProjectUrl } from "../../utils/urls.js";

export function projectLinks(project) {
  const used = new Set();
  const clean = (items) =>
    (Array.isArray(items) ? items : []).flatMap((item) => {
      const url = externalUrl(item.url);
      if (!url || used.has(url)) return [];
      used.add(url);
      return [{ label: item.label || "Repository", url }];
    });
  const repositories = clean(project.repositories);
  if (!repositories.length && project.github) repositories.push(...clean([{label:"Repository",url:project.github}]));
  const documentation = clean(project.documentationLinks);
  const live = externalUrl(project.live);
  return {
    repositories,
    documentation,
    live: live && live !== externalUrl(project.github) && !used.has(live) ? live : null,
  };
}
