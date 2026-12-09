import { useAdminCMS } from "./useAdminCMS";
import { useDialog } from "../../hooks/useDialog";
import CollectionEditor from "./CollectionEditor";
import SiteContentManager from "./site-content/SiteContentManager";
import { siteSections } from "../../../shared/siteContent.js";
import AIStudioManager from "./AIStudioManager";
export default function AdminModal({ isOpen, onClose, cms, onSiteUpdated }) {
  const model = useAdminCMS(cms);
  const dialog = useDialog(isOpen);
  if (!isOpen) return null;
  const definitions = [
    ["projects", "project", "Project"],
    ["articles", "article", "Article"],
    ["certificates", "cert", "Cert"],
    ["events", "event", "Event"],
  ];
  const editors = Object.fromEntries(
    definitions.map(([kind, prefix, label]) => {
      const singular = kind === "certificates" ? "Certificate" : label;
      return [
        kind,
        {
          items: cms[kind],
          form: model[prefix + "Form"],
          setForm: model["set" + label + "Form"],
          editId: model["editing" + label + "Id"],
          editForm: model["edit" + label + "Form"],
          setEditForm: model["setEdit" + label + "Form"],
          create: model["handleAdd" + label],
          save: model["handleUpdate" + label],
          edit: model["startEdit" + label],
          cancel: model["setEditing" + label + "Id"],
          remove: cms["delete" + singular],
        },
      ];
    }),
  );
  return (
    <dialog
      ref={dialog}
      className="cms-dialog"
      aria-labelledby="cms-heading"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="cms-shell">
        <header className="dialog-heading">
          <div>
            <p className="eyebrow">PORTFOLIO CONTENT</p>
            <h2 id="cms-heading">Content studio</h2>
          </div>
          <button
            className="icon-button"
            onClick={onClose}
            aria-label="Close CMS"
          >
            ×
          </button>
        </header>
        {model.statusMsg && (
          <p className="cms-status" role="status">
            {model.statusMsg}
          </p>
        )}
        {!model.authenticated ? (
          <div className="cms-login">
            <h3>Administrator sign-in</h3>
            <p>
              A one-time code is sent to the configured administrator email.
            </p>
            <button
              className="button button-secondary"
              onClick={model.handleRequestCode}
              disabled={model.sendingCode}
            >
              {model.sendingCode ? "Requesting…" : "Request sign-in code"}
            </button>
            {model.requestMsg && <p role="status">{model.requestMsg}</p>}
            {model.verifyError && (
              <p className="form-error" role="alert">
                {model.verifyError}
              </p>
            )}
            {model.codeRequested && (
              <form onSubmit={model.handleAuthSubmit}>
                <label>
                  Six-digit passcode
                  <input
                    aria-label="Six-digit passcode"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    required
                    value={model.passcode}
                    onChange={(event) => model.setPasscode(event.target.value)}
                  />
                </label>
                <button className="button button-primary">Sign in</button>
              </form>
            )}
          </div>
        ) : (
          <>
            <div className="cms-toolbar">
              <div
                className="filter-list"
                role="group"
                aria-label="CMS collection"
              >
                {[...definitions.map(([kind]) => kind), ...siteSections, "ai-studio"].map((kind) => (
                  <button
                    key={kind}
                    aria-pressed={model.activeTab === kind}
                    onClick={() => model.setActiveTab(kind)}
                  >
                    {kind}
                  </button>
                ))}
              </div>
              <button className="text-link" onClick={model.handleLogout}>
                Log out
              </button>
            </div>
            {model.activeTab === "ai-studio" ? <AIStudioManager onSaved={onSiteUpdated} /> : <SiteContentManager section={model.activeTab} onSaved={onSiteUpdated} />}
            {!siteSections.includes(model.activeTab) && model.activeTab !== "ai-studio" && <CollectionEditor
              key={model.activeTab}
              kind={model.activeTab}
              editor={editors[model.activeTab]}
              runAction={model.runAction}
            />}
          </>
        )}
      </div>
    </dialog>
  );
}
