import { profile } from "../../config/profile";

export default function Hero() {
  return (
    <section id="home" className="hero wrap" aria-labelledby="hero-title">
      <div className="hero-intro">
        <span className="eyebrow">SHALOM KUBWIMBABAZI / PORTFOLIO</span>
        <span className="location-label">
          Based in Rwanda <span aria-hidden="true">↗</span>
        </span>
      </div>
      <div className="hero-composition">
        <div className="hero-copy">
          <p className="hero-role">
            Full-stack development · UI/UX · Connected systems
          </p>
          <h1 id="hero-title">
            Good ideas.
            <br />
            <em>Useful software.</em>
          </h1>
          <p className="hero-description">
            I’m Shalom, a developer and final-year IT student in Rwanda. I bring
            interfaces, APIs and connected hardware together to solve practical
            problems.
          </p>
          <div className="action-row">
            <a href="#featured" className="button button-primary">
              Explore my work <span aria-hidden="true">↗</span>
            </a>
            <a href="#contact" className="button button-secondary">
              Let’s talk <span aria-hidden="true">→</span>
            </a>
          </div>
          <div className="hero-socials">
            <a href={profile.github} target="_blank" rel="noreferrer">
              GitHub ↗
            </a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer">
              LinkedIn ↗
            </a>
            <span>Software + design + connected systems</span>
          </div>
        </div>
        <aside className="hero-aside" aria-label="A little about me">
          <div className="portrait-frame">
            <span className="portrait-caption">
              DEVELOPER. DESIGNER. ALWAYS LEARNING.
            </span>
            <img
              src="/profile.jpeg"
              alt="Shalom Kubwimbabazi"
              width="480"
              height="480"
              fetchPriority="high"
            />
            <span className="portrait-index">SHALOM K. / RWANDA</span>
          </div>
          <div className="hero-note">
            <span className="eyebrow">CURRENT FOCUS</span>
            <p>
              Making attendance
              <br />
              <strong>a little smarter.</strong>
            </p>
            <a href="#building" className="text-link">
              Meet my final-year capstone <span aria-hidden="true">↗</span>
            </a>
          </div>
        </aside>
      </div>
      <div className="hero-bottom">
        <span>DESIGN WITH INTENT. BUILD WITH CARE.</span>
        <a href="#featured">SCROLL TO EXPLORE ↓</a>
      </div>
    </section>
  );
}
