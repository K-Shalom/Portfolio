import SectionHeading from "../../components/ui/SectionHeading";
import { siteContentDefaults } from "../site-content/defaults.js";
export default function Journey({ content = siteContentDefaults.journey }) {
  return (
    <section id="journey" className="section-block wrap journey-section">
      <SectionHeading
        eyebrow="05 / THE JOURNEY"
        title={
          <>
            Always a student.
            <br />
            Always building.
          </>
        }
        description="The experiences shaping how I approach technology, collaboration and practical problem-solving."
      />
      <ol className="journey-list">
        {content.milestones.map((item, index) => (
          <li key={index}>
            <span className="journey-date">{item.date}</span>
            <div>
              <h3>{item.title}</h3>
              <p className="journey-subtitle">{item.subtitle}</p>
              <p className="muted">{item.text}</p>
              {item.activities?.length > 0 && <details className="attachment-details"><summary>Explore the practical work</summary><dl>{item.activities.map(({title, text}, i) => <div key={i}><dt>{title}</dt><dd>{text}</dd></div>)}</dl></details>}
            </div>
          </li>
        ))}
      </ol>
      {(content.leadershipRole || content.leadershipDescription) && <aside className="journey-leadership"><p className="eyebrow">ALONGSIDE MY STUDIES</p><h3>{content.leadershipRole}</h3><p>{content.leadershipDescription}</p></aside>}
    </section>
  );
}
