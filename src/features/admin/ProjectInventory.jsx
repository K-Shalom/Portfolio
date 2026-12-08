import { useId, useState } from "react";
import { projectInventory, inventoryCandidates, inventoryDraft, fillInventoryGaps, confirmedProjectIdentities } from "./projectInventoryCatalog.js";
import InventoryChangeReview from './InventoryChangeReview.jsx';

export default function ProjectInventory({ editor, pending }) {
  const id = useId();
  const [selected, setSelected] = useState(projectInventory[0].slug);
  const [message, setMessage] = useState("");
  const [reviewing, setReviewing] = useState(null);
  const spec = projectInventory.find(item => item.slug === selected);
  const candidates = inventoryCandidates(spec, editor.items);
  const prepare = record => {
    if (!window.confirm("Replace the current unsaved form? Stored records will not change until you save.")) return;
    if (record) editor.edit(fillInventoryGaps(record, spec));
    else {
      editor.cancel(null);
      editor.setForm(inventoryDraft(spec));
    }
    setMessage(record ? "Existing record loaded. Only empty content fields were filled; review identity and all content before saving." : "Draft prepared. Review the form and save when ready; nothing has been written yet.");
  };
  return <details className="project-inventory">
    <summary>Planned project inventory · 19 owner-supplied projects</summary>
    <p>Use the supplied scope as an editable starting point. Candidates require identity confirmation; a similar name is not proof. Existing records are preserved. New entries start unpublished.</p>
    <label htmlFor={id}>Choose a planned project</label>
    <select id={id} value={selected} disabled={pending} onChange={event => { setSelected(event.target.value); setMessage(""); setReviewing(null); }}>
      {projectInventory.map(item => <option key={item.slug} value={item.slug}>{item.title}</option>)}
    </select>
    <p>{spec.description}</p>
    {candidates.length ? <>
      <p>{confirmedProjectIdentities[spec.slug] ? `Owner-confirmed identity: record ${confirmedProjectIdentities[spec.slug]}. Other matches still need identity confirmation. Existing IDs are preserved.` : "Possible existing records — confirm whether this is the same project before loading:"}</p>
      {candidates.map(record => <button type="button" className="button button-secondary" disabled={pending} key={record.id} onClick={() => prepare(record)}>Review existing: {record.title}</button>)}
      {candidates.map(record => <button type="button" className="text-link" disabled={pending} key={'compare-' + record.id} onClick={() => setReviewing(record.id)}>Compare suggested content: {record.title}</button>)}
      <p>If these are different projects, create the separate record using the normal form after confirming the distinction. No automatic merge or duplicate creation is performed.</p>
    </> : <button type="button" className="button button-secondary" disabled={pending} onClick={() => prepare(null)}>Prepare unpublished draft</button>}
    {message && <p role="status">{message}</p>}
    {reviewing && candidates.some(record => record.id === reviewing) && <InventoryChangeReview key={selected + reviewing} record={candidates.find(record => record.id === reviewing)} spec={spec} pending={pending} onCancel={() => setReviewing(null)} onApply={record => {
      if (!window.confirm('Replace the current unsaved form with the reviewed content? Nothing is saved yet.')) return;
      editor.edit(record); setReviewing(null); setMessage('Reviewed changes loaded into the edit form. Check the preview and publication state, then Save changes when ready.');
    }} />}
  </details>;
}
