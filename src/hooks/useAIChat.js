import { useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import { reviewPreview } from '../config/runtime';
import { buildAssistantKnowledge } from '../../shared/assistantKnowledge.js';
import { createConversation, emptyConversation } from '../features/assistant/conversation.js';

export function useAIChat(knowledge = buildAssistantKnowledge(), options = {}) {
  const [state, setState] = useState(emptyConversation);
  const [conversation] = useState(() => createConversation({
    request: body => apiRequest('/api/assistant', { method: 'POST', body }), publish: setState,
  }));
  useEffect(() => () => conversation.invalidate(), [conversation]);
  return { ...state, sendMessage: value => conversation.send(value, knowledge, { ...options, preview: reviewPreview }), clearChat: conversation.clear };
}
