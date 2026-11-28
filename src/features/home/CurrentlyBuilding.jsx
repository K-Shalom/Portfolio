import { profile } from "../../config/profile";

export default function CurrentlyBuilding() {
  return (
    <section id="building" className="building-section">
      <div className="wrap section-block">
        <div className="building-heading">
          <p className="eyebrow">04 / ON MY WORKBENCH</p>
          <span className="status-tag">BUILDING & LEARNING</span>
        </div>
        <div className="building-grid">
          <div>
            <h2>
              Bringing software
              <br />
              into the <em>real world.</em>
            </h2>
            <p className="building-lead">RP Smart Attendance</p>
            <p>
              I’m the sole developer of this final-year capstone. The backend
              and web dashboards are working; integrating the ESP32 fingerprint
              hardware is the next development stage.
            </p>
            <p className="muted">
              Designed for a multi-college context. Not deployed across Rwanda
              Polytechnic, and hardware integration is not yet complete.
            </p>
            <div className="action-row">
              <a
                className="text-link"
                href="https://github.com/K-Shalom/rp-smart-attendance"
                target="_blank"
                rel="noreferrer"
              >
                Backend repository ↗
              </a>
              <a
                className="text-link"
                href="https://github.com/K-Shalom/rp-smart-attendance-frontend"
                target="_blank"
                rel="noreferrer"
              >
                Frontend repository ↗
              </a>
            </div>
          </div>
          <div className="learning-notes">
            <span className="eyebrow">CURRENTLY EXPLORING</span>
            <article>
              <span>01</span>
              <div>
                <h3>Connected hardware</h3>
                <p>
                  ESP32 integration, fingerprint sensors and dependable
                  device-to-API communication.
                </p>
              </div>
            </article>
            <article>
              <span>02</span>
              <div>
                <h3>Systems that respect boundaries</h3>
                <p>
                  College-scoped access, role-based workflows and responsible
                  biometric data handling.
                </p>
              </div>
            </article>
            <a
              className="text-link"
              href={profile.github}
              target="_blank"
              rel="noreferrer"
            >
              Follow the work on GitHub ↗
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
