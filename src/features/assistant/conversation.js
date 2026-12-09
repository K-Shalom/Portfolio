import { localAnswer } from './localResponses.js';
export const emptyConversation = () => ({ messages: [], loading: false, notice: null });

// Request generations prevent a cleared conversation from receiving a stale reply.
export function createConversation({ request, publish, local = localAnswer }) {
  let state = emptyConversation(), generation = 0, sequence = 0, controller, last;
  const update = next => { state = next; publish(state); };
  const invalidate = () => { generation++; controller?.abort(); state = { ...state, loading: false }; };
  const clear = () => { invalidate(); update(emptyConversation()); };
  const cancel = () => { invalidate(); update({ ...state, loading: false, notice: 'cancelled' }); };
  async function send(value, knowledge, { language = 'en', useAI = true, preview = false } = {}) {
    const message = typeof value === 'string' ? value.trim() : '';
    if (!message || message.length > 1500 || state.loading) return false;
    performance.clearMarks('assistant:submitted'); performance.mark('assistant:submitted');
    const current = ++generation;
    controller = new AbortController();
    last = [value, knowledge, { language, useAI, preview }];
    const history = state.messages.slice(-6).map(item => ({ role: item.role, content: item.content.slice(0, 1500) }));
    const user = { id: ++sequence, role: 'user', content: message };
    update({ messages: [...state.messages, user].slice(-49), loading: true, notice: null });
    const fallback = local(message, knowledge, language, history);
    const answerId = ++sequence;
    let partial = '';
    let answer = { ...fallback, content: fallback.content.slice(0, 6000), source: 'local' }, notice = preview ? 'preview' : null;
    if (useAI && !preview) {
      try {
        const response = await request({ message, history, language }, { signal: controller.signal, onDelta: delta => {
          if (current !== generation || typeof delta !== 'string') return;
          partial = (partial + delta).slice(0, 6000);
          const pending = { id: answerId, role: 'assistant', content: partial, source: 'ai', partial: true };
          update({ ...state, messages: [...state.messages.filter(item => item.id !== answerId), pending].slice(-50) });
        } });
        if (typeof response.content !== 'string' || !response.content.trim()) throw new Error('Empty answer');
        const source = ['faq', 'knowledge', 'fallback'].includes(response.source) ? response.source : 'ai';
        answer = { content: response.content.slice(0, 6000), actions: response.actions || fallback.actions, source };
        if (source === 'fallback') notice = 'fallback';
      } catch { notice = 'fallback'; }
    }
    if (current !== generation) return false;
    update({ messages: [...state.messages.filter(item => item.id !== answerId), { ...answer, id: answerId, role: 'assistant' }].slice(-50), loading: false, notice });
    return true;
  }
  return { send, clear, invalidate, cancel, retry: () => last && send(...last) };
}
