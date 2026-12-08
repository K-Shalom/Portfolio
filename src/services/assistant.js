import { API_BASE } from './api.js';
import { reviewPreview } from '../config/runtime.js';
import { readSSE } from '../../shared/sse.js';

export async function requestAssistant(body, { signal, onDelta } = {}) {
  if (reviewPreview) throw new Error('Read-only preview');
  for (const name of ['start', 'headers', 'first-text', 'done', 'rendered']) performance.clearMarks('assistant:' + name);
  performance.mark('assistant:start');
  const response = await fetch(API_BASE + '/api/assistant', {
    method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
    body: JSON.stringify(body), signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(16000)]) : AbortSignal.timeout(16000),
  });
  performance.mark('assistant:headers');
  if (!response.ok) throw new Error('Assistant unavailable');
  if (!response.headers.get('content-type')?.includes('text/event-stream')) { const data = await response.json(); performance.mark('assistant:done'); return data; }
  for await (const event of readSSE(response.body)) {
    if (event.type === 'delta' && typeof event.content === 'string') { if (!performance.getEntriesByName('assistant:first-text').length) performance.mark('assistant:first-text'); onDelta?.(event.content); }
    if (event.type === 'done') { performance.mark('assistant:done'); return event; }
  }
  throw new Error('Incomplete response');
}
