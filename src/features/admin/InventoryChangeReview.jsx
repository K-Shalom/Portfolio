import { useState } from 'react';
import { inventoryChanges, applyInventoryChanges } from './projectContentReview.js';

const show = value => value === undefined || value === null || value === '' ? 'Not supplied' : typeof value === 'string' ? value : JSON.stringify(value, null, 2);
export default function InventoryChangeReview({ record, spec, pending, onApply, onCancel }) {
  const changes = inventoryChanges(record, spec);
  const [selected, setSelected] = useState(() => new Set(changes.filter(change => change.empty).map(change => change.field)));
  return <section className="inventory-change-review" aria-label="Review suggested project content">
    <h4>Review content for {record.title}</h4>
    <p>Compare the stored record with the owner-supplied scope. Existing text is unchecked by default. Select only the changes you want in the edit form. Stored data changes only after the normal Save changes action.</p>
    <p>Record ID: <code>{record.id}</code>. Publication, homepage flags, ordering, existing images and unrelated metadata stay unchanged unless you edit them explicitly.</p>
    {!changes.length && <p>No suggested differences. You can still open the existing record.</p>}
    {changes.map(change => <details key={change.field} className="content-comparison">
      <summary>{change.label} · {change.empty ? 'Missing content' : 'Existing content differs'}</summary>
      <label className="checkbox-field"><input type="checkbox" checked={selected.has(change.field)} disabled={pending} onChange={event => setSelected(previous => {
        const next = new Set(previous); if (event.target.checked) next.add(change.field); else next.delete(change.field); return next;
      })} />Use suggested {change.label.toLowerCase()}</label>
      <div className="content-comparison-columns"><div><h5>Stored content</h5><pre>{show(change.current)}</pre></div><div><h5>Owner-supplied suggestion</h5><pre>{show(change.suggested)}</pre></div></div>
    </details>)}
    <div className="action-row"><button type="button" className="button button-primary" disabled={pending} onClick={() => onApply(applyInventoryChanges(record, spec, [...selected]))}>Load reviewed content into form</button><button type="button" className="button button-secondary" disabled={pending} onClick={onCancel}>Cancel content review</button></div>
  </section>;
}
