import SectionHeading from "../../components/ui/SectionHeading";
const milestones = [
  {
    date: "NOW → 2027",
    title: "Learning, building, connecting the dots.",
    subtitle: "RP Karongi College · Advanced Diploma in IT",
    text: "Final year / Year 3. Developing RP Smart Attendance as a sole-developer capstone while continuing practical software and hardware work.",
  },
  {
    date: "MAY — JUN 2026",
    title: "Taking ideas off the screen.",
    subtitle: "Tajyire Training Center · Kigali, Rwanda",
    text: "Seven-week industrial attachment, May 4–June 19. Practical work with Arduino, ESP32, RFID RC522, soil moisture sensors, relay and servo automation, SIM800L GSM/SMS, LCDs and Node.js WebSocket communication.",
  },
];
export default function Journey() {
  return (
    <section id="journey" className="section-block wrap journey-section">
      <SectionHeading
        eyebrow="05 / THE JOURNEY"
        title={
          <>
            Always a student.
            <br />
            Always building.
          </>
        }
        description="The experiences shaping how I approach technology, collaboration and practical problem-solving."
      />
      <ol className="journey-list">
        {milestones.map((item) => (
          <li key={item.date}>
            <span className="journey-date">{item.date}</span>
            <div>
              <h3>{item.title}</h3>
              <p className="journey-subtitle">{item.subtitle}</p>
              <p className="muted">{item.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
