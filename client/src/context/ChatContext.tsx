import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Conversation, Message, ModelInfo, UserSettings, FileAttachment, ResearchSource, CanvasData } from '../types';
import { storage } from '../utils/storage';
import { FALLBACK_MODELS, streamChatDirect } from '../utils/aiClient';

interface ChatContextType {
  conversations: Conversation[];
  activeConversation: Conversation | null;
  activeConversationId: string | null;
  activeModel: string;
  models: ModelInfo[];
  isGenerating: boolean;
  streamingContent: string;
  settings: UserSettings;
  sidebarOpen: boolean;
  voiceModalOpen: boolean;
  settingsModalOpen: boolean;
  shareModalOpen: boolean;
  searchQuery: string;
  attachedFiles: FileAttachment[];
  isUploading: boolean;
  errorMessage: string | null;
  deepResearchEnabled: boolean;
  currentResearchStep: string | null;
  currentResearchSources: ResearchSource[];

  canvasOpen: boolean;
  canvasData: CanvasData | null;
  persona: string;

  setSearchQuery: (query: string) => void;
  setSidebarOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  setVoiceModalOpen: (open: boolean) => void;
  setSettingsModalOpen: (open: boolean) => void;
  setShareModalOpen: (open: boolean) => void;
  setActiveModel: (model: string) => void;
  setAttachedFiles: React.Dispatch<React.SetStateAction<FileAttachment[]>>;
  setErrorMessage: (msg: string | null) => void;
  setDeepResearchEnabled: (val: boolean | ((prev: boolean) => boolean)) => void;
  setCanvasOpen: (open: boolean) => void;
  openCanvas: (language: string, code: string, title?: string) => void;
  closeCanvas: () => void;
  updateCanvasCode: (code: string) => void;
  exportChat: (format: 'markdown' | 'text' | 'json') => void;
  setPersona: (persona: string) => void;

  createNewChat: () => void;
  selectConversation: (id: string) => Promise<void>;
  sendMessage: (content: string, customAttachments?: FileAttachment[]) => Promise<void>;
  regenerateResponse: () => Promise<void>;
  stopGenerating: () => void;
  deleteConversation: (id: string) => Promise<void>;
  clearAllConversations: () => Promise<void>;
  togglePinConversation: (id: string) => Promise<void>;
  renameConversation: (id: string, newTitle: string) => Promise<void>;
  rateMessage: (messageId: string, rating: 'up' | 'down') => Promise<void>;
  editAndResend: (messageId: string, newContent: string) => Promise<void>;
  uploadFiles: (files: FileList | File[]) => Promise<void>;
  updateSettings: (newSettings: Partial<UserSettings>) => Promise<void>;
}

const defaultSettings: UserSettings = {
  theme: 'dark',
  systemPrompt: '',
  temperature: 0.7,
  voiceName: '',
  speechRate: 1.0,
  speechPitch: 1.0,
  autoSpeak: false,
  language: 'en-US',
  soundEffects: true,
  fontSize: 'md',
  inceptionApiKey: '',
  atriaApiKey: '',
  customApiBaseUrl: '',
  elevenLabsVoiceId: 'EXAVITQu4vr4xnSDxMaL',
  useElevenLabs: true,
};

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [activeModel, setActiveModel] = useState<string>('mercury-2');
  const [models, setModels] = useState<ModelInfo[]>(FALLBACK_MODELS);
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [settings, setSettings] = useState<UserSettings>(() => {
    const local = storage.getSettings();
    return { ...defaultSettings, ...local };
  });
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [attachedFiles, setAttachedFiles] = useState<FileAttachment[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [deepResearchEnabled, setDeepResearchEnabled] = useState(false);
  const [currentResearchStep, setCurrentResearchStep] = useState<string | null>(null);
  const [currentResearchSources, setCurrentResearchSources] = useState<ResearchSource[]>([]);
  const [canvasOpen, setCanvasOpen] = useState(false);
  const [canvasData, setCanvasData] = useState<CanvasData | null>(null);
  const [persona, setPersona] = useState('default');

  const abortControllerRef = useRef<AbortController | null>(null);

  // Apply Theme
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else if (settings.theme === 'light') {
      root.classList.remove('dark');
    } else {
      // system
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  }, [settings.theme]);

  // Load models & settings & conversations on mount
  useEffect(() => {
    fetchModels();
    fetchSettings();
    fetchConversations();

    // Auto collapse sidebar on small mobile screens
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  }, []);

  const fetchModels = async () => {
    try {
      const res = await fetch('/api/models');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.models) && data.models.length > 0) {
          setModels(data.models);
          if (data.defaultModel) {
            setActiveModel(data.defaultModel);
          }
          return;
        }
      }
    } catch {
      // Vercel / standalone mode
    }
    setModels(FALLBACK_MODELS);
  };

  const fetchSettings = async () => {
    const local = storage.getSettings();
    if (Object.keys(local).length > 0) {
      setSettings((prev) => ({ ...prev, ...local }));
    }

    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const data = await res.json();
        if (data && typeof data === 'object' && Object.keys(data).length > 0) {
          setSettings((prev) => {
            const merged = { ...prev, ...data, ...local };
            storage.saveSettings(merged);
            return merged;
          });
        }
      }
    } catch {
      // Vercel / standalone mode
    }
  };

  const fetchConversations = async () => {
    try {
      const res = await fetch('/api/conversations');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setConversations(data);
          storage.saveConversations(data);
          return;
        }
      }
    } catch {
      // Vercel / standalone mode
    }
    const local = storage.getConversations();
    setConversations(local);
  };

  const selectConversation = async (id: string) => {
    setActiveConversationId(id);
    try {
      const res = await fetch(`/api/conversations/${id}`);
      if (res.ok) {
        const data = await res.json();
        if (data && data.id) {
          setActiveConversation(data);
          if (data.model) {
            setActiveModel(data.model);
          }
          return;
        }
      }
    } catch {
      // Vercel / offline mode
    }
    const local = storage.getConversation(id);
    if (local) {
      setActiveConversation(local);
      if (local.model) {
        setActiveModel(local.model);
      }
    }
  };

  const createNewChat = () => {
    setActiveConversationId(null);
    setActiveConversation(null);
    setStreamingContent('');
    setIsGenerating(false);
    setAttachedFiles([]);
    setErrorMessage(null);
  };

  const updateSettings = async (newSettings: Partial<UserSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      storage.saveSettings(updated);
      return updated;
    });

    try {
      await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings),
      });
    } catch {
      // Vercel / offline mode
    }
  };

  const uploadFiles = async (files: FileList | File[]) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    setErrorMessage(null);

    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append('files', files[i]);
    }

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        throw new Error('File upload failed');
      }

      const data = await res.json();
      if (data.files && data.files.length > 0) {
        setAttachedFiles((prev) => [...prev, ...data.files]);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'File upload error');
    } finally {
      setIsUploading(false);
    }
  };

  const sendMessage = async (content: string, customAttachments?: FileAttachment[]) => {
    const filesToSend = customAttachments || attachedFiles;
    if (!content.trim() && filesToSend.length === 0) return;

    setErrorMessage(null);
    setIsGenerating(true);
    setStreamingContent('');

    // Clear attached files
    setAttachedFiles([]);

    const tempUserMsgId = 'temp-' + Date.now();
    const optimisticUserMsg: Message = {
      id: tempUserMsgId,
      conversation_id: activeConversationId || '',
      role: 'user',
      content,
      attachments: filesToSend,
      created_at: Date.now(),
      model: activeModel,
    };

    // Optimistically update conversation state
    setActiveConversation((prev) => {
      const existing = prev ? prev.messages || [] : [];
      return {
        id: prev?.id || '',
        title: prev?.title || content.slice(0, 30) || 'New Chat',
        model: activeModel,
        pinned: prev?.pinned || false,
        created_at: prev?.created_at || Date.now(),
        updated_at: Date.now(),
        messages: [...existing, optimisticUserMsg],
      };
    });

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      setCurrentResearchStep(null);
      setCurrentResearchSources([]);

      let effectiveSystemPrompt = settings.systemPrompt || '';
      if (persona === 'coder') {
        effectiveSystemPrompt += '\n[Role: Principal Software Architect. Focus on production-grade, clean, modern code with concise explanations. No unnecessary chatter.]';
      } else if (persona === 'tutor') {
        effectiveSystemPrompt += '\n[Role: Expert Academic Professor & Exam Tutor. Provide pedagogical step-by-step explanations, clean exam drawings, and structured study notes.]';
      } else if (persona === 'creative') {
        effectiveSystemPrompt += '\n[Role: Master Creative Writer. Use evocative storytelling, vivid imagery, and engaging prose.]';
      } else if (persona === 'concise') {
        effectiveSystemPrompt += '\n[Role: Ultra-Concise Assistant. Provide direct, bulleted, no-fluff answers with maximum density.]';
      }

      const currentApiKey = activeModel === 'Atria-Dawn'
        ? settings.atriaApiKey
        : settings.inceptionApiKey;

      let backendSucceeded = false;

      // 1. Attempt backend SSE stream
      try {
        const res = await fetch('/api/chat/stream', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(currentApiKey ? { 'x-api-key': currentApiKey } : {}),
          },
          body: JSON.stringify({
            conversationId: activeConversationId,
            message: content,
            model: activeModel,
            apiKey: currentApiKey,
            attachments: filesToSend,
            deepResearch: deepResearchEnabled,
            systemPrompt: effectiveSystemPrompt || undefined,
            temperature: settings.temperature,
          }),
          signal: abortController.signal,
        });

        // Check if response is valid SSE (not HTML fallback or 404/500 from Vercel)
        const contentType = res.headers.get('content-type') || '';
        if (res.ok && (contentType.includes('text/event-stream') || contentType.includes('text/plain'))) {
          backendSucceeded = true;
          const reader = res.body?.getReader();
          const decoder = new TextDecoder('utf-8');
          let currentBuffer = '';
          let accumulatedAssistantText = '';
          let assistantMsgId = '';
          let realConvId = activeConversationId;
          let streamedSources: ResearchSource[] = [];

          while (reader) {
            const { done, value } = await reader.read();
            if (done) break;

            currentBuffer += decoder.decode(value, { stream: true });
            const lines = currentBuffer.split('\n');
            currentBuffer = lines.pop() || '';

            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed.startsWith('data: ')) continue;
              const jsonStr = trimmed.slice(6);
              try {
                const data = JSON.parse(jsonStr);

                if (data.type === 'start') {
                  realConvId = data.conversationId;
                  assistantMsgId = data.assistantMessageId;
                  setActiveConversationId(data.conversationId);
                } else if (data.type === 'research_step') {
                  setCurrentResearchStep(data.step || null);
                } else if (data.type === 'research_sources') {
                  if (Array.isArray(data.sources)) {
                    streamedSources = data.sources;
                    setCurrentResearchSources(data.sources);
                  }
                } else if (data.type === 'chunk') {
                  accumulatedAssistantText += data.chunk;
                  setStreamingContent(accumulatedAssistantText);
                } else if (data.type === 'title_updated') {
                  if (data.title) {
                    setActiveConversation((prev) => prev ? { ...prev, title: data.title } : prev);
                    fetchConversations();
                  }
                } else if (data.type === 'done') {
                  assistantMsgId = data.messageId || assistantMsgId;
                  const sourcesToSave = data.researchSources || streamedSources;
                  const completeAssistantMsg: Message = {
                    id: assistantMsgId,
                    conversation_id: realConvId || '',
                    role: 'assistant',
                    content: data.fullText || accumulatedAssistantText,
                    research_sources: sourcesToSave.length > 0 ? sourcesToSave : undefined,
                    created_at: Date.now(),
                    model: activeModel,
                  };

                  setActiveConversation((prev) => {
                    if (!prev) return null;
                    const filtered = (prev.messages || []).filter((m) => m.id !== tempUserMsgId);
                    const actualUserMsg = { ...optimisticUserMsg, conversation_id: realConvId || '' };
                    const updated = {
                      ...prev,
                      id: realConvId || prev.id,
                      messages: [...filtered, actualUserMsg, completeAssistantMsg],
                    };
                    storage.saveConversation(updated);
                    return updated;
                  });

                  setStreamingContent('');
                  setCurrentResearchStep(null);
                  fetchConversations();
                } else if (data.type === 'error') {
                  setErrorMessage(data.error || 'AI generation failed');
                }
              } catch (e) {
                // ignore
              }
            }
          }
        }
      } catch (err: any) {
        if (abortController.signal.aborted) return;
        backendSucceeded = false;
      }

      // 2. Direct client-side streaming fallback (For Vercel / serverless deployments)
      if (!backendSucceeded && !abortController.signal.aborted) {
        if (!currentApiKey || !currentApiKey.trim()) {
          setSettingsModalOpen(true);
          setErrorMessage('?? Please add your Inception or Atria API Key in Settings to start chatting.');
          return;
        }

        const historyMessages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }> = (
          activeConversation?.messages || []
        )
          .filter((m) => m.id !== tempUserMsgId)
          .map((m) => ({
            role: m.role as 'user' | 'assistant',
            content: m.content,
          }));
        historyMessages.push({ role: 'user', content });

        let accumulatedAssistantText = '';
        await streamChatDirect({
          model: activeModel,
          messages: historyMessages,
          systemPrompt: effectiveSystemPrompt,
          temperature: settings.temperature,
          apiKey: currentApiKey,
          customBaseUrl: settings.customApiBaseUrl,
          signal: abortController.signal,
          onChunk: (chunk) => {
            accumulatedAssistantText += chunk;
            setStreamingContent(accumulatedAssistantText);
          },
          onDone: (fullText) => {
            const finalConvId = activeConversationId || 'conv-' + Date.now();
            setActiveConversationId(finalConvId);

            const completeAssistantMsg: Message = {
              id: 'msg-' + Date.now(),
              conversation_id: finalConvId,
              role: 'assistant',
              content: fullText,
              created_at: Date.now(),
              model: activeModel,
            };

            const actualUserMsg: Message = {
              ...optimisticUserMsg,
              conversation_id: finalConvId,
            };

            const existingMessages = (activeConversation?.messages || []).filter((m) => m.id !== tempUserMsgId);
            const updatedConv: Conversation = {
              id: finalConvId,
              title: activeConversation?.title && activeConversation.title !== 'New Chat'
                ? activeConversation.title
                : content.slice(0, 30) || 'New Chat',
              model: activeModel,
              pinned: activeConversation?.pinned || false,
              created_at: activeConversation?.created_at || Date.now(),
              updated_at: Date.now(),
              messages: [...existingMessages, actualUserMsg, completeAssistantMsg],
            };

            setActiveConversation(updatedConv);
            storage.saveConversation(updatedConv);
            setConversations(storage.getConversations());
            setStreamingContent('');
          },
          onError: (err: any) => {
            console.error('Direct streaming error:', err);
            setErrorMessage(err.message || 'AI request failed');
          },
        });
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error('Chat error:', err);
        setErrorMessage(err.message || 'Something went wrong while generating response.');
      }
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  };

  const regenerateResponse = async () => {
    if (!activeConversation || !activeConversation.messages || activeConversation.messages.length === 0) return;
    
    // Find last user message
    const msgs = [...activeConversation.messages];
    const lastUserMsgIndex = msgs.map(m => m.role).lastIndexOf('user');
    if (lastUserMsgIndex === -1) return;

    const userMsg = msgs[lastUserMsgIndex];
    // Trim out messages after and including the last assistant response
    const trimmedMessages = msgs.slice(0, lastUserMsgIndex);
    setActiveConversation((prev) => prev ? { ...prev, messages: trimmedMessages } : null);

    // Resend user message content
    await sendMessage(userMsg.content, userMsg.attachments);
  };

  const stopGenerating = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsGenerating(false);

    // Finalize whatever was generated so far
    if (streamingContent && activeConversationId) {
      const assistantMsg: Message = {
        id: 'stopped-' + Date.now(),
        conversation_id: activeConversationId,
        role: 'assistant',
        content: streamingContent + ' [Generation stopped]',
        created_at: Date.now(),
        model: activeModel,
      };

      setActiveConversation((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          messages: [...(prev.messages || []), assistantMsg],
        };
      });
      setStreamingContent('');
    }
  };

  const deleteConversation = async (id: string) => {
    storage.deleteConversation(id);
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeConversationId === id) {
      createNewChat();
    }
    try {
      await fetch(`/api/conversations/${id}`, { method: 'DELETE' });
    } catch {
      // Vercel / offline mode
    }
  };

  const clearAllConversations = async () => {
    storage.clearAllConversations();
    setConversations([]);
    createNewChat();
    try {
      await fetch('/api/conversations', { method: 'DELETE' });
    } catch {
      // Vercel / offline mode
    }
  };

  const togglePinConversation = async (id: string) => {
    const conv = conversations.find((c) => c.id === id);
    if (!conv) return;
    const newPinned = !conv.pinned;
    const updated = { ...conv, pinned: newPinned };
    storage.saveConversation(updated);
    setConversations((prev) => prev.map((c) => (c.id === id ? updated : c)));
    if (activeConversation?.id === id) {
      setActiveConversation((prev) => (prev ? { ...prev, pinned: newPinned } : null));
    }
    try {
      await fetch(`/api/conversations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pinned: newPinned }),
      });
    } catch {
      // Vercel / offline mode
    }
  };

  const renameConversation = async (id: string, newTitle: string) => {
    if (!newTitle.trim()) return;
    const conv = conversations.find((c) => c.id === id);
    if (conv) {
      const updated = { ...conv, title: newTitle };
      storage.saveConversation(updated);
      setConversations((prev) => prev.map((c) => (c.id === id ? updated : c)));
    }
    if (activeConversation?.id === id) {
      setActiveConversation((prev) => (prev ? { ...prev, title: newTitle } : null));
    }
    try {
      await fetch(`/api/conversations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle }),
      });
    } catch {
      // Vercel / offline mode
    }
  };

  const rateMessage = async (messageId: string, rating: 'up' | 'down') => {
    try {
      await fetch(`/api/messages/${messageId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating }),
      });

      setActiveConversation((prev) => {
        if (!prev || !prev.messages) return prev;
        return {
          ...prev,
          messages: prev.messages.map((m) =>
            m.id === messageId ? { ...m, rating } : m
          ),
        };
      });
    } catch (e) {
      console.error('Failed to rate message', e);
    }
  };

  const editAndResend = async (messageId: string, newContent: string) => {
    if (!activeConversation || !activeConversation.messages) return;
    const msgIndex = activeConversation.messages.findIndex((m) => m.id === messageId);
    if (msgIndex === -1) return;

    // Slice up to this message
    const trimmedMessages = activeConversation.messages.slice(0, msgIndex);
    setActiveConversation((prev) => prev ? { ...prev, messages: trimmedMessages } : null);

    await sendMessage(newContent);
  };

  const openCanvas = (language: string, code: string, title?: string) => {
    setCanvasData({ language, code, title: title || `${language.toUpperCase()} Canvas` });
    setCanvasOpen(true);
  };

  const closeCanvas = () => {
    setCanvasOpen(false);
  };

  const updateCanvasCode = (code: string) => {
    setCanvasData((prev) => (prev ? { ...prev, code } : null));
  };

  const exportChat = (format: 'markdown' | 'text' | 'json') => {
    if (!activeConversation) return;
    const title = activeConversation.title || 'chat';
    const msgs = activeConversation.messages || [];

    if (format === 'markdown') {
      let md = `# ${title}\n\n`;
      msgs.forEach((m) => {
        const sender = m.role === 'user' ? 'User' : 'Siri GPT';
        md += `### ${sender}\n${m.content}\n\n---\n\n`;
      });
      const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${title.toLowerCase().replace(/[^a-z0-9]/g, '-')}.md`;
      a.click();
      URL.revokeObjectURL(url);
    } else if (format === 'text') {
      let txt = `${title}\n${'='.repeat(Math.max(title.length, 10))}\n\n`;
      msgs.forEach((m) => {
        const sender = m.role === 'user' ? 'User' : 'Siri GPT';
        txt += `[${sender}]:\n${m.content}\n\n`;
      });
      const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${title.toLowerCase().replace(/[^a-z0-9]/g, '-')}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    } else if (format === 'json') {
      const jsonStr = JSON.stringify(activeConversation, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${title.toLowerCase().replace(/[^a-z0-9]/g, '-')}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <ChatContext.Provider
      value={{
        conversations,
        activeConversation,
        activeConversationId,
        activeModel,
        models,
        isGenerating,
        streamingContent,
        settings,
        sidebarOpen,
        voiceModalOpen,
        settingsModalOpen,
        shareModalOpen,
        searchQuery,
        attachedFiles,
        isUploading,
        errorMessage,
        deepResearchEnabled,
        currentResearchStep,
        currentResearchSources,

        canvasOpen,
        canvasData,
        persona,

        setSearchQuery,
        setSidebarOpen,
        setVoiceModalOpen,
        setSettingsModalOpen,
        setShareModalOpen,
        setActiveModel,
        setAttachedFiles,
        setErrorMessage,
        setDeepResearchEnabled,
        setCanvasOpen,
        openCanvas,
        closeCanvas,
        updateCanvasCode,
        exportChat,
        setPersona,

        createNewChat,
        selectConversation,
        sendMessage,
        regenerateResponse,
        stopGenerating,
        deleteConversation,
        clearAllConversations,
        togglePinConversation,
        renameConversation,
        rateMessage,
        editAndResend,
        uploadFiles,
        updateSettings,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};
