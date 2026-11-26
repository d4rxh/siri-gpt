export type Role = 'user' | 'assistant' | 'system';

export interface FileAttachment {
  id: string;
  name: string;
  size: number;
  type: string;
  isImage: boolean;
  isText: boolean;
  content?: string;
  dataUrl?: string;
}

export interface CanvasData {
  language: string;
  code: string;
  title?: string;
}

export interface ResearchSource {
  id: number;
  title: string;
  url: string;
  snippet: string;
  source: string;
  domain: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: Role;
  content: string;
  attachments?: FileAttachment[];
  research_sources?: ResearchSource[];
  rating?: 'up' | 'down' | null;
  model?: string;
  created_at: number;
}

export interface Conversation {
  id: string;
  title: string;
  model: string;
  pinned: boolean;
  created_at: number;
  updated_at: number;
  message_count?: number;
  last_message?: string;
  messages?: Message[];
}

export interface ModelInfo {
  id: string;
  name: string;
  provider: 'Inception' | 'Atria';
  description: string;
  contextLength: string;
  badge?: string;
  speed: 'Ultra Fast' | 'Standard';
  recommended?: boolean;
}

export interface UserSettings {
  theme: 'dark' | 'light' | 'system';
  systemPrompt: string;
  temperature: number;
  voiceName: string;
  speechRate: number;
  speechPitch: number;
  autoSpeak: boolean;
  language: string;
  soundEffects: boolean;
  fontSize: 'sm' | 'md' | 'lg';
  inceptionApiKey?: string;
  atriaApiKey?: string;
  customApiBaseUrl?: string;
  elevenLabsVoiceId?: string;
  useElevenLabs?: boolean;
}

export type VoiceState = 'idle' | 'listening' | 'thinking' | 'speaking';
