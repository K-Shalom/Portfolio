// All diagrams and scores come from the saved CMS record, never the project name.
export default function ProjectSystems({ project }) {
  const nodes = project.architectureNodes || [];
  const rules = project.scoringRules || [];
  const threshold = project.eligibilityThreshold;
  return <>
    {nodes.length > 0 && <section className="case-section case-system">
      <p className="eyebrow">FROM INPUT TO INTERFACE</p>
      <h3>System architecture</h3>
      <p className="case-system-note">Implementation states reflect the project record. Planned components are not evidence of a deployed system.</p>
      <ol className="case-system-flow">
        {nodes.map((node, index) => <li key={index} className={node.status === "Working software" ? "system-working" : "system-pending"}>
          <span className="system-sequence" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
          <div><span className="system-state">{node.status}</span><h4>{node.title}</h4>{node.detail && <p>{node.detail}</p>}</div>
        </li>)}
      </ol>
    </section>}
    {(rules.length > 0 || Number.isFinite(threshold)) && <section className="case-section case-scoring">
      <p className="eyebrow">HOW THE MODEL WORKS</p>
      <h3>Attendance scoring model</h3>
      <ul className="case-score-list">
        {rules.map((rule, index) => <li key={index}>
          <div className="score-heading"><h4>{rule.label}</h4><strong>{rule.score}%</strong></div>
          <meter min="0" max="100" value={rule.score} aria-label={`${rule.label}: ${rule.score}%`} />
          {rule.detail && <p>{rule.detail}</p>}
        </li>)}
      </ul>
      {Number.isFinite(threshold) && <p className="eligibility-note"><strong>{threshold}% eligibility threshold</strong><span>The project’s configured default for cumulative course attendance. The threshold is adjustable in the attendance system; this case study does not calculate any student’s eligibility.</span></p>}
    </section>}
  </>;
}
