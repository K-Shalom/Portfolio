import SectionHeading from "../../components/ui/SectionHeading";
export default function Events({ events = [] }) {
  return (
    <section id="events" className="section-block wrap events-section">
      <SectionHeading
        eyebrow="09 / BEYOND THE DESK"
        title="Events & activities."
        description="Existing event records and the experiences documented in this portfolio."
      />
      <div className="event-list">
        {events
          .filter((item) => item.published !== false)
          .map((event) => (
            <article key={event.id}>
              <div className="event-date">
                <span className="eyebrow">{event.category || "Event"}</span>
                <p>{event.date}</p>
              </div>
              <div>
                <h3>{event.title}</h3>
                <p className="event-role">
                  {event.role} · {event.organization}
                </p>
                <p className="muted">{event.location}</p>
                <p>{event.description}</p>
                {event.highlights?.length > 0 && (
                  <details>
                    <summary>Highlights</summary>
                    <ul>
                      {event.highlights.map((highlight, index) => (
                        <li key={index}>{highlight}</li>
                      ))}
                    </ul>
                  </details>
                )}
              </div>
              {event.coverImage && (
                <img src={event.coverImage} alt="" loading="lazy" />
              )}
            </article>
          ))}
      </div>
      {!events.length && (
        <p className="empty-state">No event records available.</p>
      )}
    </section>
  );
}
