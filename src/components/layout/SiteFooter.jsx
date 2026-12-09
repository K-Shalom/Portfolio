import { profile as defaultProfile } from "../../config/profile";
import { externalUrl } from "../../utils/urls.js";

export default function SiteFooter({ onOpenAdmin, profile = defaultProfile }) {
  return (
    <footer className="site-footer wrap">
      <div className="footer-top">
        <a className="footer-signature" href="#home">
          Shalom<span>.</span>
        </a>
        <p>
          Thoughtful software.
          <br />
          Built with purpose, in Rwanda.
        </p>
      </div>
      <nav className="footer-links" aria-label="More portfolio sections">
        <a href="#projects">All projects</a>
        <a href="#lab">Developer Lab</a>
        <a href="#articles">Articles</a>
        <a href="#certificates">Certifications</a>
        <a href="#events">Events</a>
        {externalUrl(profile.github) && <a href={externalUrl(profile.github)} target="_blank" rel="noreferrer">
          GitHub ↗
        </a>}
        {externalUrl(profile.linkedin) && <a href={externalUrl(profile.linkedin)} target="_blank" rel="noreferrer">
          LinkedIn ↗
        </a>}
      </nav>
      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} {profile.name}
        </p>
        <p>React · Node.js · A work in progress</p>
        <button
          onClick={onOpenAdmin}
          className="admin-access"
          aria-label="CMS Admin"
        >
          Admin CMS
        </button>
      </div>
    </footer>
  );
}
