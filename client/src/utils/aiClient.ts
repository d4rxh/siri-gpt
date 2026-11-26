import { ModelInfo, Message } from '../types';

export const FALLBACK_MODELS: ModelInfo[] = [
  {
    id: 'mercury-2',
    name: 'Mercury 2 (Diffusion LLM)',
    provider: 'Inception',
    description: 'Breakthrough discrete diffusion model. 5-10x faster response generation with exceptional quality.',
    contextLength: '128,000 tokens',
    badge: '10x Ultra Fast',
    speed: 'Ultra Fast',
    recommended: true,
  },
  {
    id: 'mercury-2.5',
    name: 'Mercury 2.5 Pro',
    provider: 'Inception',
    description: 'Expanded 260K context window with enhanced deep reasoning, coding capabilities, and structured logic.',
    contextLength: '260,000 tokens',
    badge: 'Deep Reasoning',
    speed: 'Ultra Fast',
  },
  {
    id: 'Atria-Dawn',
    name: 'Atria-Dawn',
    provider: 'Atria',
    description: 'Atria ASI flagship conversational model designed for analytical depth and nuanced understanding.',
    contextLength: '64,000 tokens',
    badge: 'Atria ASI',
    speed: 'Standard',
  },
];

export const DEFAULT_CLIENT_SYSTEM_PROMPT = `You are Siri GPT, an advanced conversational AI assistant inspired by Apple aesthetics and ChatGPT functionality.
Your personality is articulate, friendly, concise, and helpful.
Format responses in clean Markdown with bold text, bullet points, and code blocks with language tags when appropriate.
If the user asks for educational diagrams or charts (e.g. Demand/Supply curve, math/science graphs), include textbook markdown image links like:
\`![Diagram](https://image.pollinations.ai/prompt/{URL_ENCODED_ENGLISH_PROMPT}?width=1024&height=768&nologo=true)\` and explain pen-and-paper drawing steps.`;

export interface StreamChatDirectOptions {
  model: string;
  messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>;
  systemPrompt?: string;
  temperature?: number;
  apiKey: string;
  customBaseUrl?: string;
  signal?: AbortSignal;
  onChunk: (chunk: string) => void;
  onDone: (fullText: string) => void;
  onError: (err: any) => void;
}

export async function streamChatDirect({
  model,
  messages,
  systemPrompt = DEFAULT_CLIENT_SYSTEM_PROMPT,
  temperature = 0.7,
  apiKey,
  customBaseUrl,
  signal,
  onChunk,
  onDone,
  onError,
}: StreamChatDirectOptions) {
  if (!apiKey || !apiKey.trim()) {
    try {
      const lastMsg = messages[messages.length - 1]?.content || 'Hello';
      const prompt = encodeURIComponent(lastMsg);
      const sys = encodeURIComponent(systemPrompt || DEFAULT_CLIENT_SYSTEM_PROMPT);
      const res = await fetch(`https://text.pollinations.ai/${prompt}?system=${sys}&model=openai`);
      if (res.ok) {
        const fullText = await res.text();
        onChunk(fullText);
        onDone(fullText);
        return;
      }
    } catch {}
    onError(new Error('API Key is missing. Please add your Inception or Atria API Key in Settings to start chatting.'));
    return;
  }

  const isAtria = model === 'Atria-Dawn';
  const defaultBaseUrl = isAtria
    ? 'https://api.atria-asi.ai/v1'
    : 'https://api.inceptionlabs.ai/v1';

  const baseUrl = (customBaseUrl && customBaseUrl.trim()) ? customBaseUrl.trim() : defaultBaseUrl;

  const formattedMessages: Array<{ role: string; content: string }> = [];
  if (systemPrompt) {
    formattedMessages.push({ role: 'system', content: systemPrompt });
  }
  formattedMessages.push(...messages);

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey.trim()}`,
      },
      body: JSON.stringify({
        model,
        messages: formattedMessages,
        temperature,
        stream: true,
      }),
      signal,
    });

    if (!response.ok) {
      let errDetails = '';
      try {
        const errJson = await response.json();
        errDetails = errJson?.error?.message || JSON.stringify(errJson);
      } catch {
        errDetails = (await response.text()) || `HTTP ${response.status}`;
      }
      throw new Error(`AI API error (${response.status}): ${errDetails}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('Streaming not supported by browser environment.');
    }

    const decoder = new TextDecoder('utf-8');
    let accumulatedText = '';
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith('data: ')) continue;
        const dataStr = trimmed.slice(6);
        if (dataStr === '[DONE]') continue;

        try {
          const parsed = JSON.parse(dataStr);
          const delta = parsed?.choices?.[0]?.delta?.content;
          if (delta) {
            accumulatedText += delta;
            onChunk(delta);
          }
        } catch {
          // ignore partial chunks
        }
      }
    }

    onDone(accumulatedText);
  } catch (err: any) {
    if (signal?.aborted) {
      return;
    }
    onError(err);
  }
}
