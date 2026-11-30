import { useState } from "react";
import { externalProjectUrl } from "./projectModel";
function imageSource(value) {
  if (
    typeof value === "string" &&
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("\\") && !Array.from(value).some(char => char.charCodeAt(0) <= 32 || char.charCodeAt(0) === 127)
  )
    return value;
  return externalProjectUrl(value);
}
const labels = {
  screenshot: "Screenshot",
  prototype: "Hardware prototype",
  editorial: "Editorial image · not an application screenshot",
  placeholder: "Screenshot pending",
};
export default function ProjectMedia({ src, title, screenshots = [] }) {
  const [selected, setSelected] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [failed, setFailed] = useState(null);
  const cover = imageSource(src);
  const images = [
    ...(cover
      ? [
          {
            url: cover,
            title: "Project cover",
            alt: title + " — editorial cover",
            type: "editorial",
          },
        ]
      : []),
    ...screenshots.filter(
      (image) => image.type === "placeholder" || imageSource(image.url),
    ),
  ];
  if (!images.length) return null;
  const active = images[Math.min(selected, images.length - 1)];
  const placeholder = active.type === "placeholder";
  return (
    <section className="project-image-gallery" aria-label="Project imagery">
      <figure
        className={expanded ? "project-media is-expanded" : "project-media"}
      >
        {placeholder || failed === active.url ? (
          <div className="screenshot-placeholder">
            <strong>{active.title}</strong>
            <p>
              {placeholder
                ? "Authentic image not supplied yet."
                : "Image unavailable. Please try again later."}
            </p>
          </div>
        ) : (
          <button
            type="button"
            className="project-media-toggle"
            aria-expanded={expanded}
            aria-label={expanded ? "Reduce cover image" : "Expand cover image"}
            onClick={() => setExpanded((value) => !value)}
          >
            <img
              src={active.url}
              alt={active.alt || active.title}
              onError={() => setFailed(active.url)}
            />
            <span>{expanded ? "− Reduce image" : "+ Expand image"}</span>
          </button>
        )}
        <figcaption>
          <strong>{active.title}</strong> · {labels[active.type]}
          {active.caption && <p>{active.caption}</p>}
        </figcaption>
      </figure>
      {images.length > 1 && (
        <div
          className="gallery-thumbnails"
          role="group"
          aria-label="Choose project image"
        >
          {images.map((image, index) => (
            <button
              type="button"
              key={index}
              aria-pressed={index === Math.min(selected, images.length - 1)}
              onClick={() => {
                setSelected(index);
                setExpanded(false);
              }}
            >
              {image.title}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
