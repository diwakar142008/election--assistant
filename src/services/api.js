const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5001/api';

const apiFetch = async (endpoint, options = {}) => {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'API Error');
  }

  return response.json();
};

export const electionApi = {
  getSteps: () => apiFetch('/steps'),
  getBooths: () => apiFetch('/booth'),
  getTiming: () => apiFetch('/timing'),
  getQuiz: () => apiFetch('/quiz'),
  chat: (messages, language) => apiFetch('/chat', {
    method: 'POST',
    body: JSON.stringify({ messages, language }),
  }),
  searchVoter: (query) => apiFetch(`/voter-search?query=${encodeURIComponent(query)}`),
  getSuggestions: () => apiFetch('/voting-suggestions'),
  checkViolation: (situation, language) => apiFetch('/check-violation', {
    method: 'POST',
    body: JSON.stringify({ situation, language }),
  }),
  chatStream: async (messages, language, onChunk) => {
    const response = await fetch(`${API_URL}/chat-stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, language }),
    });
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullText = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value);
      fullText += chunk;
      onChunk(chunk, fullText);
    }
  },
  generateEmail: (issueType, description) => apiFetch('/generate-email', {
    method: 'POST',
    body: JSON.stringify({ issueType, description }),
  }),
};
