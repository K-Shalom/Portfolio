import { object, text, url, email } from "../../../security/validation.js";
import { fail } from "../../../security/controls.js";
import { profileFields, skillStatuses, siteSections } from "../../../shared/siteContent.js";
function list(value, max) {
  if (!Array.isArray(value) || value.length > max) fail(400, "Invalid content list.");
  return value;
}
function fields(value, names, required = []) {
  object(value, names);
  if (required.some(name => !Object.hasOwn(value, name))) fail(400, "Required content field missing.");
}
const optional = (value, fallback) => value === undefined ? fallback : value;
export function siteDocument(section, content) {
  if (!siteSections.includes(section)) fail(400, "Unknown content section.");
  if (section === "profile") {
    fields(content, profileFields.map(([name]) => name), ["name"]);
    return Object.fromEntries(Object.entries(content).map(([name, value]) => {
      const type = profileFields.find(([key]) => key === name)[2];
      if (name === "assistantEnabled") {
        if (typeof value !== "boolean") fail(400, "Invalid assistant enabled status.");
        return [name, value];
      }
      if (name === "assistantFaqs") {
        const raw = text(value, 20000);
        let faqs;
        try { faqs = JSON.parse(raw || "[]"); } catch { fail(400, "Assistant FAQs must be valid JSON."); }
        if (!Array.isArray(faqs) || faqs.length > 100) fail(400, "Invalid assistant FAQ list.");
        const ids = new Set();
        return [name, JSON.stringify(faqs.map(faq => {
          fields(faq, ["id", "question", "answer", "alternatives", "category", "keywords", "priority", "published"], ["id", "question", "answer"]);
          const id = text(faq.id, 128, true);
          if (ids.has(id)) fail(400, "Duplicate assistant FAQ ID.");
          ids.add(id);
          if (typeof faq.published !== "boolean") fail(400, "Invalid FAQ publication status.");
          if (!Number.isInteger(faq.priority) || faq.priority < 0 || faq.priority > 100) fail(400, "Invalid FAQ priority.");
          return {
            id, question: text(faq.question, 500, true), answer: text(faq.answer, 5000, true),
            alternatives: list(optional(faq.alternatives, []), 20).map(item => text(item, 500, true)),
            category: text(optional(faq.category, "General"), 120),
            keywords: list(optional(faq.keywords, []), 30).map(item => text(item, 120, true)),
            priority: faq.priority, published: faq.published,
          };
        }))];
      }
      return [name, type === "url" ? url(value) : type === "email" && value ? email(value) : text(value, type === "long" ? 5000 : type === "json" ? 20000 : 240, name === "name")];
    }));
  }
  if (section === "skills") {
    fields(content, ["groups"], ["groups"]);
    const categories = new Set();
    return { groups: list(content.groups, 24).map(group => {
      fields(group, ["category", "skills"], ["category", "skills"]);
      const category = text(group.category, 120, true);
      if (categories.has(category.toLowerCase())) fail(400, "Duplicate skill category.");
      categories.add(category.toLowerCase());
      const names = new Set();
      return { category, skills: list(group.skills, 100).map(skill => {
        fields(skill, ["name", "status", "aliases"], ["name", "status"]);
        if (!skillStatuses.includes(skill.status)) fail(400, "Invalid experience classification.");
        const name = text(skill.name, 120, true);
        if (names.has(name.toLowerCase())) fail(400, "Duplicate skill name.");
        names.add(name.toLowerCase());
        return { name, status: skill.status, aliases: list(optional(skill.aliases, []), 8).map(alias => text(alias, 120, true)) };
      }) };
    }) };
  }
  fields(content, ["milestones", "leadershipRole", "leadershipDescription"], ["milestones"]);
  const result = { milestones: list(content.milestones, 30).map(item => {
    fields(item, ["date", "title", "subtitle", "text", "activities"], ["date", "title"]);
    return { date: text(item.date, 120, true), title: text(item.title, 240, true), subtitle: text(optional(item.subtitle, ""), 500), text: text(optional(item.text, ""), 5000), activities: list(optional(item.activities, []), 20).map(activity => {
      fields(activity, ["title", "text"], ["title", "text"]);
      return { title: text(activity.title, 240, true), text: text(activity.text, 5000) };
    }) };
  }) };
  for (const name of ["leadershipRole", "leadershipDescription"]) if (content[name] !== undefined) result[name] = text(content[name], 5000);
  return result;
}
export function siteWrite(section, body) {
  fields(body, ["revision", "content"], ["revision", "content"]);
  if (!Number.isInteger(body.revision) || body.revision < 0 || body.revision >= 2147483647) fail(400, "Invalid content revision.");
  return { revision: body.revision, content: siteDocument(section, body.content) };
}
