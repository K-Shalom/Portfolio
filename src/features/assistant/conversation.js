import { localAnswer } from './localResponses.js';
export const emptyConversation = () => ({ messages: [], loading: false, notice: null });

// Request generations prevent a cleared conversation from receiving a stale reply.
export function createConversation({ request, publish, local = localAnswer }) {
  let state = emptyConversation(), generation = 0, sequence = 0;
  const update = next => { state = next; publish(state); };
  const invalidate = () => { generation++; state = { ...state, loading: false }; };
  const clear = () => { invalidate(); update(emptyConversation()); };
  async function send(value, knowledge, { language = 'en', useAI = true, preview = false } = {}) {
    const message = typeof value === 'string' ? value.trim() : '';
    if (!message || message.length > 1500 || state.loading) return false;
    const current = ++generation;
    const history = state.messages.slice(-6).map(item => ({ role: item.role, content: item.content.slice(0, 1500) }));
    const user = { id: ++sequence, role: 'user', content: message };
    update({ messages: [...state.messages, user].slice(-49), loading: true, notice: null });
    const fallback = local(message, knowledge, language, history);
    let answer = { ...fallback, content: fallback.content.slice(0, 6000), source: 'local' }, notice = preview ? 'preview' : null;
    if (useAI && !preview) {
      try {
        const response = await request({ message, history, language });
        if (typeof response.content !== 'string' || !response.content.trim()) throw new Error('Empty answer');
        answer = { content: response.content.slice(0, 6000), actions: fallback.actions, source: response.source === 'faq' ? 'faq' : 'ai' };
      } catch { notice = 'fallback'; }
    }
    if (current !== generation) return false;
    update({ messages: [...state.messages, { ...answer, id: ++sequence, role: 'assistant' }].slice(-50), loading: false, notice });
    return true;
  }
  return { send, clear, invalidate };
}
