import { useId, useState } from "react";
import { labStarters, labDraft, labStarterCandidates } from "../lab/labStarters.js";

export default function LabStarter({ editor, pending }) {
  const id = useId();
  const [selected, setSelected] = useState(labStarters[0].slug);
  const [message, setMessage] = useState("");
  const starter = labStarters.find(item => item.slug === selected);
  const candidates = labStarterCandidates(starter, editor.items);
  const prepare = candidate => {
    if (!window.confirm("Replace the unsaved form? Nothing is stored until you save.")) return;
    if (candidate) editor.edit({ ...candidate, labEntry: true, labCategory: candidate.labCategory || starter.labCategory });
    else { editor.cancel(null); editor.setForm(labDraft(starter)); }
    setMessage("Review the form before saving. No code or implementation results were generated.");
  };
  return <details className="project-inventory lab-starter">
    <summary>Developer Lab · attachment note starters</summary>
    <p>Use an existing project’s “Show in Developer Lab” option when documenting the same work. These starters prepare unpublished notes from confirmed attachment activities; review identity before creating a separate entry.</p>
    <label htmlFor={id}>Choose an attachment experiment</label>
    <select id={id} value={selected} disabled={pending} onChange={event => { setSelected(event.target.value); setMessage(""); }}>
      {labStarters.map(item => <option key={item.slug} value={item.slug}>{item.title}</option>)}
    </select>
    <p>{starter.description}</p>
    {candidates.length ? candidates.map(candidate => <button key={candidate.id} className="button button-secondary" type="button" disabled={pending} onClick={() => prepare(candidate)}>Review existing: {candidate.title}</button>)
      : <button className="button button-secondary" type="button" disabled={pending} onClick={() => prepare(null)}>Prepare Lab draft</button>}
    {message && <p role="status">{message}</p>}
  </details>;
}
