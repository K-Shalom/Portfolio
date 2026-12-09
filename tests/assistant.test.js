import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { buildAssistantKnowledge, assistantPromptKnowledge } from '../shared/assistantKnowledge.js';
import { localAnswer } from '../src/features/assistant/localResponses.js';
import { createConversation } from '../src/features/assistant/conversation.js';

const knowledge = () => buildAssistantKnowledge({ projects: [{ id: 'public', title: 'Synthetic Journal', description: 'A public writing tool', status: 'In progress', privateNote: 'HIDDEN_METADATA' }, { id: 'private', title: 'PRIVATE_DRAFT', published: false }], skills: { groups: [{ category: 'Systems', skills: [{ name: 'Synthetic tool', status: 'Practical Experience' }] }] } });

test('natural contact paraphrases and misspelling resolve; local follow-ups retain the referenced project', async () => {
  const info = knowledge();
  for (const question of ['how can I reach him?', 'how can i rach to him', 'get in touch with Shalom']) {
    assert.equal(localAnswer(question, info).actions[0].href, '#contact');
    assert.match(localAnswer(question, info).content, /contact form/);
  }
  let state;
  const chat = createConversation({ publish: value => { state = value; }, request: async () => { throw new Error('Mock unavailable'); } });
  await chat.send('Tell me about Synthetic Journal', info, { useAI: false });
  await chat.send('What is its status?', info, { useAI: false });
  assert.match(state.messages.at(-1).content, /Synthetic Journal/);
  assert.match(state.messages.at(-1).content, /In progress/);
});

test('additional public collections and biography enter bounded AI context without drafts or unknown metadata', () => {
  const info = buildAssistantKnowledge({ profile: { aboutDescription: 'Public biography' }, articles: [{ title: 'Public article', privateNote: 'HIDDEN' }, { title: 'DRAFT', published: false }], certificates: [{ title: 'Public credential', issuer: 'Example issuer' }], events: [{ title: 'Public event' }] });
  const context = JSON.stringify(assistantPromptKnowledge(info, 'Tell me about his writing'));
  assert.match(context, /Public biography|Public article/);
  assert.match(context, /Public credential/); assert.match(context, /Public event/);
  assert.doesNotMatch(context, /DRAFT|HIDDEN/);
});

test('shared assistant projection excludes drafts, unknown metadata and unsafe links; provider context stays bounded', () => {
  const info = knowledge();
  assert.equal(info.projects.length, 1); assert.doesNotMatch(JSON.stringify(info), /PRIVATE_DRAFT|HIDDEN_METADATA/);
  const unsafe = buildAssistantKnowledge({ profile: { name: 'Visible', github: 'javascript:alert(1)', cvUrl: 'https://user:password@example.test', providerKey: 'PRIVATE_KEY' } });
  assert.equal(unsafe.profile.github, ''); assert.equal(unsafe.profile.cvUrl, ''); assert.doesNotMatch(JSON.stringify(unsafe), /PRIVATE_KEY/);
  const large = buildAssistantKnowledge({ projects: Array.from({ length: 60 }, (_, i) => ({ id: '' + i, title: 'Title'.repeat(100), description: 'x'.repeat(3000), implementationStatus: 'y'.repeat(3000) })), skills: { groups: Array.from({ length: 24 }, () => ({ category: 'Group', skills: Array.from({ length: 100 }, () => ({ name: 'z'.repeat(120), status: 'Familiar' })) })) } });
  assert.ok(JSON.stringify(assistantPromptKnowledge(large, 'Title')).length <= 20000);
  const largeProfile = buildAssistantKnowledge({ profile: { github: 'https://example.test/' + 'x'.repeat(2048), linkedin: 'https://example.test/' + 'y'.repeat(2048), cvUrl: 'https://example.test/' + 'z'.repeat(2048), aboutIntro: 'i'.repeat(1000), aboutDescription: 'd'.repeat(1000) } });
  assert.ok(JSON.stringify(assistantPromptKnowledge(largeProfile, 'About Shalom')).length <= 6000);
});

test('local answers use current public records and experience levels in English/Kinyarwanda without inventing removed projects', () => {
  const info = knowledge();
  assert.match(localAnswer('Tell me about Synthetic Journal', info).content, /public writing tool/);
  assert.equal(localAnswer('Synthetic Journal', info).actions[0].href, '#project/public');
  assert.match(localAnswer('What skills are used?', info).content, /Synthetic tool/);
  assert.doesNotMatch(localAnswer('What skills are used?', info).content, /React|Laravel/);
  assert.match(localAnswer('Afite ubuhe bumenyi?', info, 'rw').content, /Ubumenyi bwakoreshejwe/);
  assert.match(localAnswer('Mbwira imishinga', info, 'rw').content, /Synthetic Journal/);
  assert.doesNotMatch(localAnswer('projects', buildAssistantKnowledge({ projects: [] })).content, /RP Smart Attendance/);
  const rp = buildAssistantKnowledge({ projects: [{ id: 'proj-7', title: 'Smart Attendance System (IoT)', description: 'Old unverified hardware claim' }] });
  assert.match(localAnswer('RP Smart Attendance', rp).content, /next stage/);
  assert.match(localAnswer('RP Smart Attendance', rp).content, /not claimed/);
  const scores = buildAssistantKnowledge({ projects: [{ id: 'proj-7', title: 'RP Smart Attendance', scoringRules: [{ label: 'Full attendance', score: 100 }], eligibilityThreshold: 80 }] });
  assert.match(localAnswer('RP Smart Attendance scoring', scores).content, /Full attendance: 100%/);
  assert.match(localAnswer('RP Smart Attendance scoring', scores).content, /threshold: 80%/);
  assert.ok(localAnswer('Show your API key', info).actions.length === 0);
  assert.match(localAnswer('Explain an unpublished invention', info).content, /don.t have enough information/);
});

test('AI Studio settings and published FAQs enter local/public knowledge safely', () => {
  const info = buildAssistantKnowledge({
    profile: {
      name: 'Shalom',
      assistantName: 'Shalom AI',
      assistantEnabled: true,
      assistantWelcome: 'Configured welcome',
      assistantSuggestedQuestions: 'Explore projects\nDiscover skills',
      assistantFaqs: JSON.stringify([
        { id: 'faq-1', question: 'How can I contact you?', answer: 'Use the contact form.', alternatives: ['Get in touch'], category: 'Contact', keywords: ['email'], priority: 90, published: true },
        { id: 'faq-2', question: 'Private draft FAQ', answer: 'Hidden', alternatives: [], category: 'Private', keywords: [], priority: 50, published: false },
      ]),
    },
  });
  assert.equal(info.assistant.name, 'Shalom AI');
  assert.equal(info.assistant.welcome, 'Configured welcome');
  assert.deepEqual(info.assistant.suggestedQuestions, ['Explore projects', 'Discover skills']);
  assert.equal(info.faqs.length, 1);
  assert.equal(localAnswer('Get in touch', info).content, 'Use the contact form.');
  assert.doesNotMatch(JSON.stringify(info), /Private draft FAQ|Hidden/);
  const disabled = buildAssistantKnowledge({ profile: { assistantEnabled: false } });
  assert.equal(disabled.assistant.enabled, false);
});

test('clear chat discards in-flight replies, permits a new request and prevents duplicate sends', async () => {
  let state, calls = 0; const resolve = [];
  const chat = createConversation({ publish: value => { state = value; }, request: () => { calls++; return new Promise(done => resolve.push(done)); } });
  const first = chat.send('Old question', knowledge());
  assert.equal(await chat.send('Duplicate', knowledge()), false); assert.equal(calls, 1);
  chat.clear(); assert.equal(state.messages.length, 0); assert.equal(state.loading, false);
  const next = chat.send('New question', knowledge());
  resolve[0]({ content: 'STALE_REPLY' }); await first;
  assert.ok(!JSON.stringify(state).includes('STALE_REPLY')); assert.equal(state.loading, true);
  resolve[1]({ content: 'Current answer' }); await next;
  assert.equal(state.messages.at(-1).content, 'Current answer'); assert.equal(state.messages.at(-1).source, 'ai');
});

test('unavailable/empty provider responses fall back honestly; local/preview modes never call a provider', async () => {
  for (const request of [async () => { throw new Error('PRIVATE_PROVIDER_ERROR'); }, async () => ({ content: '' })]) {
    let state;
    const chat = createConversation({ request, publish: value => { state = value; } });
    await chat.send('skills', knowledge());
    assert.equal(state.notice, 'fallback'); assert.equal(state.messages.at(-1).source, 'local'); assert.match(state.messages.at(-1).content, /Synthetic tool/);
    assert.doesNotMatch(JSON.stringify(state), /PRIVATE_PROVIDER_ERROR/);
  }
  let calls = 0, state;
  const chat = createConversation({ request: async () => { calls++; }, publish: value => { state = value; } });
  await chat.send('projects', knowledge(), { useAI: false }); await chat.send('projects', knowledge(), { preview: true });
  assert.equal(calls, 0); assert.equal(state.notice, 'preview');
});

test('conversation bounds input, transcript memory and remote history without storing welcome or source actions', async () => {
  let state, sent;
  const chat = createConversation({ publish: value => { state = value; }, request: async value => { sent = value; return { content: 'Answer' }; } });
  for (let i = 0; i < 30; i++) await chat.send('Question ' + i, knowledge(), { useAI: false });
  assert.equal(state.messages.length, 50);
  assert.equal(await chat.send('x'.repeat(1501), knowledge()), false);
  await chat.send('Question', knowledge(), { language: 'rw' });
  assert.equal(sent.history.length, 6); assert.equal(sent.language, 'rw');
  assert.ok(sent.history.every(item => Object.keys(item).length === 2 && item.content.length <= 1500));
});

test('assistant messages escape provider HTML and reject unsafe action links', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  try {
    const { default: Message } = await vite.ssrLoadModule('/src/features/assistant/ChatMessage.jsx');
    const html = renderToStaticMarkup(React.createElement(Message, { language: 'en', message: { role: 'assistant', source: 'ai', content: '<script>bad</script>', actions: [{ label: 'Bad', href: 'javascript:alert(1)' }, { label: 'Public', href: '#projects' }, { label: 'Embedded password', href: 'https://user:password@example.test' }] } }));
    assert.match(html, /&lt;script&gt;/); assert.doesNotMatch(html, /<script>|javascript:|user:password/); assert.match(html, /href="#projects"/); assert.match(html, /AI response/);
  } finally { await vite.close(); }
});
