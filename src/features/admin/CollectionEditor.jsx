import ProjectContentFields from "./ProjectContentFields";
import ProjectInventory from "./ProjectInventory.jsx";
import LabStarter from "./LabStarter.jsx";
import ProjectContentReview from './ProjectContentReview.jsx';
import { useId, useState } from "react";
import { collectionFields } from "./collectionFields";
import FormField from "../../components/ui/FormField";

function Fields({ kind, values, setValues }) {
  const prefix = useId();
  return (
    <div className="cms-fields">
      {collectionFields[kind].map(([name, label, type]) => {
        const change = (event) =>
          setValues((previous) => ({
            ...previous,
            [name]:
              type === "checkbox" ? event.target.checked : event.target.value,
          }));
        const value = Array.isArray(values[name])
          ? values[name].join(", ")
          : (values[name] ?? "");
        if (type === "checkbox")
          return (
            <label
              key={name}
              htmlFor={`${prefix}-${name}`}
              className="checkbox-field"
            >
              <input
                id={`${prefix}-${name}`}
                type="checkbox"
                checked={Boolean(values[name] ?? name === "published")}
                onChange={change}
              />
              {label}
            </label>
          );
        return (
          <FormField
            key={name}
            label={label}
            value={value}
            onChange={change}
            multiline={type === "textarea"}
            rows={type === "textarea" ? 4 : undefined}
            type={type === "url" || type === "textarea" ? "text" : type}
            required={name === "title"}
            maxLength={
              type === "textarea"
                ? name === "content"
                  ? 20000
                  : 5000
                : type === "url"
                  ? 2048
                  : undefined
            }
            help={
              type === "url"
                ? "HTTP(S) URL; existing # placeholders are retained."
                : undefined
            }
          />
        );
      })}
    </div>
  );
}

export default function CollectionEditor({ kind, editor, runAction }) {
  const [pending, setPending] = useState(false);
  const perform = async (action) => {
    if (pending) return;
    setPending(true);
    try {
      await runAction(action);
    } finally {
      setPending(false);
    }
  };
  const submit = (event) => {
    event.preventDefault();
    void perform(() =>
      editor.editId ? editor.save(editor.editId, event) : editor.create(event),
    );
  };
  return (
    <div className="cms-editor">
      {kind === "projects" && <ProjectInventory editor={editor} pending={pending} />}
      {kind === "projects" && <LabStarter editor={editor} pending={pending} />}
      <form onSubmit={submit}>
        <h3>{editor.editId ? "Edit record" : "Create record"}</h3>
        <Fields
          kind={kind}
          values={editor.editId ? editor.editForm : editor.form}
          setValues={editor.editId ? editor.setEditForm : editor.setForm}
        />
        {kind === "projects" && (
          <ProjectContentFields
            values={editor.editId ? editor.editForm : editor.form}
            setValues={editor.editId ? editor.setEditForm : editor.setForm}
          />
        )}
        {kind === 'projects' && <ProjectContentReview values={editor.editId ? editor.editForm : editor.form} pending={pending} />}
        <div className="action-row">
          <button className="button button-primary" disabled={pending}>
            {pending
              ? "Saving…"
              : editor.editId
                ? "Save changes"
                : "Create record"}
          </button>
          {editor.editId && (
            <button
              className="button button-secondary"
              type="button"
              onClick={() => editor.cancel(null)}
            >
              Cancel edit
            </button>
          )}
        </div>
      </form>
      <div className="cms-records">
        <h3>Existing records ({editor.items.length})</h3>
        {editor.items.map((item) => (
          <article key={item.id}>
            <h4>{item.title}</h4>
            <p>
              {item.published === false ? "Draft" : "Published"}
              {item.featured ? " · Featured" : ""}
            </p>
            <div>
              <button
                className="text-link"
                disabled={pending}
                onClick={() => editor.edit(item)}
              >
                Edit
              </button>
              <button
                className="text-link danger"
                disabled={pending}
                onClick={() => {
                  if (
                    window.confirm(
                      `Delete “${item.title}”? This permanently removes the record.`,
                    )
                  )
                    void perform(() => editor.remove(item.id));
                }}
              >
                Delete
              </button>
            </div>
          </article>
        ))}
        {!editor.items.length && <p>No records yet.</p>}
      </div>
    </div>
  );
}
