import test from 'node:test';
import assert from 'node:assert/strict';
import { assistantKnowledgeCache } from '../backend/modules/assistant/knowledge.js';
import { directAssistantAnswer, resolveAssistantQuestion } from '../shared/assistantAnswers.js';
import { buildAssistantKnowledge } from '../shared/assistantKnowledge.js';
import { readSSE } from '../shared/sse.js';
import { createConversation } from '../src/features/assistant/conversation.js';
import { createApp, configuration } from '../server.js';
import { memoryRepository } from '../database/repositories.js';

test('public cache coalesces reads, fetches relevant collections only, and invalidates even a pending read', async () => {
  let reads = 0, lists = [], clock = 0, pending;
  const cache = assistantKnowledgeCache({ readSiteContent: async () => { reads++; return []; }, list: async kind => { lists.push(kind); return []; } }, () => clock);
  await Promise.all([cache.load('How can I contact him?'), cache.load('How can I contact him?')]);
  assert.equal(reads, 1); assert.deepEqual(lists, []);
  assert.equal((await cache.load('Who is Shalom?')).cacheHit, true);
  await cache.load('Explain a project'); assert.deepEqual(lists, ['projects']);
  await cache.load('Explain an article'); assert.deepEqual(lists, ['projects', 'articles']);
  cache.invalidate(); await cache.load('Who is Shalom?'); assert.equal(reads, 2);
  clock += 60001; await cache.load('Who is Shalom?'); assert.equal(reads, 3);
  const race = assistantKnowledgeCache({ readSiteContent: () => new Promise(resolve => { pending = resolve; }) });
  const old = race.load('Who is Shalom?'); await Promise.resolve(); race.invalidate(); pending([]); await old;
  const fresh = race.load('Who is Shalom?'); await Promise.resolve(); pending([]); assert.equal((await fresh).cacheHit, false);
});

test('direct answers use reliable exact FAQ/intent matches, preserve skill levels and resolve project technologies', () => {
  const knowledge = buildAssistantKnowledge({ profile: { name: 'Synthetic name', email: 'public@example.test', assistantFaqs: JSON.stringify([{ id: 'a', question: 'What is special?', answer: 'Verified answer', alternatives: [], published: true, priority: 1 }]) }, skills: { groups: [{ category: 'Programming languages', skills: [{ name: 'PHP', status: 'Familiar' }] }] }, projects: [{ id: 'demo', title: 'Synthetic Tracker', languages: ['PHP'] }] });
  assert.equal(directAssistantAnswer('Who is Shalom?', knowledge).source, 'knowledge');
  assert.match(directAssistantAnswer('What programming languages does he know?', knowledge).content, /PHP — Familiar/);
  assert.equal(directAssistantAnswer('What is special?', knowledge).source, 'faq');
  assert.equal(directAssistantAnswer('What is the weather?', knowledge), null);
  assert.equal(resolveAssistantQuestion('Which technologies does it use?', [{ role: 'user', content: 'Explain Synthetic Tracker' }], knowledge), 'Which technologies does it use? Synthetic Tracker');
});

test('SSE accepts split Unicode/frames, ignores comments and terminates at DONE', async () => {
  const text = ': keepalive\n\ndata: {"content":"Muraho 🌍"}\n\ndata: [DONE]\n\n';
  const bytes = new TextEncoder().encode(text);
  const stream = new ReadableStream({ start(controller) { for (let i = 0; i < bytes.length; i += 3) controller.enqueue(bytes.slice(i, i + 3)); controller.close(); } });
  const events = []; for await (const item of readSSE(stream)) events.push(item);
  assert.deepEqual(events, [{ content: 'Muraho 🌍' }]);
});

test('streamed text appears before completion; cancellation aborts and stale deltas cannot reappear', async () => {
  let state, complete, delta, signal;
  const chat = createConversation({ publish: value => { state = value; }, request: async (_body, options) => { delta = options.onDelta; signal = options.signal; return new Promise(resolve => { complete = resolve; }); } });
  const pending = chat.send('Explain a project', buildAssistantKnowledge());
  assert.equal(state.messages[0].role, 'user'); assert.equal(state.loading, true);
  delta('First real chunk'); assert.equal(state.messages.at(-1).content, 'First real chunk');
  chat.cancel(); assert.equal(signal.aborted, true); assert.equal(state.loading, false);
  chat.clear(); delta('STALE'); complete({ content: 'STALE' }); await pending;
  assert.equal(state.messages.length, 0);
});

test('HTTP streams real provider deltas before completion and invalidates cached publication after authenticated writes', async t => {
  const repository = memoryRepository({ projects: [{ id: 'project', title: 'Synthetic Tracker', description: 'PUBLIC_EVIDENCE' }], articles: [], certificates: [], events: [] });
  let code, release, requestCount = 0;
  const prompts = [];
  const app = createApp({ repository, config: configuration({ ADMIN_EMAIL: 'mock@example.test' }), sendMail: async mail => { code = mail.text.match(/\b\d{6}\b/)[0]; }, ai: async ({ system, message, onDelta }) => {
    requestCount++; prompts.push(system);
    if (message === 'Stream test') { onDelta?.('Real provider delta'); await new Promise(resolve => { release = resolve; }); }
    return 'Synthetic provider response';
  } });
  const server = app.listen(0, '127.0.0.1'); await new Promise(resolve => server.once('listening', resolve));
  t.after(async () => { release?.(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); });
  const url = 'http://127.0.0.1:' + server.address().port;
  const call = (path, body, token) => fetch(url + path, { method: path.includes('/projects/') ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(body) });
  const direct = await call('/api/assistant', { message: 'How can I contact him?' });
  assert.equal((await direct.json()).source, 'knowledge'); assert.equal(requestCount, 0);
  const response = await fetch(url + '/api/assistant', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' }, body: JSON.stringify({ message: 'Stream test' }) });
  const events = readSSE(response.body); const first = await events.next();
  assert.equal(first.value.type, 'delta'); assert.equal(first.value.content, 'Real provider delta');
  release(); const done = await events.next(); assert.equal(done.value.type, 'done'); assert.equal(done.value.source, 'ai'); await events.return();
  await call('/api/assistant', { message: 'Explain Synthetic Tracker' }); assert.match(prompts.at(-1), /PUBLIC_EVIDENCE/);
  await call('/api/request-admin-code', {}); const auth = await (await call('/api/verify-admin-code', { code })).json();
  assert.equal((await call('/api/projects/project', { published: false }, auth.token)).status, 200);
  await call('/api/assistant', { message: 'Explain Synthetic Tracker' }); assert.doesNotMatch(prompts.at(-1), /PUBLIC_EVIDENCE/);
});
