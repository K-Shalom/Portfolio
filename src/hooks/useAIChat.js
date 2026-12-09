import { useEffect, useState } from 'react';
import { requestAssistant } from '../services/assistant';
import { reviewPreview } from '../config/runtime';
import { buildAssistantKnowledge } from '../../shared/assistantKnowledge.js';
import { createConversation, emptyConversation } from '../features/assistant/conversation.js';

export function useAIChat(knowledge = buildAssistantKnowledge(), options = {}) {
  const [state, setState] = useState(emptyConversation);
  const [conversation] = useState(() => createConversation({
    request: requestAssistant, publish: setState,
  }));
  useEffect(() => () => conversation.invalidate(), [conversation]);
  useEffect(() => {
    if (state.messages.at(-1)?.role === 'assistant') { performance.clearMarks('assistant:rendered'); performance.mark('assistant:rendered'); }
  }, [state.messages]);
  return { ...state, sendMessage: value => conversation.send(value, knowledge, { ...options, preview: reviewPreview }), clearChat: conversation.clear, cancel: conversation.cancel, retry: conversation.retry };
}
