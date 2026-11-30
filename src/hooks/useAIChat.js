import { apiRequest } from '../services/api';
import { useState, useCallback } from 'react';
import { generateLocalResponse } from '../features/assistant/localResponses';



export function useAIChat() {
  const [messages, setMessages] = useState(() => [
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Hey! 👋 I\'m Shalom\'s (Shalx) AI Assistant. Ask me about his projects, skills, experience, or anything else!',
      timestamp: Date.now(),
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const sendMessage = useCallback(async (userMessage) => {
    if (!userMessage.trim()) return;



    // Add user message
    const newUserMsg = {
      id: Date.now(),
      role: 'user',
      content: userMessage,
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, newUserMsg]);
    setLoading(true);
    setError(null);

    try {
      const data = await apiRequest('/api/assistant', { method: 'POST', body: {
        message: userMessage.trim().slice(0, 1500),
        history: messages.filter(m => m.id !== 'welcome').slice(-6).map(m => ({ role: m.role, content: m.content.slice(0, 1500) })),
      } });
      const assistantMessage = data.content || 'Sorry, I could not process that.';

      const newAssistantMsg = {
        id: Date.now() + 1,
        role: 'assistant',
        content: assistantMessage,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, newAssistantMsg]);
    } catch (err) {
      void err;
      // Fallback response on error
      const assistantReply = generateLocalResponse(userMessage);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'assistant',
          content: assistantReply,
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  }, [messages]);

  const clearChat = useCallback(() => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: 'Hey! 👋 I\'m Shalom\'s AI Assistant. Ask me about his projects, skills, experience, or anything else!',
        timestamp: Date.now(),
      },
    ]);
    setError(null);
  }, []);

  return { messages, loading, error, sendMessage, clearChat };
}
