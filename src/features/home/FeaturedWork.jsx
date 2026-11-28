import { capstone } from "../projects/capstone";
import SectionHeading from "../../components/ui/SectionHeading";

export default function FeaturedWork({ projects, onSelect }) {
  const selected = projects
    .filter((project) => project.featured && project.published !== false)
    .slice(0, 2);
  return (
    <section id="featured" className="section-block wrap">
      <SectionHeading
        eyebrow="01 / SELECTED WORK"
        title={
          <>
            Ideas made tangible<span className="accent">.</span>
          </>
        }
        description="A closer look at the systems I’m building and the problems behind them."
      />
      <article className="capstone-showcase">
        <div className="showcase-copy">
          <span className="status-tag">IN PROGRESS · FINAL-YEAR CAPSTONE</span>
          <h3>
            RP Smart
            <br />
            Attendance
          </h3>
          <p>
            Less time taking attendance.
            <br />
            More time for what matters.
          </p>
          <p className="muted">
            A timetable-aware attendance platform for Rwanda Polytechnic,
            connecting academic records with an ESP32 fingerprint workflow.
          </p>
          <button className="text-link" onClick={() => onSelect(capstone)}>
            Read the case study <span aria-hidden="true">↗</span>
          </button>
        </div>
        <div
          className="architecture-preview"
          aria-label="System concept, not an application screenshot"
        >
          <div className="architecture-caption">
            <span>SYSTEM CONCEPT</span>
            <span>IoT → API → WEB</span>
          </div>
          <div className="architecture-node hardware">
            <span>01 / INTEGRATION IN PROGRESS</span>
            <strong>Fingerprint sensor + ESP32</strong>
            <small>Planned classroom check-in & check-out</small>
          </div>
          <span className="architecture-connector" aria-hidden="true">
            ↓
          </span>
          <div className="architecture-node">
            <span>02 / WORKING SOFTWARE</span>
            <strong>Laravel API + PostgreSQL</strong>
            <small>Timetables · scoring · academic records</small>
          </div>
          <span className="architecture-connector" aria-hidden="true">
            ↓
          </span>
          <div className="architecture-node">
            <span>03 / WORKING SOFTWARE</span>
            <strong>React dashboards</strong>
            <small>Role-based views for academic teams & students</small>
          </div>
          <p>Software working · Hardware integration next</p>
        </div>
      </article>
      <div className="selected-work-list">
        {selected.map((project, index) => (
          <article className="selected-work" key={project.id}>
            <div className="selected-cover">
              {project.coverImage && (
                <img src={project.coverImage} loading="lazy" alt="" />
              )}
              <span>0{index + 2}</span>
              <small className="cover-caption">Editorial cover</small>
            </div>
            <div>
              <p className="eyebrow">
                {(project.categories || ["Software"]).join(" / ")}
              </p>
              <h3>{project.title}</h3>
              <p className="muted">{project.description}</p>
              <button className="text-link" onClick={() => onSelect(project)}>
                Project details <span aria-hidden="true">↗</span>
              </button>
            </div>
          </article>
        ))}
      </div>
      <a className="button button-secondary" href="#projects">
        View the complete project archive <span aria-hidden="true">→</span>
      </a>
    </section>
  );
}
