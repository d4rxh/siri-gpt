import React, { useEffect, useRef, useState } from 'react';
import { useChat } from '../context/ChatContext';
import { ChatMessage } from './ChatMessage';
import {
  Sparkles,
  ArrowDown,
  Code2,
  PenTool,
  Lightbulb,
  GraduationCap,
  Globe,
  Cpu,
  Key,
} from 'lucide-react';

interface PromptItem {
  category: 'all' | 'study' | 'coding' | 'writing' | 'ideas';
  icon: any;
  title: string;
  desc: string;
  prompt: string;
}

const ALL_PROMPTS: PromptItem[] = [
  {
    category: 'all',
    icon: Lightbulb,
    title: 'Explain Concepts',
    desc: 'Break down complex topics with simple analogies',
    prompt: 'Explain quantum computing and superposition using intuitive, real-world analogies.',
  },
  {
    category: 'coding',
    icon: Code2,
    title: 'Code & Build',
    desc: 'Write clean, modern components or algorithms',
    prompt: 'Create a responsive, animated dashboard widget in HTML, CSS, and JS so I can preview it in Canvas.',
  },
  {
    category: 'writing',
    icon: PenTool,
    title: 'Draft & Polish',
    desc: 'Professional emails, blogs, and communications',
    prompt: 'Draft a compelling, high-converting product launch email for an innovative AI assistant.',
  },
  {
    category: 'study',
    icon: GraduationCap,
    title: 'Study & Exam Prep',
    desc: 'Step-by-step revision guides and concept breakdowns',
    prompt: 'Give me a structured study breakdown and visual revision notes on key principles of Microeconomics.',
  },
  {
    category: 'coding',
    icon: Cpu,
    title: 'TypeScript Architect',
    desc: 'Production-ready data structures & algorithms',
    prompt: 'Write a clean, production-grade LRU Cache in TypeScript with comments and edge case handling.',
  },
  {
    category: 'ideas',
    icon: Sparkles,
    title: 'Brainstorm Innovations',
    desc: 'Creative strategies, naming, and architectures',
    prompt: 'Brainstorm 5 innovative startup concepts in AI automation that solve high-friction real world problems.',
  },
];

export const ChatArea: React.FC = () => {
  const {
    activeConversation,
    isGenerating,
    streamingContent,
    sendMessage,
    activeModel,
    currentResearchStep,
    currentResearchSources,
    settings,
    setSettingsModalOpen,
  } = useChat();

  const [activeCategory, setActiveCategory] = useState<'all' | 'study' | 'coding' | 'writing' | 'ideas'>('all');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const messages = activeConversation?.messages || [];
  const isEmpty = messages.length === 0 && !streamingContent;

  const scrollToBottom = (smooth = true) => {
    messagesEndRef.current?.scrollIntoView({
      behavior: smooth ? 'smooth' : 'auto',
    });
  };

  useEffect(() => {
    if (!showScrollBottom) {
      scrollToBottom(false);
    }
  }, [messages.length, streamingContent]);

  const handleScroll = () => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    const isFarFromBottom = scrollHeight - scrollTop - clientHeight > 180;
    setShowScrollBottom(isFarFromBottom);
  };

  const filteredPrompts = activeCategory === 'all'
    ? ALL_PROMPTS.slice(0, 4)
    : ALL_PROMPTS.filter((p) => p.category === activeCategory || p.category === 'all');

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className="flex-1 overflow-y-auto overflow-x-hidden relative flex flex-col justify-between w-full"
    >
      {/* Welcome Screen */}
      {isEmpty ? (
        <div className="flex-1 flex flex-col items-center justify-center px-4 py-8 sm:py-12 max-w-2xl mx-auto text-center animate-fadeIn w-full">
          {/* Siri Orb Logo Mark */}
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl overflow-hidden shadow-2xl mb-3 sm:mb-5 siri-glow animate-pulse-subtle flex-shrink-0">
            <img
              src="/siri-icon.png"
              alt="Siri GPT"
              className="w-full h-full object-contain"
            />
          </div>

          <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 mb-2">
            What can I help with today?
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mb-5 max-w-md px-2">
            Siri GPT is powered by high-speed Mercury Diffusion AI with real-time streaming voice, deep research, and interactive Canvas.
          </p>

          {/* Missing API Key Helper Card */}
          {(!settings.inceptionApiKey && !settings.atriaApiKey) && (
            <div className="mb-6 p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 max-w-md mx-auto text-left shadow-sm animate-fadeIn">
              <div className="flex items-center gap-2 text-cyan-600 dark:text-cyan-400 font-semibold text-xs mb-1">
                <Key className="w-4 h-4" />
                <span>Add Your API Key to Start</span>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mb-3">
                Siri GPT connects directly with your personal Inception Labs or Atria API key. Your key is stored securely in your browser.
              </p>
              <button
                onClick={() => setSettingsModalOpen(true)}
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-white shadow-sm transition active:scale-95"
              >
                Configure API Key ➔
              </button>
            </div>
          )}

          {/* Category Filter Chips */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mb-4">
            {(
              [
                { id: 'all', label: 'All Prompts' },
                { id: 'coding', label: '💻 Coding' },
                { id: 'study', label: '🎓 Study' },
                { id: 'writing', label: '✍️ Writing' },
                { id: 'ideas', label: '💡 Ideas' },
              ] as const
            ).map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                  activeCategory === cat.id
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm'
                    : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Suggested Prompt Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 w-full text-left">
            {filteredPrompts.map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={idx}
                  onClick={() => sendMessage(item.prompt)}
                  className="group p-3 sm:p-3.5 rounded-2xl bg-white dark:bg-zinc-800/60 hover:bg-zinc-50 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/60 hover:border-zinc-300 dark:hover:border-zinc-600 transition-all text-left shadow-sm hover:shadow-md"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Icon className="w-4 h-4 text-brand-600 dark:text-brand-400 group-hover:scale-110 transition-transform flex-shrink-0" />
                    <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      {item.title}
                    </span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400 leading-snug line-clamp-2">
                    {item.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* Message Stream */
        <div className="w-full flex-1 flex flex-col pb-4 sm:pb-6">
          {messages.map((m, idx) => {
            const isLastAssistant =
              m.role === 'assistant' &&
              idx === messages.map((x) => x.role).lastIndexOf('assistant');
            return (
              <ChatMessage
                key={m.id || idx}
                message={m}
                isLastAssistant={isLastAssistant}
              />
            );
          })}

          {/* Active Research Step Progress Banner */}
          {currentResearchStep && (
            <div className="w-full py-2.5 px-3 sm:px-6">
              <div className="max-w-3xl mx-auto w-full">
                <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-cyan-500/10 dark:bg-cyan-500/15 border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 text-xs sm:text-sm shadow-sm animate-pulse">
                  <Globe className="w-4 h-4 animate-spin text-cyan-500 flex-shrink-0" />
                  <span className="font-medium tracking-wide">{currentResearchStep}</span>
                </div>
              </div>
            </div>
          )}

          {/* In-Flight Streaming Assistant Message */}
          {streamingContent && (
            <ChatMessage
              message={{
                id: 'streaming-msg',
                conversation_id: activeConversation?.id || '',
                role: 'assistant',
                content: streamingContent,
                research_sources: currentResearchSources.length > 0 ? currentResearchSources : undefined,
                created_at: Date.now(),
                model: activeModel,
              }}
              isLastAssistant={true}
            />
          )}

          {/* Typing Indicator */}
          {isGenerating && !streamingContent && !currentResearchStep && (
            <div className="w-full py-3 sm:py-4 px-3 sm:px-6">
              <div className="max-w-3xl mx-auto w-full flex gap-3 sm:gap-4 items-start">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl overflow-hidden flex-shrink-0 shadow-sm mt-0.5">
                  <img
                    src="/siri-icon.png"
                    alt="Siri GPT"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex items-center gap-1.5 pt-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" />
                  <span
                    className="w-2 h-2 rounded-full bg-purple-400 animate-bounce"
                    style={{ animationDelay: '0.2s' }}
                  />
                  <span
                    className="w-2 h-2 rounded-full bg-pink-400 animate-bounce"
                    style={{ animationDelay: '0.4s' }}
                  />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      )}

      {/* Floating Scroll to Bottom Button */}
      {showScrollBottom && (
        <button
          onClick={() => scrollToBottom(true)}
          className="absolute right-4 sm:right-6 bottom-3 sm:bottom-4 p-2 sm:p-2.5 rounded-full bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 shadow-xl hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-all z-10"
          title="Scroll to bottom"
        >
          <ArrowDown className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
