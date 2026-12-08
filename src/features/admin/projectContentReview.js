import { cmsPayload } from '../../services/cmsPayload.js';
import { confirmedProjectIdentities, inventoryDraft } from './projectInventoryCatalog.js';
import { externalUrl } from '../../utils/urls.js';

const protectedFields = new Set(['id', 'title', 'published', 'featured', 'currentlyBuilding', 'labEntry', 'featuredOrder']);
const empty = value => value === undefined || value === null || value === '' || (Array.isArray(value) && !value.length);
export const contentFieldLabel = field => ({
  title: 'Project title', description: 'Project overview', slug: 'Project slug',
  status: 'Project status', implementationStatus: 'Current implementation status',
  problemStatement: 'Problem statement', solution: 'Proposed solution',
  architectureNodes: 'Architecture components', scoringRules: 'Attendance scores',
  eligibilityThreshold: 'Eligibility threshold', repositories: 'Repository actions',
  technologyGroups: 'Technology groups', screenshots: 'Screenshot gallery',
  rolePermissions: 'Roles and permissions', nextSteps: 'Next steps',
}[field] || field.replace(/([A-Z])/g, ' $1').replace(/^./, letter => letter.toUpperCase()));

export function inventoryChanges(record, spec) {
  const proposed = cmsPayload('projects', inventoryDraft(spec));
  return Object.entries(proposed).filter(([field, value]) =>
    (!protectedFields.has(field) || (field === 'title' && confirmedProjectIdentities[spec.slug] === record.id)) &&
    JSON.stringify(record[field]) !== JSON.stringify(value),
  ).map(([field, suggested]) => ({ field, label: contentFieldLabel(field), current: record[field], suggested, empty: empty(record[field]) }));
}

export function applyInventoryChanges(record, spec, selectedFields) {
  const selected = new Set(selectedFields);
  return { ...structuredClone(record), ...Object.fromEntries(inventoryChanges(record, spec)
    .filter(change => selected.has(change.field)).map(change => [change.field, structuredClone(change.suggested)])) };
}

export function projectContentReview(project) {
  const missing = ['title', 'description', 'status', 'role', 'problemStatement', 'solution', 'contribution']
    .filter(field => !String(project[field] || '').trim()).map(contentFieldLabel);
  const images = Array.isArray(project.screenshots) ? project.screenshots : [];
  const placeholders = images.filter(image => image.type === 'placeholder').length;
  const declared = images.filter(image => ['screenshot', 'prototype'].includes(image.type));
  const imageIssues = declared.filter(image => !externalUrl(image.url) || !image.alt?.trim()).map(image => image.title || 'Untitled image');
  return { missing, placeholders, declaredImages: declared.length, imageIssues };
}
