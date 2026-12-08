import { useState } from "react";
import { skillGroups as defaultSkillGroups, skillStatuses, filterSkills } from "./skillModel.js";
import SectionHeading from "../../components/ui/SectionHeading";

export default function Skills({ groups: skillGroups = defaultSkillGroups }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const groups = filterSkills(skillGroups, query, status);
  const practicalTools = [...new Set(skillGroups.flatMap(group => group.skills).filter(skill => skill.status === "Practical Experience").map(skill => skill.name))].slice(0, 8);
  const hasQuery = Boolean(query.trim());
  const availableStatuses = skillStatuses.filter(value =>
    skillGroups.some(group => group.skills.some(skill => skill.status === value)),
  );
  return (
    <section id="skills" className="section-block wrap">
      <SectionHeading
        eyebrow="03 / MY TOOLKIT"
        title={<>Different disciplines.<br />One connected approach.</>}
        description="Tools from hands-on projects and topics I’m exploring. Open a discipline to take a closer look."
      />
      <div className="skills-controls">
        <label className="form-field">
          Find a tool or discipline
          <input
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Try Laravel, networking or ESP32"
          />
        </label>
        <div className="filter-list" role="group" aria-label="Skill experience level">
          {["All", ...availableStatuses].map(value => (
            <button key={value} type="button" aria-pressed={status === value} onClick={() => setStatus(value)}>
              {value}
            </button>
          ))}
        </div>
        <p className="skills-rating-note">
          Practical Experience comes from confirmed project or attachment work.
          Currently Learning reflects ongoing study and integration. Not rated topics carry no proficiency claim.
        </p>
      </div>
      <p className="skills-results" role="status">
        {groups.length
          ? `${groups.length} ${groups.length === 1 ? "discipline" : "disciplines"} shown`
          : "No matching skills. Try another search or experience level."}
      </p>
      <div className="skills-bento">
        {status === "All" && !hasQuery && practicalTools.length > 0 && (
          <article className="skill-statement">
            <span className="eyebrow">PRACTICAL EXPERIENCE</span>
            <h3>From interface<br />to API.<br /><em>And beyond.</em></h3>
            <p>{practicalTools.join(" · ")}</p>
            <a className="skill-footnote text-link" href="#projects">Explore practical projects ↗</a>
          </article>
        )}
        {groups.map(group => (
          <details className="skill-module skill-discipline" key={group.category + status + query} open={hasQuery ? true : undefined}>
            <summary>
              <span className="module-number">{String(skillGroups.findIndex(item => item.category === group.category) + 1).padStart(2, "0")}</span>
              <h3>{group.category}</h3>
              <span className="skill-expand-label">Explore topics <span aria-hidden="true">⌄</span></span>
            </summary>
            <ul>
              {group.skills.map(skill => (
                <li key={skill.name}><span>{skill.name}</span><small>{skill.status}</small></li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </section>
  );
}
