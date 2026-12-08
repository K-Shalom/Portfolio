import { useEffect, useState } from "react";
import { apiRequest } from "../../../services/api.js";
import { siteSections } from "../../../../shared/siteContent.js";
import { siteContentDefaults } from "../../site-content/defaults.js";
import { ProfileForm, SkillsForm, JourneyForm } from "./ContentForms";
const forms = { profile: ProfileForm, skills: SkillsForm, journey: JourneyForm };

export default function SiteContentManager({ section, onSaved }) {
  const [drafts, setDrafts] = useState(() => structuredClone(siteContentDefaults));
  const [rows, setRows] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [pending, setPending] = useState(false);
  const [messages, setMessages] = useState({});
  const [loadError, setLoadError] = useState("");
  useEffect(() => {
    let active = true;
    apiRequest("/api/admin/site-content", { admin: true }).then(values => {
      if (!active) return;
      setRows(Object.fromEntries(values.map(row => [row.section, row])));
      setDrafts(Object.fromEntries(siteSections.map(key => [key, values.find(row => row.section === key)?.document || structuredClone(siteContentDefaults[key])])));
      setLoaded(true);
    }).catch(() => { if (active) setLoadError("Content could not be loaded. Confirm backend migration 002 and permissions, then reopen the CMS. Nothing was saved."); });
    return () => { active = false; };
  }, []);
  const save = async event => {
    event.preventDefault();
    if (!loaded || pending) return;
    const key = section;
    setPending(true);
    setMessages(previous => ({ ...previous, [key]: "Saving…" }));
    try {
      const row = await apiRequest("/api/admin/site-content/" + key, { admin: true, method: "PUT", body: { revision: rows[key]?.revision || 0, content: drafts[key] } });
      setRows(previous => ({ ...previous, [key]: row }));
      setDrafts(previous => ({ ...previous, [key]: row.document }));
      setMessages(previous => ({ ...previous, [key]: "Saved published content successfully." }));
      try { await onSaved?.(); } catch { setMessages(previous => ({ ...previous, [key]: "Saved successfully; public refresh could not be confirmed." })); }
    } catch (error) { setMessages(previous => ({ ...previous, [key]: error.message || "Save failed. Your unsaved form is retained." })); }
    finally { setPending(false); }
  };
  const reload = async () => {
    if (!window.confirm("Discard unsaved changes in this section and reload saved content?")) return;
    const key = section;
    setPending(true);
    try {
      const values = await apiRequest("/api/admin/site-content", { admin: true });
      const row = values.find(item => item.section === key);
      setRows(previous => ({ ...previous, [key]: row }));
      setDrafts(previous => ({ ...previous, [key]: row?.document || structuredClone(siteContentDefaults[key]) }));
      setMessages(previous => ({ ...previous, [key]: "Saved content reloaded." }));
    } catch { setMessages(previous => ({ ...previous, [key]: "Reload failed. Your form has been retained." })); }
    finally { setPending(false); }
  };
  if (!siteSections.includes(section)) return null;
  const Form = forms[section];
  return <section className="site-content-editor">
    <h3>Edit {section}</h3>
    <p>Save publishes this section immediately. Unsaved edits stay in memory while switching CMS tabs. Closing the CMS, reloading the page or signing out discards them.</p>
    {section === "profile" && <p>Public contact details do not change server email delivery settings. CV and portrait fields use hosted HTTP(S) URLs; no file upload or paid storage is required.</p>}
    {section === "skills" && <p>Classify experience honestly. Use Not rated where proficiency is unconfirmed; no percentages are used.</p>}
    {loadError ? <p role="alert">{loadError}</p> : !loaded ? <p role="status">Loading saved content…</p> : <form onSubmit={save}>
      <fieldset disabled={pending}><Form value={drafts[section]} onChange={value => setDrafts(previous => ({ ...previous, [section]: value }))} /></fieldset>
      <div className="action-row"><button className="button button-primary" disabled={pending}>{pending ? "Saving…" : "Save published " + section}</button><button className="button button-secondary" type="button" disabled={pending} onClick={reload}>Reload this section</button></div>
    </form>}
    {messages[section] && <p role="status">{messages[section]}</p>}
  </section>;
}
