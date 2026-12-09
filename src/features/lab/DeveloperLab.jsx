import { useId, useState } from "react";
import { labCategories } from "../../../shared/labCategories.js";
import { filterLabEntries } from "./labModel.js";
import { externalUrl } from "../../utils/urls.js";
import SectionHeading from "../../components/ui/SectionHeading";

function LabImage({ image }) {
  const [failed, setFailed] = useState(false);
  const url = externalUrl(image?.url);
  return url && !failed
    ? <img src={url} alt={image.alt || image.title || "Experiment image"} loading="lazy" onError={() => setFailed(true)} />
    : <span className="lab-image-placeholder">{failed ? "Image unavailable" : "Authentic image pending"}</span>;
}

export default function DeveloperLab({ projects, onSelect }) {
  const id = useId();
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const entries = filterLabEntries(projects, category, query);
  const hasPublished = filterLabEntries(projects).length > 0;
  return <section id="lab" className="section-block lab-section">
    <div className="wrap">
      <SectionHeading eyebrow="DEVELOPER LAB" title={<>Small experiments.<br />Real understanding.</>}
        description="A place for practical notes, prototypes and lessons from networking, connected hardware and software development." />
      <div className="lab-controls">
        <label htmlFor={id + "-category"}>Explore a discipline
          <select id={id + "-category"} value={category} onChange={event => setCategory(event.target.value)}>
            <option value="All">All disciplines</option>
            {labCategories.map(value => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        <label htmlFor={id + "-search"}>Search experiments
          <input id={id + "-search"} type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Try RFID, Laravel or a lesson learned" />
        </label>
      </div>
      <p role="status" className="lab-result-count">{entries.length} published {entries.length === 1 ? "experiment" : "experiments"}</p>
      <div className="lab-experiments">
        {entries.map((entry, index) => {
          const image = entry.screenshots?.find(item => ["screenshot", "prototype"].includes(item.type) && externalUrl(item.url));
          return <article className="lab-experiment" key={entry.id}>
            <span className="lab-entry-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            <div>
              <p className="eyebrow">{entry.labCategory || "Lab note"}</p>
              <h3><button className="lab-title" onClick={() => onSelect(entry)}>{entry.title}</button></h3>
              {entry.status && <p className="lab-entry-status">{entry.status}</p>}
              <p className="lab-description">{entry.summary || entry.description}</p>
              {entry.lessonsLearned?.length > 0 && <p className="lab-lesson"><strong>Lesson learned</strong>{entry.lessonsLearned[0]}</p>}
              <button className="text-link" onClick={() => onSelect(entry)}>Explore experiment ↗</button>
            </div>
            <button className="lab-image" aria-label={`View experiment: ${entry.title}`} onClick={() => onSelect(entry)}>
              <LabImage key={image?.url || "pending"} image={image} />
              {image && <small>Developer-supplied {image.type}</small>}
            </button>
          </article>;
        })}
      </div>
      {!entries.length && <div className="lab-empty">
        <h3>{hasPublished ? "No matching experiments." : "No experiments published yet."}</h3>
        <p>{hasPublished ? "Try another discipline or search term." : "Experiment notes will appear here when they are published, with available code, images and lessons learned."}</p>
        {(category !== "All" || query) && <button className="text-link" onClick={() => { setCategory("All"); setQuery(""); }}>Clear Lab filters</button>}
      </div>}
    </div>
  </section>;
}
