import { projectFields } from "../../shared/projectFields.js";
// Explicit browser write contract. Server validation remains authoritative.
const fields = {
  projects: [
    "title",
    "coverImage",
    "published",
    "description",
    "tags",
    "languages",
    "categories",
    "github",
    "live",
    "featured",
    "currentlyBuilding",
    "status",
    "role",
    "nextSteps",
    ...Object.keys(projectFields),
  ],
  articles: [
    "title",
    "coverImage",
    "published",
    "summary",
    "content",
    "date",
    "readTime",
    "tags",
    "author",
    "link",
  ],
  certificates: [
    "title",
    "coverImage",
    "published",
    "issuer",
    "issueDate",
    "credentialId",
    "credentialUrl",
    "category",
    "skills",
    "verified",
  ],
  events: [
    "title",
    "coverImage",
    "published",
    "organization",
    "location",
    "date",
    "role",
    "description",
    "highlights",
    "category",
  ],
};
const lists = new Set([
  "tags",
  "languages",
  "categories",
  "skills",
  "highlights",
  "nextSteps",
]);

export function cmsPayload(kind, form) {
  if (!Object.hasOwn(fields, kind))
    throw new Error("Unsupported CMS collection.");
  return Object.fromEntries(
    fields[kind]
      .filter((key) => Object.hasOwn(form, key) && form[key] !== undefined)
      .map((key) => {
        let value = form[key];
        if (
          kind === "projects" &&
          ["featuredOrder", "developmentProgress", "eligibilityThreshold"].includes(key)
        ) {
          value = value === "" || value === null ? null : Number(value);
          if (value !== null && !Number.isFinite(value))
            throw new Error("Invalid project number.");
        }
        if (
          kind === "projects" &&
          projectFields[key] === "projectList" &&
          typeof value === "string"
        )
          value = value
            .split(/\r?\n/)
            .map((item) => item.trim())
            .filter(Boolean);
        if (
          kind === "projects" &&
          Array.isArray(value) &&
          ["links", "technologyGroups", "screenshots", "architectureNodes", "scoringRules"].includes(
            projectFields[key],
          )
        ) {
          const keys =
            projectFields[key] === "links"
              ? ["label", "url"]
              : key === "technologyGroups"
                ? ["name", "items"]
                : key === "architectureNodes"
                  ? ["title", "status", "detail"]
                  : key === "scoringRules"
                    ? ["label", "score", "detail"]
                    : ["title", "type", "url", "alt", "caption"];
          value = value.map((item) =>
            Object.fromEntries(
              keys
                .filter((field) => Object.hasOwn(item, field))
                .map((field) => [
                  field,
                  field === "score" ? (item[field] === "" ? null : Number(item[field])) : field === "items" && Array.isArray(item[field])
                    ? item[field].filter((tool) => tool.trim())
                    : item[field],
                ]),
            ),
          );
        }
        return [
          key,
          lists.has(key) && typeof value === "string"
            ? value
                .split(",")
                .map((item) => item.trim())
                .filter(Boolean)
            : value,
        ];
      }),
  );
}
