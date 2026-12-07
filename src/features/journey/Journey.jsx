import SectionHeading from "../../components/ui/SectionHeading";
import { education, attachment, leadership } from "../../config/professional.js";
const milestones = [
  {
    date: "NOW → 2027",
    title: "Learning, building, connecting the dots.",
    subtitle: `${education.institution} · ${education.qualification}`,
    text: `${education.level}. ${education.completion}. Continuing practical software and hardware work.`,
  },
  {
    date: "MAY — JUN 2026",
    title: "Taking ideas off the screen.",
    subtitle: `${attachment.organization} · ${attachment.location}`,
    text: `${attachment.duration} of industrial attachment, ${attachment.dates}. Practical hardware and software prototyping.`,
    activities: attachment.activities,
  },
];
export default function Journey() {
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
        {milestones.map((item) => (
          <li key={item.date}>
            <span className="journey-date">{item.date}</span>
            <div>
              <h3>{item.title}</h3>
              <p className="journey-subtitle">{item.subtitle}</p>
              <p className="muted">{item.text}</p>
              {item.activities && <details className="attachment-details"><summary>Explore the practical work</summary><dl>{item.activities.map(([title, text]) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}</dl></details>}
            </div>
          </li>
        ))}
      </ol>
      <aside className="journey-leadership"><p className="eyebrow">ALONGSIDE MY STUDIES</p><h3>{leadership.role}</h3><p>{leadership.description}</p></aside>
    </section>
  );
}
