export function homepageProjects(projects = []) {
  const published = projects.filter((project) => project.published !== false);
  return {
    featured: published
      .filter((project) => project.featured === true)
      .sort(
        (a, b) =>
          (Number.isInteger(a.featuredOrder) ? a.featuredOrder : Infinity) -
          (Number.isInteger(b.featuredOrder) ? b.featuredOrder : Infinity),
      ),
    building: published.filter((project) => project.currentlyBuilding === true),
  };
}
