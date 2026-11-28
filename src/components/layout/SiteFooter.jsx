import { profile } from "../../config/profile";

export default function SiteFooter({ onOpenAdmin }) {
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
        <a className="text-link" href="#home">
          Back to top ↑
        </a>
      </div>
      <nav className="footer-links" aria-label="More portfolio sections">
        <a href="#projects">All projects</a>
        <a href="#articles">Articles</a>
        <a href="#certificates">Certifications</a>
        <a href="#events">Events</a>
        <a href={profile.github} target="_blank" rel="noreferrer">
          GitHub ↗
        </a>
        <a href={profile.linkedin} target="_blank" rel="noreferrer">
          LinkedIn ↗
        </a>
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
