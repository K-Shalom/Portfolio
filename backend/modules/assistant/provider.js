import { readSSE } from '../../../shared/sse.js';

export async function askProvider({ config, options, system, messages, message, signal, onDelta, timings }) {
  const at = performance.now();
  if (options.ai) return options.ai({ system, messages, message, signal, onDelta });
  const controller = new AbortController();
  const firstDeadline = setTimeout(() => controller.abort(), 8000);
  const deadline = setTimeout(() => controller.abort(), 12000);
  const combined = AbortSignal.any([controller.signal, signal]);
  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST', headers: { Authorization: 'Bearer ' + config.aiKey, 'Content-Type': 'application/json' }, signal: combined,
      body: JSON.stringify({ model: config.model, messages: [{ role: 'system', content: system }, ...messages, { role: 'user', content: message }], max_tokens: 400, temperature: .3, reasoning: { enabled: false }, ...(onDelta ? { stream: true } : {}) }),
    });
    timings.providerHeadersMs = Math.round(performance.now() - at);
    if (!response.ok) throw new Error('Provider unavailable');
    if (!onDelta) {
      const data = await response.json();
      timings.providerCompleteMs = Math.round(performance.now() - at);
      return data.choices?.[0]?.message?.content;
    }
    let content = '';
    for await (const event of readSSE(response.body)) {
      if (event.error) throw new Error('Provider unavailable');
      const delta = event.choices?.[0]?.delta?.content;
      if (typeof delta !== 'string' || !delta) continue;
      if (!content) { clearTimeout(firstDeadline); timings.firstTokenMs = Math.round(performance.now() - at); }
      const part = delta.slice(0, 6000 - content.length);
      content += part; onDelta(part);
      if (content.length >= 6000) break;
    }
    timings.providerCompleteMs = Math.round(performance.now() - at);
    return content;
  } finally { clearTimeout(firstDeadline); clearTimeout(deadline); controller.abort(); }
}
