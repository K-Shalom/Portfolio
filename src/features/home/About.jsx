import { education, leadership } from "../../config/professional.js";
export default function About() {
  return (
    <section id="about" className="about-editorial section-block wrap">
      <p className="eyebrow">02 / A LITTLE CONTEXT</p>
      <div>
        <h2>
          I like understanding
          <br />
          how things work.
          <br />
          <span className="muted">Then making them better.</span>
        </h2>
        <div className="about-columns">
          <p>
            I’m a final-year Advanced Diploma in Information Technology student
            at Rwanda Polytechnic — Karongi College, with completion expected in
            2027. My work moves between full-stack development, interface design
            and connected hardware.
          </p>
          <p>
            I enjoy the whole process: understanding a problem, designing a
            database, shaping an API and building an interface that makes sense.
            As a Class Representative, I also work with people—coordinating,
            communicating and solving practical problems.
          </p>
        </div>
        <dl className="profile-facts">
          <div><dt>Studying</dt><dd>{education.qualification}<span>{education.institution}</span></dd></div>
          <div><dt>Current stage</dt><dd>{education.level}<span>{education.completion}</span></dd></div>
          <div><dt>Beyond the code</dt><dd>{leadership.role}<span>{leadership.description}</span></dd></div>
        </dl>
        <a className="text-link" href="#journey">
          Follow my journey <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}
