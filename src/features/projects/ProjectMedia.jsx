import { useState } from "react";
export default function ProjectMedia({ src, title }) {
  const [expanded, setExpanded] = useState(false);
  if (!src) return null;
  return (
    <figure
      className={expanded ? "project-media is-expanded" : "project-media"}
    >
      <button
        className="project-media-toggle"
        aria-expanded={expanded}
        aria-label={expanded ? "Reduce cover image" : "Expand cover image"}
        onClick={() => setExpanded((value) => !value)}
      >
        <img src={src} alt={title + " — editorial cover"} />
        <span>{expanded ? "− Reduce image" : "+ Expand image"}</span>
      </button>
      <figcaption>Editorial cover · not an application screenshot</figcaption>
    </figure>
  );
}
