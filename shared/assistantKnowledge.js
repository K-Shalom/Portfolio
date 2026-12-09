import { siteContentDefaults } from '../src/features/site-content/defaults.js';
import { externalUrl } from '../src/utils/urls.js';

const string = (value, limit = 400) => typeof value === 'string' ? value.slice(0, limit) : '';
const list = value => Array.isArray(value) ? value : [];
export const normalizeQuestion = value => string(value, 1500).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const isAttendance = project => project.id === 'proj-7' || project.slug === 'rp-smart-attendance' || /^(rp smart attendance|smart attendance system \(iot\))$/i.test(project.title);
export const capstoneStatus = {
  en: 'Owner-confirmed RP Smart Attendance status: in-progress final-year capstone, sole developer. The backend and React dashboards work; ESP32 fingerprint integration is the next stage. Deployment across all eight Rwanda Polytechnic colleges is not claimed.',
  rw: 'Amakuru nyirayo yemeje kuri RP Smart Attendance: ni capstone ya final year ikiri gukorwa, yayikoze wenyine. Backend na React dashboards birakora; guhuza ESP32 na fingerprint ni yo ntambwe ikurikira. Nta gihamya ko ikoreshwa muri colleges zose uko ari umunani.',
};

// Same explicit public projection on server and client. Never copy arbitrary stored metadata.
export function buildAssistantKnowledge({ projects = [], articles = [], certificates = [], events = [], profile = siteContentDefaults.profile, skills = siteContentDefaults.skills, journey = siteContentDefaults.journey, snapshot = false } = {}) {
  const biography = Object.fromEntries(['name', 'role', 'location', 'email', 'educationInstitution', 'educationQualification', 'educationLevel', 'educationCompletion', 'leadershipRole', 'leadershipDescription', 'aboutIntro', 'aboutDescription'].map(key => [key, string(profile[key], key.startsWith('about') ? 1000 : 240)]));
  for (const key of ['github', 'linkedin', 'cvUrl']) biography[key] = externalUrl(profile[key]) || '';
  let faqs;
  try { faqs = typeof profile.assistantFaqs === 'string' ? JSON.parse(profile.assistantFaqs || '[]') : []; } catch { faqs = []; }
  return {
    profile: biography, snapshot: Boolean(snapshot),
    assistant: {
      name: string(profile.assistantName || 'Shalom AI', 120),
      enabled: profile.assistantEnabled !== false,
      welcome: string(profile.assistantWelcome || '', 500),
      personality: string(profile.assistantPersonality || '', 240),
      tone: string(profile.assistantTone || '', 240),
      responseLength: string(profile.assistantResponseLength || 'Concise', 120),
      languages: list(profile.assistantLanguages ? profile.assistantLanguages.split(',') : ['English', 'Kinyarwanda']).slice(0, 10).map(value => string(value.trim(), 60)).filter(Boolean),
      suggestedQuestions: list(typeof profile.assistantSuggestedQuestions === 'string' ? profile.assistantSuggestedQuestions.split(/\r?\n/) : []).slice(0, 8).map(value => string(value.trim(), 240)).filter(Boolean),
      unrelatedResponse: string(profile.assistantUnrelatedResponse || '', 1000),
      unknownResponse: string(profile.assistantUnknownResponse || '', 1000),
      fallbackResponse: string(profile.assistantFallbackResponse || '', 1000),
    },
    faqs: list(faqs).filter(faq => faq.published !== false).slice(0, 100).map(faq => ({
      id: string(faq.id, 128), question: string(faq.question, 500), answer: string(faq.answer, 5000),
      alternatives: list(faq.alternatives).slice(0, 20).map(value => string(value, 500)),
      category: string(faq.category, 120), keywords: list(faq.keywords).slice(0, 30).map(value => string(value, 120)),
      priority: Number.isInteger(faq.priority) ? faq.priority : 0,
    })),
    publications: [['articles', articles], ['certificates', certificates], ['events', events]].flatMap(([collection, entries]) => list(entries).filter(item => item.published !== false).slice(0, 30).map(item => ({ collection, title: string(item.title, 240), description: string(item.summary || item.description, 600), content: collection === 'articles' ? string(item.content, 1200) : '', issuer: string(item.issuer, 240), date: string(item.date || item.issueDate, 120), organization: string(item.organization, 240), role: string(item.role, 240) }))),
    skills: list(skills.groups).slice(0, 24).map(group => ({ category: string(group.category, 120), skills: list(group.skills).slice(0, 100).map(skill => ({ name: string(skill.name, 120), status: ['Practical Experience', 'Familiar', 'Currently Learning', 'Not rated'].includes(skill.status) ? skill.status : 'Not rated' })) })),
    journey: list(journey.milestones).slice(0, 30).map(item => ({ date: string(item.date, 120), title: string(item.title, 240), subtitle: string(item.subtitle), text: string(item.text, 600), activities: list(item.activities).slice(0, 8).map(activity => ({ title: string(activity.title, 120), text: string(activity.text, 240) })) })),
    projects: list(projects).filter(project => project.published !== false).slice(0, 60).map(project => ({
      id: string(String(project.id || ''), 128), slug: string(project.slug, 120), title: string(project.title, 240), description: string(project.description, 500), summary: string(project.summary), status: string(project.status, 240), role: string(project.role, 240), implementationStatus: string(project.implementationStatus, 600),
      categories: list(project.categories).slice(0, 10).map(value => string(value, 80)),
      problemStatement: string(project.problemStatement), solution: string(project.solution), contribution: string(project.contribution),
      keyFeatures: list(project.keyFeatures).slice(0, 8).map(value => string(value, 180)),
      challenges: list(project.challenges).slice(0, 8).map(value => string(value, 240)),
      technologies: [...list(project.languages), ...list(project.tags), ...list(project.technologyGroups).flatMap(group => list(group.items))].slice(0, 30).map(value => string(value, 80)),
      rolePermissions: list(project.rolePermissions).slice(0, 6).map(value => string(value, 180)),
      scoringRules: list(project.scoringRules).slice(0, 6).map(rule => ({ label: string(rule.label, 80), score: Number.isFinite(rule.score) ? rule.score : null, detail: string(rule.detail, 180) })),
      eligibilityThreshold: Number.isFinite(project.eligibilityThreshold) ? project.eligibilityThreshold : null,
      repositories: list(project.repositories).filter(link => externalUrl(link.url)).slice(0, 3).map(link => ({ label: string(link.label, 80), url: externalUrl(link.url) })),
    })),
  };
}

export function matchingProjects(knowledge, question) {
  const query = normalizeQuestion(question);
  const terms = query.split(/[^a-z0-9]+/).filter(word => word.length >= 3 && !['the', 'about', 'what', 'project', 'projects', 'tell', 'work', 'shalom', 'mbwira', 'kuri', 'imishinga', 'how', 'does', 'which', 'use', 'uses', 'its', 'his', 'him', 'can', 'know', 'currently', 'please', 'explain', 'technology', 'technologies'].includes(word));
  return knowledge.projects.map((project, index) => ({ project, index, score: terms.reduce((score, term) => score + (normalizeQuestion(project.title + ' ' + project.slug + (project.id === 'proj-4' ? ' chattova' : '')).includes(term) ? 3 : normalizeQuestion(project.description).includes(term) ? 1 : 0), 0) }))
    .filter(item => item.score > 0).sort((a, b) => b.score - a.score || a.index - b.index).map(item => item.project);
}

export function assistantPromptKnowledge(knowledge, question) {
  const selected = matchingProjects(knowledge, question).slice(0, 2).map(project => ({ id: project.id, title: project.title, summary: project.summary || project.description, status: project.status, implementationStatus: project.implementationStatus, problemStatement: project.problemStatement, solution: project.solution, role: project.role, contribution: project.contribution, technologies: project.technologies, keyFeatures: project.keyFeatures.slice(0, 4), repositories: project.repositories }));
  const result = { profile: { ...knowledge.profile, aboutDescription: knowledge.profile.aboutDescription.slice(0, 400) }, publications: knowledge.publications.slice(0, 3), skills: knowledge.skills.map(group => ({ ...group, skills: group.skills.slice(0, 5) })).slice(0, 4), journey: knowledge.journey.slice(0, 2), projects: selected, projectTitles: knowledge.projects.map(project => project.title).slice(0, 20), capstoneContext: selected.some(isAttendance) ? capstoneStatus.en : undefined };
  for (const key of ['github', 'linkedin', 'cvUrl']) if (result.profile[key]?.length > 300) delete result.profile[key];
  // Keep valid JSON while bounding provider context; no hidden metadata or gallery payloads.
  for (const key of ['publications', 'journey', 'projectTitles', 'skills', 'projects']) {
    while (JSON.stringify(result).length > 6000 && result[key].length) result[key].pop();
  }
  return result;
}
