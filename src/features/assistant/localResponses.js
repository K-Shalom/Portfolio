import { buildAssistantKnowledge, matchingProjects, isAttendance, capstoneStatus, normalizeQuestion } from '../../../shared/assistantKnowledge.js';
import { resolveAssistantQuestion } from '../../../shared/assistantAnswers.js';
const action = (label, href) => ({ label, href });
export function localAnswer(query, knowledge = buildAssistantKnowledge(), language = 'en', history = []) {
  const question = normalizeQuestion(resolveAssistantQuestion(query, history, knowledge));
  const rw = language === 'rw' || /\b(imishinga|bumenyi|ubumenyi|amashuri|kwiga|twavugana|mbwira|urugendo|muraho|ndashaka|yize|ni nde)\b/.test(question);
  const lang = rw ? 'rw' : 'en';
  const profile = knowledge.profile;
  const faq = knowledge.faqs?.find(item => [item.question, ...item.alternatives].some(phrase => normalizeQuestion(phrase) === question));
  if (faq) return { content: faq.answer, actions: [] };
  const matched = matchingProjects(knowledge, question);
  if (/password|secret|token|api.?key|admin session|database url|ibanga|ijambobanga|fingerprint template|student records/.test(question)) return {
    content: rw ? 'Nshobora kugufasha ku makuru rusange ya portfolio gusa. Sinshobora gutanga ibanga, amakuru yihariye cyangwa guhindura records za CMS.' : 'I can help with public portfolio information. I cannot reveal secrets, private records or change CMS content.', actions: [],
  };
  if (/contact|e-?mail|reach|rach|get in touch|connect with|hire|collaborat|twavugana|kuvugana|namubona|akazi/.test(question)) return {
    content: rw ? `Wavugana na ${profile.name} ukoresheje contact form${profile.email ? ' cyangwa ' + profile.email : ''}.` : `Contact ${profile.name} using the contact form${profile.email ? ' or ' + profile.email : ''}.`,
    actions: [action(rw ? 'Tuvugane' : 'Contact', '#contact'), ...(profile.github ? [action('GitHub', profile.github)] : [])],
  };
  if (/education|study|college|qualification|amashuri|kwiga|yize/.test(question)) return {
    content: [profile.educationQualification, profile.educationInstitution, profile.educationLevel, profile.educationCompletion].filter(Boolean).join(' · ') || (rw ? 'Amakuru y’amashuri ntaratangazwa.' : 'Education details have not been supplied.'), actions: [action(rw ? 'Urugendo rwe' : 'Professional journey', '#journey')],
  };
  if (/experience|journey|attachment|internship|urugendo|tajyire/.test(question)) return {
    content: knowledge.journey.map(item => `${item.date} — ${item.title}\n${item.subtitle}\n${item.text}`).join('\n\n') || (rw ? 'Nta makuru y’urugendo aratangazwa.' : 'No journey details are currently published.'), actions: [action(rw ? 'Urugendo rwe' : 'Explore journey', '#journey')],
  };
  if (/skill|stack|technolog|bumenyi|programming/.test(question)) {
    const names = status => [...new Set(knowledge.skills.flatMap(group => group.skills.filter(skill => skill.status === status).map(skill => skill.name)))].slice(0, 16).join(', ');
    return { content: [names('Practical Experience') && `${rw ? 'Ubumenyi bwakoreshejwe mu bikorwa' : 'Practical experience'}: ${names('Practical Experience')}.`, names('Familiar') && `${rw ? 'Ibyo amenyereye' : 'Familiar with'}: ${names('Familiar')}.`, names('Currently Learning') && `${rw ? 'Ibyo akiri kwiga' : 'Currently learning'}: ${names('Currently Learning')}.`, rw ? 'Izindi topics zidafite urwego rwemejwe ntizivuze ko ari expert.' : 'Other listed topics do not imply expert proficiency.'].filter(Boolean).join('\n\n'), actions: [action(rw ? 'Reba ubumenyi' : 'Explore skills', '#skills')] };
  }
  if (/certif|credential|award|hackathon|icyemezo|ibihembo|article|writing|event/.test(question)) {
    const collection = /article|writing/.test(question) ? 'articles' : /event|hackathon/.test(question) ? 'events' : 'certificates';
    const entries = (knowledge.publications || []).filter(item => item.collection === collection);
    return { content: entries.length ? entries.map(item => [item.title, item.issuer, item.date, item.description].filter(Boolean).join('\n')).join('\n\n') + (collection === 'certificates' ? (rw ? '\n\nIbi ni ibyanditswe muri portfolio; si igenzura ryigenga.' : '\n\nThese are portfolio entries, not independent credential verification.') : '') : (rw ? 'Nta makuru yatangajwe muri iki cyiciro.' : 'No public entries are available for this topic.'), actions: [action(collection, '#' + collection)] };
  }
  if (/who is|about him|about shalom|introduc|biograph|ni nde/.test(question)) return {
    content: [profile.name, profile.role, profile.location, profile.aboutIntro, profile.aboutDescription].filter(Boolean).join('\n\n'), actions: [action(rw ? 'Tuvugane' : 'Get in touch', '#contact')],
  };
  if (/currently|building|working on|ari gukora/.test(question) && !matched.length) {
    const current = knowledge.projects.filter(project => /progress|ongoing|development|gukorwa/i.test(project.status));
    return { content: current.length ? current.map(project => `${project.title}\n${isAttendance(project) ? capstoneStatus[lang] : project.implementationStatus || project.summary || project.description}`).join('\n\n') : (rw ? 'Nta project ifite status yemeza ko ikiri gukorwa muri iyi portfolio.' : 'The public records do not currently identify an in-progress project. Ask Shalom for his latest work.'), actions: [action('Projects', '#projects')] };
  }
  if (matched.length) {
    const project = matched[0];
    const scores = /score|scoring|percentage|amanota/.test(question) && project.scoringRules.length ? project.scoringRules.map(rule => `${rule.label}: ${rule.score}%`).join(' · ') + (project.eligibilityThreshold !== null ? `\n${rw ? 'Threshold' : 'Eligibility threshold'}: ${project.eligibilityThreshold}%` : '') : '';
    const focus = /challenge|difficult/.test(question) ? project.challenges?.join('\n') : /feature|capabilit/.test(question) ? project.keyFeatures.join('\n') : /problem/.test(question) ? project.problemStatement : /solution|how does/.test(question) ? project.solution : /contribut|his role|my role/.test(question) ? project.contribution || project.role : '';
    const detail = scores || focus || (isAttendance(project) ? capstoneStatus[lang] : project.implementationStatus || project.summary || project.description);
    return { content: `${project.title}\n\n${detail}${project.status ? '\n\n' + (rw ? 'Uko ihagaze: ' : 'Project status: ') + project.status : ''}${!project.status ? '\n\n' + (rw ? 'Uko ihagaze ntibirandikwa muri public portfolio.' : 'Implementation status is not supplied in the public record.') : ''}`,
      actions: [...(project.id ? [action(rw ? 'Reba project' : 'View project', '#project/' + encodeURIComponent(project.id))] : []), ...project.repositories.map(link => action(link.label, link.url))] };
  }
  if (/^(tell me about|how does)\s/.test(question) || /\(context:/.test(question)) return {
    content: knowledge.assistant?.unknownResponse || (rw ? 'Nta makuru yatangajwe mfite kuri iyo project. Baza Shalom ibisobanuro; sinahimba uko ikora cyangwa technologies ikoresha.' : 'I don’t have published details for that project. Ask Shalom for its workflow and technology stack; I won’t infer those from unrelated projects.'), actions: [action(rw ? 'Tuvugane' : 'Ask Shalom', '#contact')],
  };
  if (/project|work|imishinga|attendance|capstone/.test(question)) return {
    content: knowledge.projects.length ? (rw ? 'Imishinga igaragara muri public portfolio:\n' : 'Projects currently listed publicly:\n') + knowledge.projects.slice(0, 12).map(project => `• ${project.title}${project.status ? ' — ' + project.status : ''}`).join('\n') : (rw ? 'Nta mishinga iratangazwa muri iyi snapshot.' : 'There are no published projects in this snapshot.'), actions: [action(rw ? 'Reba imishinga' : 'Explore projects', '#projects')],
  };
  const greeting = /^(hi|hello|hey|muraho|amakuru)[.!? ]*$/.test(question);
  return { content: greeting ? (rw ? `Muraho! Ndi umufasha wa portfolio ya ${profile.name}. Mbaza ku mishinga, ubumenyi, amashuri cyangwa uko mwavugana.` : `Hello! I’m ${profile.name}’s portfolio guide. Ask about projects, skills, education or getting in touch.`) : (rw ? 'Nta makuru ahagije mfite kuri icyo kibazo muri public portfolio. Vuga izina rya project cyangwa ubaze ku bumenyi, amashuri n’uko mwavugana; sinahimba igisubizo.' : 'I don’t have enough information for that question in the public portfolio. Name a project, or ask about skills, education or contact details; I won’t invent an answer.'), actions: [action(rw ? 'Imishinga' : 'Projects', '#projects'), action(rw ? 'Tuvugane' : 'Contact', '#contact')] };
}
// Compatibility helper for callers expecting text only.
export const generateLocalResponse = (query, knowledge, language) => localAnswer(query, knowledge, language).content;
