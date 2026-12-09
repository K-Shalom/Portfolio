import { useId } from "react";
import FormField from "../../components/ui/FormField";
import { architectureStates } from "../../../shared/projectFields.js";
import { labCategories } from "../../../shared/labCategories.js";

const sections = [
  ["Developer Lab", [
    ["codeLanguage", "Code language (optional)", "text"],
    ["codeSnippet", "Code excerpt (read-only; never include credentials or private data)", "textarea"],
    ["lessonsLearned", "Lessons learned", "lines"],
  ]],
  [
    "Presentation & ordering",
    [
      ["slug", "Slug", "text"],
      ["summary", "One-line summary", "text"],
      ["projectType", "Project type", "text"],
      ["featuredOrder", "Featured order (lower numbers first)", "number"],
      [
        "developmentProgress",
        "Development progress (0–100, optional)",
        "number",
      ],
    ],
  ],
  [
    "Case study",
    [
      ["problemStatement", "Problem statement", "textarea"],
      ["solution", "Proposed solution", "textarea"],
      ["architecture", "System / database architecture", "textarea"],
      ["databaseArchitecture", "Database architecture (verified details only)", "textarea"],
      ["multiCollegeArchitecture", "Multi-college / tenant architecture", "textarea"],
      ["implementationStatus", "Current implementation status", "textarea"],
      ["privacyConsiderations", "Privacy & security (distinguish verified controls from plans)", "textarea"],
      ["rolePermissions", "Roles & permissions", "lines"],
      ["eligibilityThreshold", "Eligibility threshold (%, optional)", "number"],
      ["contribution", "My contribution", "textarea"],
      ["targetUsers", "Target users", "lines"],
      ["workflow", "Workflow steps", "lines"],
      ["keyFeatures", "Key features", "lines"],
      ["hardwareComponents", "Hardware components", "lines"],
      ["challenges", "Challenges", "lines"],
      ["futureImprovements", "Future improvements", "lines"],
    ],
  ],
  [
    "Search & sharing metadata",
    [
      ["seoTitle", "SEO title", "text"],
      ["seoDescription", "SEO description", "textarea"],
      ["seoImage", "Social image URL", "url"],
    ],
  ],
];
const collections = [
  ["architectureNodes", "Architecture flow", [
    { name: "title", label: "Component name" },
    { name: "status", label: "Implementation state", type: "select", options: architectureStates },
    { name: "detail", label: "Component detail" },
  ]],
  ["scoringRules", "Scoring model", [
    { name: "label", label: "Score label" },
    { name: "score", label: "Score (%)", type: "number" },
    { name: "detail", label: "Score explanation" },
  ]],
  [
    "repositories",
    "Repository links",
    [
      { name: "label", label: "Action label" },
      { name: "url", label: "Repository URL", type: "url" },
    ],
  ],
  [
    "documentationLinks",
    "Documentation links",
    [
      { name: "label", label: "Action label" },
      { name: "url", label: "Documentation URL", type: "url" },
    ],
  ],
  [
    "technologyGroups",
    "Technology groups",
    [
      { name: "name", label: "Group name" },
      { name: "items", label: "Technologies (comma separated)", list: true },
    ],
  ],
  [
    "screenshots",
    "Screenshot gallery",
    [
      { name: "title", label: "Image / placeholder title" },
      { name: "type", label: "Image type", type: "select" },
      { name: "url", label: "Image URL (blank for placeholder)", type: "url" },
      { name: "alt", label: "Alt text" },
      { name: "caption", label: "Caption" },
    ],
  ],
];
function StructuredRows({ name, label, fields, values, setValues }) {
  const id = useId();
  const rows = values[name] || [];
  const update = (index, field, value) =>
    setValues((previous) => ({
      ...previous,
      [name]: (previous[name] || []).map((row, i) =>
        i === index ? { ...row, [field]: value } : row,
      ),
    }));
  const move = (index, delta) =>
    setValues((previous) => {
      const next = [...(previous[name] || [])];
      [next[index], next[index + delta]] = [next[index + delta], next[index]];
      return { ...previous, [name]: next };
    });
  const limit =
    ["screenshots", "technologyGroups", "architectureNodes", "scoringRules"].includes(name) ? 12 : 10;
  return (
    <details className="project-editor-section">
      <summary>
        {label} ({rows.length})
      </summary>
      {name === "screenshots" && (
        <p className="muted">
          Use authentic, sanitized images. Never include student records,
          fingerprints or credentials. Choose Placeholder for missing
          screenshots. Images are referenced by HTTP(S) URL.
        </p>
      )}
      {rows.map((row, index) => (
        <fieldset className="project-editor-row" key={index}>
          <legend>
            {label} {index + 1}
          </legend>
          <div className="cms-fields">
            {fields.map((field) =>
              field.type === "select" ? (
                <div className="form-field" key={field.name}>
                  <label htmlFor={id + index + field.name}>{field.label}</label>
                  <select
                    id={id + index + field.name}
                    value={row[field.name] || (field.options ? "Not verified" : "screenshot")}
                    onChange={(event) => {
                      update(index, field.name, event.target.value);
                      if (field.name === "type" && event.target.value === "placeholder")
                        update(index, "url", "");
                    }}
                  >
                    {(field.options || [
                      "screenshot",
                      "prototype",
                      "editorial",
                      "placeholder",
                    ]).map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <FormField
                  key={field.name}
                  label={field.label}
                  type={field.type || "text"}
                  value={
                    Array.isArray(row[field.name])
                      ? row[field.name].join(", ")
                      : (row[field.name] ?? "")
                  }
                  required={["label", "name", "title"].includes(field.name)}
                  min={field.type === "number" ? 0 : undefined}
                  max={field.type === "number" ? 100 : undefined}
                  step={field.type === "number" ? 1 : undefined}
                  maxLength={
                    field.type === "url"
                      ? 2048
                      : field.name === "caption"
                        ? 500
                        : field.name === "alt"
                          ? 240
                          : undefined
                  }
                  onChange={(event) =>
                    update(
                      index,
                      field.name,
                      field.list
                        ? event.target.value
                            .split(",")
                            .map((item) => item.trim())
                        : event.target.value,
                    )
                  }
                />
              ),
            )}
          </div>
          <div className="action-row">
            <button
              type="button"
              className="text-link"
              disabled={index === 0}
              onClick={() => move(index, -1)}
            >
              Move up
            </button>
            <button
              type="button"
              className="text-link"
              disabled={index === rows.length - 1}
              onClick={() => move(index, 1)}
            >
              Move down
            </button>
            <button
              type="button"
              className="text-link danger"
              onClick={() =>
                setValues((previous) => ({
                  ...previous,
                  [name]: previous[name].filter((_, i) => i !== index),
                }))
              }
            >
              Remove row
            </button>
          </div>
        </fieldset>
      ))}
      <button
        type="button"
        className="text-link"
        disabled={rows.length >= limit}
        onClick={() =>
          setValues((previous) => ({
            ...previous,
            [name]: [
              ...(previous[name] || []),
              name === "screenshots"
                ? {
                    title: "",
                    type: "placeholder",
                    url: "",
                    alt: "",
                    caption: "",
                  }
                : name === "technologyGroups"
                  ? { name: "", items: [] }
                  : name === "architectureNodes"
                    ? { title: "", status: "Not verified", detail: "" }
                    : name === "scoringRules"
                      ? { label: "", score: "", detail: "" }
                      : { label: "", url: "" },
            ],
          }))
        }
      >
        Add {label.toLowerCase()}
      </button>
    </details>
  );
}
export default function ProjectContentFields({ values, setValues }) {
  const change = (name, value) =>
    setValues((previous) => ({ ...previous, [name]: value }));
  return (
    <div className="project-content-fields">
      <LabCategory value={values.labCategory || ""} onChange={value => change("labCategory", value)} />
      {sections.map(([title, fields]) => (
        <details className="project-editor-section" key={title}>
          <summary>{title}</summary>
          <div className="cms-fields">
            {fields.map(([name, label, type]) => (
              <FormField
                key={name}
                label={label}
                multiline={type === "textarea" || type === "lines"}
                type={
                  type === "number" ? "number" : type === "url" ? "url" : "text"
                }
                value={
                  Array.isArray(values[name])
                    ? values[name].join("\n")
                    : (values[name] ?? "")
                }
                min={type === "number" ? 0 : undefined}
                max={
                  ["developmentProgress", "eligibilityThreshold"].includes(name)
                    ? 100
                    : name === "featuredOrder"
                      ? 9999
                      : undefined
                }
                step={type === "number" ? 1 : undefined}
                rows={type === "textarea" || type === "lines" ? 4 : undefined}
                maxLength={
                  type === "url"
                    ? 2048
                    : ["architecture", "codeSnippet"].includes(name)
                      ? 20000
                      : name === "seoDescription"
                        ? 320
                        : type === "textarea"
                          ? 5000
                          : undefined
                }
                help={
                  type === "lines"
                    ? "One item per line (up to 30 items, 300 characters each)."
                    : undefined
                }
                onChange={(event) => change(name, event.target.value)}
              />
            ))}
          </div>
        </details>
      ))}
      {collections.map(([name, label, fields]) => (
        <StructuredRows
          key={name}
          name={name}
          label={label}
          fields={fields}
          values={values}
          setValues={setValues}
        />
      ))}
    </div>
  );
}

function LabCategory({ value, onChange }) {
  const id = useId();
  return <div className="form-field lab-category-field">
    <label htmlFor={id}>Developer Lab category</label>
    <select id={id} value={value} onChange={event => onChange(event.target.value)}>
      <option value="">Choose a category (optional)</option>
      {labCategories.map(category => <option key={category} value={category}>{category}</option>)}
    </select>
    <small>Enable “Show in Developer Lab” to include a published record in the Lab. Drafts remain private.</small>
  </div>;
}
