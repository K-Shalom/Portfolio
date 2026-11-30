import { skillGroups } from "../../data/skills";
import SectionHeading from "../../components/ui/SectionHeading";

export default function Skills() {
  return (
    <section id="skills" className="section-block wrap">
      <SectionHeading
        eyebrow="03 / MY TOOLKIT"
        title={
          <>
            Different disciplines.
            <br />
            One connected approach.
          </>
        }
        description="Practical experience, familiar tools and things I’m still exploring. Learning is part of the work."
      />
      <div className="skills-bento">
        <article className="skill-statement">
          <span className="eyebrow">PRACTICAL EXPERIENCE</span>
          <h3>
            From interface
            <br />
            to API.
            <br />
            <em>And beyond.</em>
          </h3>
          <p>
            React & Laravel · REST APIs
            <br />
            PostgreSQL & MySQL · UI/UX
            <br />
            Arduino & ESP32 prototyping
          </p>
          <a className="skill-footnote text-link" href="#projects">
            Explore practical projects ↗
          </a>
        </article>
        {skillGroups.map((group, index) => (
          <article className="skill-module" key={group.category}>
            <span className="module-number">0{index + 1}</span>
            <h3>{group.category}</h3>
            <ul>
              {group.skills.map((skill) => (
                <li key={skill.name}>{skill.name}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
