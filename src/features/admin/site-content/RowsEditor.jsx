import { useState } from "react";
export default function RowsEditor({ title, items, onChange, create, limit, children }) {
  const [expanded, setExpanded] = useState(() => new Set());
  const move = (index, delta) => {
    const next = [...items];
    [next[index], next[index + delta]] = [next[index + delta], next[index]];
    onChange(next);
  };
  return <div className="site-rows">
    {items.map((item, index) => <details className="project-editor-section" key={index} open={expanded.has(index)} onToggle={event => {
      const open = event.currentTarget.open;
      setExpanded(previous => {
        if (previous.has(index) === open) return previous;
        const next = new Set(previous);
        if (open) next.add(index); else next.delete(index);
        return next;
      });
    }}>
      <summary>{title} {index + 1}: {item.category || item.name || item.title || "New entry"}</summary>
      {expanded.has(index) && <>
      {children(item, updated => onChange(items.map((previous, i) => i === index ? updated : previous)), index)}
      <div className="action-row">
        <button type="button" className="text-link" disabled={index === 0} onClick={() => move(index, -1)}>Move up</button>
        <button type="button" className="text-link" disabled={index === items.length - 1} onClick={() => move(index, 1)}>Move down</button>
        <button type="button" className="text-link danger" onClick={() => onChange(items.filter((_, i) => i !== index))}>Remove {title.toLowerCase()}</button>
      </div>
      </>}
    </details>)}
    <button type="button" className="button button-secondary" disabled={items.length >= limit} onClick={() => { setExpanded(previous => new Set([...previous, items.length])); onChange([...items, create()]); }}>Add {title.toLowerCase()}</button>
  </div>;
}
