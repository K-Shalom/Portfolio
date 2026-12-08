import { normalizeQuestion, matchingProjects } from './assistantKnowledge.js';

export function resolveAssistantQuestion(message, history = [], knowledge) {
  if (!/\b(it|its|that project|iyo project)\b/i.test(message)) return message;
  // Find the latest explicitly named project; do not pick one from generic description words.
  for (const turn of [...history].reverse().filter(item => item.role === 'user')) {
    const project = knowledge.projects.find(item => normalizeQuestion(turn.content).includes(normalizeQuestion(item.title))) || matchingProjects(knowledge, turn.content).find(item => normalizeQuestion(turn.content).includes(normalizeQuestion(item.slug)) && item.slug);
    if (project) return message + ' ' + project.title;
    if (/^(tell me about|how does)\s/i.test(turn.content)) return message + ' (context: ' + turn.content.slice(0, 200) + ')';
  }
  return message;
}

export function directAssistantAnswer(message, knowledge, language = 'en') {
  const q = normalizeQuestion(message).replace(/[^\p{L}\p{N}\s]/gu, '').trim();
  const faq = [...(knowledge.faqs || [])].sort((a, b) => b.priority - a.priority).find(item => [item.question, ...item.alternatives].some(phrase => normalizeQuestion(phrase).replace(/[^\p{L}\p{N}\s]/gu, '').trim() === q));
  if (faq) return { content: faq.answer, source: 'faq', actions: [] };
  const profile = knowledge.profile, rw = language === 'rw';
  const answer = (content, href, label) => content ? { content, source: 'knowledge', actions: href ? [{ href, label }] : [] } : null;
  if (/^(who is shalom|what is (shaloms|his) (full )?name|shalom ni nde)$/.test(q)) return answer([profile.name, profile.role, profile.aboutIntro].filter(Boolean).join('\n\n'));
  if (/^(where does (he|shalom) study|what is (he|shalom) studying|where is (he|shalom) studying|yiga he)$/.test(q)) return answer([profile.educationInstitution, profile.educationQualification, profile.educationLevel, profile.educationCompletion].filter(Boolean).join(' · '), '#journey', rw ? 'Amashuri' : 'Education');
  if (/^(how (can|do) i (contact|reach|rach)( to)? (him|shalom)|how can we get in touch|work with me|twavugana dute)$/.test(q)) return answer((rw ? 'Wavugana na Shalom ukoresheje contact form' : 'Contact Shalom using the contact form') + (profile.email ? ' — ' + profile.email : '') + '.', '#contact', rw ? 'Tuvugane' : 'Contact');
  if (/^(what is (his|shaloms) github( profile)?|github)$/.test(q) && profile.github) return answer(profile.github, profile.github, 'GitHub');
  if (/^(what programming languages does (he|shalom) know|which programming languages does (he|shalom) (know|use))$/.test(q)) {
    const group = knowledge.skills.find(item => /programming languages/i.test(item.category));
    if (!group?.skills.length) return null;
    return answer(group.skills.map(item => `${item.name} — ${item.status}`).join('\n') + (rw ? '\nUrwego rutaremezwa ntiruvuga ko ari expert.' : '\nNot rated means proficiency has not been confirmed.'), '#skills', rw ? 'Ubumenyi' : 'Skills');
  }
  return null;
}
