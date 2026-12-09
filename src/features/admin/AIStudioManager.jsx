import { useEffect, useState } from "react";
import { apiRequest } from "../../services/api";
import { siteContentDefaults } from "../site-content/defaults";

const tabs = ["Overview", "Knowledge", "FAQs", "Settings", "Playground"];

export default function AIStudioManager({ onSaved }) {
  const [active, setActive] = useState("Overview");
  const [status, setStatus] = useState(null);
  const [profileRow, setProfileRow] = useState(null);
  const [draft, setDraft] = useState(structuredClone(siteContentDefaults.profile));
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [knowledge, setKnowledge] = useState([]);
  const [playground, setPlayground] = useState({ question: "", answer: "", loading: false });

  useEffect(() => {
    let activeRequest = true;
    Promise.all([
      apiRequest("/api/admin/assistant/status", { admin: true }),
      apiRequest("/api/admin/site-content", { admin: true }),
      Promise.all(["projects", "articles", "certificates", "events"].map(kind =>
        apiRequest("/api/" + kind + "?includeDrafts=true", { admin: true })
      )),
    ]).then(([nextStatus, rows, collections]) => {
      if (!activeRequest) return;
      setStatus(nextStatus);
      const row = rows.find(item => item.section === "profile");
      setProfileRow(row || null);
      setDraft({ ...structuredClone(siteContentDefaults.profile), ...(row?.document || {}) });
      setKnowledge(collections.flatMap((items, index) => items.map(item => ({
        id: item.id, title: item.title, published: item.published !== false,
        collection: ["projects", "articles", "certificates", "events"][index],
      }))).filter(item => item.title).slice(0, 100));
    }).catch(error => { if (activeRequest) setMessage(error.message || "AI Studio could not be loaded."); });
    return () => { activeRequest = false; };
  }, []);

  let faqs = [];
  try { faqs = JSON.parse(draft.assistantFaqs || "[]"); } catch { faqs = []; }
  const setFaqs = next => setDraft(previous => ({ ...previous, assistantFaqs: JSON.stringify(next) }));
  const save = async event => {
    event?.preventDefault();
    if (pending) return;
    setPending(true);
    setMessage("Saving…");
    try {
      const row = await apiRequest("/api/admin/site-content/profile", {
        admin: true, method: "PUT",
        body: { revision: profileRow?.revision || 0, content: draft },
      });
      setProfileRow(row);
      setDraft(row.document);
      setMessage("AI Studio settings saved successfully.");
      await onSaved?.();
    } catch (error) { setMessage(error.message || "Save failed. Unsaved AI Studio changes were retained."); }
    finally { setPending(false); }
  };
  const updateFaq = (id, patch) => setFaqs(faqs.map(faq => faq.id === id ? { ...faq, ...patch } : faq));
  const removeFaq = id => setFaqs(faqs.filter(faq => faq.id !== id));
  const runQuestion = async event => {
    event.preventDefault();
    if (!playground.question.trim()) return;
    setPlayground(previous => ({ ...previous, loading: true, answer: "" }));
    try {
      const response = await apiRequest("/api/assistant", {
        method: "POST", body: { message: playground.question, history: [], language: "en" },
      });
      setPlayground(previous => ({ ...previous, loading: false, answer: response.content }));
    } catch (error) { setPlayground(previous => ({ ...previous, loading: false, answer: error.message || "The assistant could not answer." })); }
  };

  return <section className="ai-studio">
    <nav className="ai-studio-tabs" aria-label="AI Studio sections">
      {tabs.map(tab => <button type="button" key={tab} aria-pressed={active === tab} onClick={() => setActive(tab)}>{tab}</button>)}
    </nav>
    {message && <p className="cms-status" role="status">{message}</p>}
    {active === "Overview" && <div className="ai-studio-grid">
      <article><span>Assistant</span><strong>{status?.enabled ? "Enabled" : "Disabled"}</strong></article>
      <article><span>Provider</span><strong>{status?.providerAvailable ? "Configured" : "Unavailable"}</strong></article>
      <article><span>Free model</span><strong>{status?.model || "Not loaded"}</strong></article>
      <article><span>Published knowledge</span><strong>{status?.publishedKnowledgeEntries ?? "—"}</strong></article>
      <article><span>Draft knowledge</span><strong>{status?.draftKnowledgeEntries ?? "—"}</strong></article>
      <article><span>Published FAQs</span><strong>{status?.faqCount ?? "—"}</strong></article>
      <article><span>Daily budget</span><strong>{status?.dailyRequestBudget ?? "—"}</strong></article>
      <article><span>Successful / failed requests</span><strong>{status?.usage ? `${status.usage.successful} / ${status.usage.failed}` : "—"}</strong></article>
    </div>}
    {active === "Knowledge" && <div>
      <h3>Published and draft knowledge</h3>
      <p>Knowledge is derived from existing published CMS projects and publications. Draft records are never sent to public visitors. PDF/DOCX extraction and a separate knowledge-import store are not enabled in this implementation.</p>
      <div className="ai-studio-table">{knowledge.map(item => <div key={item.collection + "-" + item.id}><strong>{item.title}</strong><span>{item.collection}</span><span>{item.published ? "Published" : "Draft"}</span></div>)}</div>
    </div>}
    {active === "FAQs" && <div>
      <h3>Verified FAQs</h3>
      <p>Published FAQs are checked before provider requests. Answers remain a source-grounded fallback, not a claim generated by the AI.</p>
      {faqs.map(faq => <fieldset className="ai-faq" key={faq.id}>
        <legend>FAQ {faq.id}</legend>
        <label>Question<input value={faq.question} maxLength={500} onChange={event => updateFaq(faq.id, { question: event.target.value })} /></label>
        <label>Answer<textarea rows={4} value={faq.answer} maxLength={5000} onChange={event => updateFaq(faq.id, { answer: event.target.value })} /></label>
        <label>Alternative questions (one per line)<textarea rows={3} value={(faq.alternatives || []).join("\n")} onChange={event => updateFaq(faq.id, { alternatives: event.target.value.split(/\r?\n/).map(value => value.trim()).filter(Boolean) })} /></label>
        <label>Category<input value={faq.category || "General"} maxLength={120} onChange={event => updateFaq(faq.id, { category: event.target.value })} /></label>
        <label><input type="checkbox" checked={faq.published} onChange={event => updateFaq(faq.id, { published: event.target.checked })} /> Published</label>
        <button type="button" className="text-link" onClick={() => removeFaq(faq.id)}>Delete FAQ</button>
      </fieldset>)}
      <button type="button" className="button button-secondary" onClick={() => setFaqs([...faqs, { id: "faq-" + Date.now(), question: "", answer: "", alternatives: [], category: "General", keywords: [], priority: 50, published: false }])}>Add FAQ</button>
      <button type="button" className="button button-primary" disabled={pending} onClick={save}>{pending ? "Saving…" : "Save FAQs"}</button>
    </div>}
    {active === "Settings" && <form onSubmit={save} className="ai-studio-settings">
      <label><input type="checkbox" checked={draft.assistantEnabled !== false} onChange={event => setDraft(previous => ({ ...previous, assistantEnabled: event.target.checked }))} /> Assistant enabled</label>
      {[
        ["assistantName", "Assistant name", 120],
        ["assistantWelcome", "Welcome message", 500],
        ["assistantPersonality", "Personality", 240],
        ["assistantTone", "Communication tone", 240],
        ["assistantResponseLength", "Response length", 120],
        ["assistantLanguages", "Supported languages", 240],
        ["assistantSuggestedQuestions", "Suggested questions", 5000],
        ["assistantUnrelatedResponse", "Unrelated-question response", 1000],
        ["assistantUnknownResponse", "Unknown-answer response", 1000],
        ["assistantFallbackResponse", "Provider-unavailable response", 1000],
      ].map(([name, label, max]) => <label key={name}>{label}{name.endsWith("Response") || name === "assistantWelcome" || name === "assistantSuggestedQuestions" ? <textarea rows={name === "assistantSuggestedQuestions" ? 5 : 3} value={draft[name] || ""} maxLength={max} onChange={event => setDraft(previous => ({ ...previous, [name]: event.target.value }))} /> : <input value={draft[name] || ""} maxLength={max} onChange={event => setDraft(previous => ({ ...previous, [name]: event.target.value }))} />}</label>)}
      <p>Security rules and the server-side free-model policy cannot be overridden here.</p>
      <button className="button button-primary" disabled={pending}>{pending ? "Saving…" : "Save AI settings"}</button>
    </form>}
    {active === "Playground" && <form onSubmit={runQuestion} className="ai-studio-playground">
      <label>Test question<textarea rows={3} value={playground.question} maxLength={1500} onChange={event => setPlayground(previous => ({ ...previous, question: event.target.value }))} /></label>
      <button className="button button-primary" disabled={playground.loading}>{playground.loading ? "Testing…" : "Test public assistant"}</button>
      {playground.answer && <article><h3>Response</h3><p>{playground.answer}</p></article>}
      <p>Playground behavior uses public CMS knowledge only. Draft records and private data are not retrieved.</p>
    </form>}
  </section>;
}
