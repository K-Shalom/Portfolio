import { siteContentDefaults } from "../site-content/defaults.js";
export default function About({ content = siteContentDefaults.profile }) {
  return (
    <section id="about" className="about-editorial section-block wrap">
      <p className="eyebrow">02 / A LITTLE CONTEXT</p>
      <div>
        <h2>
          {content.aboutHeadingOne}
          <br />
          {content.aboutHeadingTwo}
          <br />
          <span className="muted">{content.aboutHeadingThree}</span>
        </h2>
        <div className="about-columns">
          <p>
            {content.aboutIntro}
          </p>
          <p>
            {content.aboutDescription}
          </p>
        </div>
        <dl className="profile-facts">
          <div><dt>Studying</dt><dd>{content.educationQualification}<span>{content.educationInstitution}</span></dd></div>
          <div><dt>Current stage</dt><dd>{content.educationLevel}<span>{content.educationCompletion}</span></dd></div>
          <div><dt>Beyond the code</dt><dd>{content.leadershipRole}<span>{content.leadershipDescription}</span></dd></div>
        </dl>
        <a className="text-link" href="#journey">
          Follow my journey <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}
