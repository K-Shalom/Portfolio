const scores = [
  ["Absent", 0],
  ["Check-in only", 50],
  ["Late or excused", 95],
  ["Full attendance", 100],
];
export default function AttendanceCaseStudy() {
  return (
    <div className="attendance-case">
      <div className="case-facts">
        <div>
          <span>STATUS</span>
          <strong>In progress</strong>
        </div>
        <div>
          <span>MY ROLE</span>
          <strong>Sole developer</strong>
        </div>
        <div>
          <span>CONTEXT</span>
          <strong>Final-year capstone</strong>
        </div>
      </div>
      <section className="case-section">
        <span className="eyebrow">01 / THE CHALLENGE</span>
        <h3>Attendance should be dependable.</h3>
        <p>
          Manual attendance can be slow, inconsistent and vulnerable to proxy
          attendance. It also makes cumulative course attendance and exam
          eligibility difficult to monitor.
        </p>
      </section>
      <section className="case-section">
        <span className="eyebrow">02 / THE APPROACH</span>
        <h3>One scan. A timetable-aware workflow.</h3>
        <p>
          The planned classroom workflow identifies the device and room, matches
          the current timetable slot, checks for duplicates and records check-in
          or check-out. The backend and web dashboards are working; biometric
          hardware integration remains in progress.
        </p>
        <ol className="workflow-strip">
          <li>
            <span>01</span>Fingerprint + ESP32
            <small>Integration in progress</small>
          </li>
          <li>
            <span>02</span>Laravel REST API
            <small>Room · timetable · scoring</small>
          </li>
          <li>
            <span>03</span>PostgreSQL<small>Attendance records</small>
          </li>
          <li>
            <span>04</span>React dashboards<small>Role-based views</small>
          </li>
        </ol>
      </section>
      <section className="case-section">
        <span className="eyebrow">03 / THE SCORING MODEL</span>
        <h3>More useful than present or absent.</h3>
        <div className="attendance-scores">
          {scores.map(([label, score]) => (
            <div key={label}>
              <div>
                <span>{label}</span>
                <strong>{score}%</strong>
              </div>
              <div className="score-track" aria-hidden="true">
                <span style={{ width: score + "%" }} />
              </div>
            </div>
          ))}
        </div>
        <p>
          The default exam eligibility threshold is <strong>80%</strong>{" "}
          cumulative attendance per student and course. The threshold is
          adjustable.
        </p>
      </section>
      <section className="case-section case-columns">
        <div>
          <span className="eyebrow">04 / PEOPLE & BOUNDARIES</span>
          <h3>Designed for a multi-college context.</h3>
          <p>
            Super Admin, Quality Assurance, HOD, Lecturer and Student views
            support different responsibilities. College-scoped authorization is
            part of the design. The system is intended for eight colleges; it is
            not deployed across Rwanda Polytechnic.
          </p>
        </div>
        <div>
          <span className="eyebrow">05 / MY CONTRIBUTION</span>
          <h3>From schema to interface.</h3>
          <p>
            I designed the database schema and backend API, and developed the
            role-based React frontend and dashboards. The next stage is
            integrating ESP32 devices with R307 or AS608 fingerprint sensors.
          </p>
        </div>
      </section>
      <section className="case-section">
        <span className="eyebrow">06 / RESPONSIBLE DEVELOPMENT</span>
        <h3>Biometric data deserves care.</h3>
        <p>
          Device authentication, biometric data protection, role-based
          authorization and college-level isolation require careful
          verification. These are security considerations, not independently
          verified implementation claims. Portfolio media must never expose
          student records, fingerprint templates or credentials.
        </p>
      </section>
      <aside className="case-media-note">
        <span className="eyebrow">SYSTEM SCREENSHOTS</span>
        <p>
          Authentic dashboard and hardware screenshots are not available in this
          portfolio yet. The workflow above is a system diagram, not an
          application screenshot.
        </p>
      </aside>
      <div className="action-row">
        <a
          className="button button-primary"
          href="https://github.com/K-Shalom/rp-smart-attendance"
          target="_blank"
          rel="noreferrer"
        >
          Backend repository ↗
        </a>
        <a
          className="button button-secondary"
          href="https://github.com/K-Shalom/rp-smart-attendance-frontend"
          target="_blank"
          rel="noreferrer"
        >
          Frontend repository ↗
        </a>
      </div>
    </div>
  );
}
