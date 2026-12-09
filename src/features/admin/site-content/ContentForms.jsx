import { useId, useState } from "react";
import { profileFields, skillStatuses } from "../../../../shared/siteContent.js";
import FormField from "../../../components/ui/FormField";
import RowsEditor from "./RowsEditor";

export function ProfileForm({ value, onChange }) {
  return <div className="cms-fields">
    {profileFields.map(([name, label, type]) => type === "boolean"
      ? <div className="form-field" key={name}><label><input type="checkbox" checked={value[name] !== false} onChange={event => onChange({ ...value, [name]: event.target.checked })} /> {label}</label></div>
      : <FormField key={name} label={label} type={type === "url" || type === "email" ? type : "text"} multiline={type === "long"} rows={4} value={name === "assistantFaqs" ? (value[name] || "[]") : (value[name] || "")} required={name === "name"} maxLength={type === "long" ? 5000 : type === "url" ? 2048 : type === "email" ? 254 : name === "assistantFaqs" ? 20000 : 240} onChange={event => onChange({ ...value, [name]: event.target.value })} />)}
  </div>;
}
function ExperienceField({ value, onChange }) {
  const id = useId();
  return <div className="form-field"><label htmlFor={id}>Experience classification</label><select id={id} value={value} onChange={event => onChange(event.target.value)}>{skillStatuses.map(status => <option key={status} value={status}>{status}</option>)}</select></div>;
}
function AliasesField({ aliases, onChange }) {
  const canonical = JSON.stringify(aliases || []);
  const [draft, setDraft] = useState(() => ({ canonical, input: (aliases || []).join(", ") }));
  // Reordering/reloading can replace this row; retain trailing delimiters only for local typing.
  if (draft.canonical !== canonical) setDraft({ canonical, input: (aliases || []).join(", ") });
  return <FormField label="Search aliases (comma separated)" value={draft.input} onChange={event => {
    const next = event.target.value;
    const values = next.split(",").map(alias => alias.trim()).filter(Boolean);
    setDraft({ canonical: JSON.stringify(values), input: next });
    onChange(values);
  }} />;
}
export function SkillsForm({ value, onChange }) {
  return <RowsEditor title="Discipline" items={value.groups} onChange={groups => onChange({ groups })} create={() => ({ category: "", skills: [] })} limit={24}>
    {(group, updateGroup) => <>
      <FormField label="Discipline name" value={group.category} required maxLength={120} onChange={event => updateGroup({ ...group, category: event.target.value })} />
      <RowsEditor title="Skill" items={group.skills} onChange={skills => updateGroup({ ...group, skills })} create={() => ({ name: "", status: "Not rated", aliases: [] })} limit={100}>
        {(skill, updateSkill) => <div className="cms-fields">
          <FormField label="Skill name" value={skill.name} required maxLength={120} onChange={event => updateSkill({ ...skill, name: event.target.value })} />
          <ExperienceField value={skill.status} onChange={status => updateSkill({ ...skill, status })} />
          <AliasesField aliases={skill.aliases} onChange={aliases => updateSkill({ ...skill, aliases })} />
        </div>}
      </RowsEditor>
    </>}
  </RowsEditor>;
}
export function JourneyForm({ value, onChange }) {
  return <>
    <RowsEditor title="Milestone" items={value.milestones} onChange={milestones => onChange({ ...value, milestones })} create={() => ({ date: "", title: "", subtitle: "", text: "", activities: [] })} limit={30}>
      {(item, updateItem) => <>
        <div className="cms-fields">{[["date", "Date / period"], ["title", "Milestone title"], ["subtitle", "Organization / qualification"], ["text", "Milestone description"]].map(([name, label]) => <FormField key={name} label={label} value={item[name]} required={["date", "title"].includes(name)} multiline={name === "text"} maxLength={name === "date" ? 120 : name === "text" ? 5000 : name === "subtitle" ? 500 : 240} onChange={event => updateItem({ ...item, [name]: event.target.value })} />)}</div>
        <RowsEditor title="Activity" items={item.activities || []} onChange={activities => updateItem({ ...item, activities })} create={() => ({ title: "", text: "" })} limit={20}>
          {(activity, updateActivity) => <div className="cms-fields"><FormField label="Activity title" value={activity.title} required maxLength={240} onChange={event => updateActivity({ ...activity, title: event.target.value })} /><FormField label="Activity description" value={activity.text} multiline maxLength={5000} onChange={event => updateActivity({ ...activity, text: event.target.value })} /></div>}
        </RowsEditor>
      </>}
    </RowsEditor>
    <div className="cms-fields">{[["leadershipRole", "Journey leadership role"], ["leadershipDescription", "Journey leadership description"]].map(([name, label]) => <FormField key={name} label={label} multiline={name.endsWith("Description")} value={value[name] || ""} maxLength={5000} onChange={event => onChange({ ...value, [name]: event.target.value })} />)}</div>
  </>;
}
