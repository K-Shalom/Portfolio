export function homepageProjects(projects = []) {
  const published = projects.filter((project) => project.published !== false);
  return {
    featured: published.filter((project) => project.featured === true),
    building: published.filter((project) => project.currentlyBuilding === true),
  };
}
