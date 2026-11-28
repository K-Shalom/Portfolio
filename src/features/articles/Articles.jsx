import { useState } from "react";
import SectionHeading from "../../components/ui/SectionHeading";
import Modal from "../../components/ui/Modal";
import { externalUrl } from "../../utils/urls";
export default function Articles({ articles = [] }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const visible = articles.filter(
    (item) =>
      item.published !== false &&
      [item.title, item.summary, ...(item.tags || [])]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const source = selected && externalUrl(selected.link);
  return (
    <section id="articles" className="section-block wrap journal-section">
      <SectionHeading
        eyebrow="07 / NOTES FROM THE WORK"
        title="Thinking out loud."
        description="Notes on building software, connecting hardware and learning along the way."
      />
      <label className="search-field article-search">
        <span>Search articles & topics</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Find a topic…"
        />
      </label>
      <div className="journal-layout">
        {visible.map((article, index) => (
          <article
            className={index === 0 ? "journal-lead" : "journal-story"}
            key={article.id}
          >
            {article.coverImage && (
              <img src={article.coverImage} alt="" loading="lazy" />
            )}
            <div>
              <p className="eyebrow">
                {article.date} · {article.readTime}
              </p>
              <h3>
                <button onClick={() => setSelected(article)}>
                  {article.title}
                </button>
              </h3>
              <p>{article.summary}</p>
              <button
                className="text-link"
                onClick={() => setSelected(article)}
              >
                Read article ↗
              </button>
            </div>
          </article>
        ))}
      </div>
      {!visible.length && (
        <p className="empty-state" role="status">
          No articles match this search.
        </p>
      )}
      {selected && (
        <Modal title={selected.title} onClose={() => setSelected(null)}>
          <p className="eyebrow">
            {selected.author} · {selected.date} · {selected.readTime}
          </p>
          <div className="article-body">
            {selected.content || selected.summary}
          </div>
          <ul className="tag-list">
            {(selected.tags || []).map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
          {source && (
            <a
              className="text-link"
              href={source}
              target="_blank"
              rel="noreferrer"
            >
              Original article ↗
            </a>
          )}
        </Modal>
      )}
    </section>
  );
}
