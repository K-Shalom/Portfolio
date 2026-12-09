import { siteContentDefaults } from "../site-content/defaults.js";
import { externalUrl } from "../../utils/urls.js";

export default function Hero({ currentProject, onSelectProject, hasFeatured = true, profile = siteContentDefaults.profile }) {
  return (
    <section id="home" className="hero wrap" aria-labelledby="hero-title">
      <div className="hero-intro">
        <span className="eyebrow">{profile.name.toUpperCase()} / PORTFOLIO</span>
        <span className="location-label">
          Based in {profile.location} <span aria-hidden="true">↗</span>
        </span>
      </div>
      <div className="hero-composition">
        <div className="hero-copy">
          <p className="hero-role">
            {profile.heroRole}
          </p>
          <h1 id="hero-title">
            <span className="sr-only">{profile.name} — </span>
            {profile.heroLineOne}
            <br />
            <em>{profile.heroLineTwo}</em>
          </h1>
          <p className="hero-description">
            {profile.heroIntro}
          </p>
          <div className="action-row">
            <a href={hasFeatured ? "#featured" : "#projects"} className="button button-primary">
              Explore my work <span aria-hidden="true">↗</span>
            </a>
            <a href="#contact" className="button button-secondary">
              Let’s talk <span aria-hidden="true">→</span>
            </a>
            {externalUrl(profile.cvUrl) && <a className="text-link" href={externalUrl(profile.cvUrl)} target="_blank" rel="noreferrer">View CV ↗</a>}
          </div>
          <div className="hero-socials">
            {externalUrl(profile.github) && <a href={externalUrl(profile.github)} target="_blank" rel="noreferrer">
              GitHub ↗
            </a>}
            {externalUrl(profile.linkedin) && <a href={externalUrl(profile.linkedin)} target="_blank" rel="noreferrer">
              LinkedIn ↗
            </a>}
            <span>Software + design + connected systems</span>
          </div>
        </div>
        <aside className="hero-aside" aria-label="A little about me">
          <div className="portrait-frame">
            <span className="portrait-caption">
              {profile.role}
            </span>
            <img
              src={externalUrl(profile.portraitUrl) || "/profile.jpeg"}
              alt={profile.name}
              width="480"
              height="480"
              fetchPriority="high"
            />
            <span className="portrait-index">{profile.name} / {profile.location}</span>
          </div>
          {currentProject && (
            <div className="hero-note">
              <span className="eyebrow">CURRENT FOCUS</span>
              <p>
                <strong>{currentProject.title}</strong>
              </p>
              <button
                className="text-link"
                onClick={() => onSelectProject(currentProject)}
              >
                Explore the project <span aria-hidden="true">↗</span>
              </button>
            </div>
          )}
        </aside>
      </div>
      <div className="hero-bottom">
        <span>DESIGN WITH INTENT. BUILD WITH CARE.</span>
        <a href={hasFeatured ? "#featured" : "#projects"}>SCROLL TO EXPLORE ↓</a>
      </div>
    </section>
  );
}
