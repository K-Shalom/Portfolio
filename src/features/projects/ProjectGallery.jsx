import { useState } from "react";
import SectionHeading from "../../components/ui/SectionHeading";
import { filterProjects } from "./projectModel";
export default function ProjectGallery({ projects, onSelect }) {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const categories = [
    "All",
    ...new Set(
      projects
        .filter((project) => project.published !== false)
        .flatMap((project) => project.categories || []),
    ),
  ];
  const visible = filterProjects(projects, category, query);
  return (
    <section id="projects" className="section-block wrap">
      <SectionHeading
        eyebrow="06 / PROJECT ARCHIVE"
        title="More things I’ve built."
        description="Explore the existing collection, from web applications to embedded experiments."
      />
      <div className="gallery-controls">
        <div className="filter-list" role="group" aria-label="Project category">
          {categories.map((item) => (
            <button
              key={item}
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <label className="search-field">
          <span className="sr-only">Search projects</span>
          <input
            type="search"
            placeholder="Find a project…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>
      <p className="gallery-count" role="status">
        {visible.length} {visible.length === 1 ? "project" : "projects"}
      </p>
      <div className="project-gallery">
        {visible.map((project) => (
          <article key={project.id} className="gallery-project">
            <button
              className="gallery-cover"
              onClick={() => onSelect(project)}
              aria-label={`View ${project.title}`}
            >
              {project.coverImage ? (
                <img src={project.coverImage} alt="" loading="lazy" />
              ) : (
                <span className="cover-placeholder">
                  {project.title.charAt(0)}
                </span>
              )}
              {project.coverImage && (
                <small className="cover-caption">Editorial cover</small>
              )}
              <span className="cover-action" aria-hidden="true">
                ↗
              </span>
            </button>
            <p className="eyebrow">{(project.categories || []).join(" / ")}</p>
            <h3>
              <button onClick={() => onSelect(project)}>{project.title}</button>
            </h3>
            <p>{project.description}</p>
            <button className="text-link" onClick={() => onSelect(project)}>
              Details ↗
            </button>
          </article>
        ))}
      </div>
      {!visible.length && (
        <div className="empty-state">
          <h3>No projects found.</h3>
          <p>Try a different category or search term.</p>
          <button
            className="text-link"
            onClick={() => {
              setQuery("");
              setCategory("All");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </section>
  );
}
