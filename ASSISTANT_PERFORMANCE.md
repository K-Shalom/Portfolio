# Assistant UI and performance evidence — December 9, 2026

Local staging PostgreSQL and the configured free OpenRouter model; public data only, no writes. Actual samples, not latency guarantees. Before/after are sequential runs, not a controlled provider benchmark.

| Question | Before total ms | After total ms | First streamed text ms | After source |
| --- | ---: | ---: | ---: | --- |
| Who is Shalom? | 18095 (failed) | 884 | — | knowledge |
| What programming languages does he know? | 5857 (failed) | 85 | — | knowledge / warm cache |
| Tell me about MyIkibina. | 2293 | 3586 | 1657 | ai |
| How does Menyesha work? | 2905 | 1225 | 1028 | ai / warm cache |
| How can I contact him? | 2420 | 9 | — | knowledge / warm cache |
| Which technologies does it use? | 15702 (failed) | 8023 | — | fallback / warm cache |

Repeated warm Who/contact:13ms/7ms with zero queries/provider calls. First Who request884ms includes663ms DB read; not a warm-cache measurement. Baseline five concurrent queries/request took up to2800ms, affected by pool/connection queueing; provider consumed most remaining time. Before prompt18670 chars; after5213 chars (follow-up5687), construction1–2ms. After Menyesha provider headers887ms, first token1016ms, complete1213ms. MyIkibina provider first token1279ms, complete3207ms. Follow-up generated no text before8s first-token deadline, then honest fallback; not an AI success. No model-speed guarantee or paid retry. No private request/answer bodies or credentials retained in measurement output.

Local database readiness: before4978ms, after4817ms, outside request timing. This is pool/schema readiness, not Render cold-start latency. Render cold start not measured; production is suspended. UI confirms immediate user message/typing and independent scrolling. Development-only numeric DOM instrumentation measured real browser frontend handling0.6ms, warm request43.1ms and post-response DOM commit34.7ms. First uncached browser sample: handling2.5ms, request632.1ms, post-response commit23.4ms. These are observed DOM-commit delays, not guaranteed pixel-paint times. Raw browser Performance API is unavailable to automation; instrumentation exposes numeric timings only, no content or credentials. Before exact browser-stage milliseconds were not captured; baseline HTTP totals remain measured.

Actual browser evidence: one rendered assistant,330×480px, header56px, launcher48px, right/bottom CSS24px. Welcome/suggestions, light/dark, Enter/Shift+Enter, Stop, Retry, Escape/focus and EN/RW checked. Embedded390/768 widths fit with accessible input; physical-device keyboard/Safari not tested. Actual localhost AI answered the RP software/IoT analysis question; MyIkibina/Menyesha published records are absent in the current8-project inventory, so responses must acknowledge missing details. Before/after JPEGs in ignored `.local-state/assistant-evidence/`; no generated mockups. Synthetic fixture checksum must remain unchanged.

Streaming protocol reference: [OpenRouter streaming](https://openrouter.ai/docs/api_reference/streaming); current free router [openrouter/free](https://openrouter.ai/openrouter/free). Availability/latency remain provider-controlled.
