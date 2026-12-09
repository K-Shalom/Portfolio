import { useState } from "react";
import SectionHeading from "../../components/ui/SectionHeading";
import Modal from "../../components/ui/Modal";
import { externalUrl } from "../../utils/urls";
export default function Certificates({ certificates = [] }) {
  const [selected, setSelected] = useState(null);
  const source = selected && externalUrl(selected.credentialUrl);
  return (
    <section
      id="certificates"
      className="section-block wrap credentials-section"
    >
      <SectionHeading
        eyebrow="08 / CONTINUING TO LEARN"
        title="Credentials & learning."
        description="The existing credential collection, spanning software, databases and connected systems."
      />
      <div className="credential-gallery">
        {certificates
          .filter((item) => item.published !== false)
          .map((certificate, index) => (
            <article key={certificate.id}>
              <span className="credential-number">0{index + 1}</span>
              <div>
                <p className="eyebrow">
                  {certificate.category} · {certificate.issueDate}
                </p>
                <h3>{certificate.title}</h3>
                <p className="muted">{certificate.issuer}</p>
                <button
                  className="text-link"
                  onClick={() => setSelected(certificate)}
                >
                  Credential details ↗
                </button>
              </div>
            </article>
          ))}
      </div>
      {!certificates.length && (
        <p className="empty-state">No credential records available.</p>
      )}
      {selected && (
        <Modal title={selected.title} onClose={() => setSelected(null)}>
          {selected.coverImage && (
            <img className="detail-cover" src={selected.coverImage} alt="" />
          )}
          <dl className="credential-details">
            <dt>Issuer</dt>
            <dd>{selected.issuer}</dd>
            <dt>Issued</dt>
            <dd>{selected.issueDate}</dd>
            <dt>Credential ID</dt>
            <dd>{selected.credentialId || "Not supplied"}</dd>
            <dt>Record status</dt>
            <dd>
              {selected.verified
                ? "Marked verified in the stored record; independent evidence review is pending."
                : "Not marked verified."}
            </dd>
          </dl>
          <ul className="tag-list">
            {(selected.skills || []).map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
          {source && (
            <a
              className="text-link"
              href={source}
              target="_blank"
              rel="noreferrer"
            >
              Credential source ↗
            </a>
          )}
        </Modal>
      )}
    </section>
  );
}
