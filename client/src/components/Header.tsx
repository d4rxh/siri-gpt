import React, { useState, useRef, useEffect } from 'react';
import { useChat } from '../context/ChatContext';
import {
  Menu,
  ChevronDown,
  Headphones,
  Share2,
  Plus,
  Zap,
  Check,
  Brain,
  Download,
  Sparkles,
  Code,
  GraduationCap,
  PenTool,
  Minimize2,
  FileText,
  FileCode,
  Key,
} from 'lucide-react';

const PERSONAS = [
  {
    id: 'default',
    name: 'Siri Default',
    icon: Sparkles,
    badge: 'Standard',
    description: 'Balanced, helpful, intelligent AI assistant',
  },
  {
    id: 'coder',
    name: 'Code Architect',
    icon: Code,
    badge: 'Dev',
    description: 'Senior engineer producing clean, idiomatic code',
  },
  {
    id: 'tutor',
    name: 'Exam & Study Tutor',
    icon: GraduationCap,
    badge: 'Study',
    description: 'Step-by-step explanations & concept diagrams',
  },
  {
    id: 'creative',
    name: 'Creative Writer',
    icon: PenTool,
    badge: 'Writing',
    description: 'Evocative storytelling, essays, and copywriting',
  },
  {
    id: 'concise',
    name: 'Ultra Concise',
    icon: Minimize2,
    badge: 'Fast',
    description: 'Direct, bulleted answers with zero fluff',
  },
];

export const Header: React.FC = () => {
  const {
    sidebarOpen,
    setSidebarOpen,
    activeModel,
    setActiveModel,
    models,
    setVoiceModalOpen,
    setShareModalOpen,
    createNewChat,
    activeConversation,
    persona,
    setPersona,
    exportChat,
    settings,
    setSettingsModalOpen,
  } = useChat();

  const [modelDropdownOpen, setModelDropdownOpen] = useState(false);
  const [personaDropdownOpen, setPersonaDropdownOpen] = useState(false);
  const [exportDropdownOpen, setExportDropdownOpen] = useState(false);

  const modelDropdownRef = useRef<HTMLDivElement | null>(null);
  const personaDropdownRef = useRef<HTMLDivElement | null>(null);
  const exportDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (modelDropdownRef.current && !modelDropdownRef.current.contains(target)) {
        setModelDropdownOpen(false);
      }
      if (personaDropdownRef.current && !personaDropdownRef.current.contains(target)) {
        setPersonaDropdownOpen(false);
      }
      if (exportDropdownRef.current && !exportDropdownRef.current.contains(target)) {
        setExportDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentModelInfo = models.find((m) => m.id === activeModel) || {
    id: activeModel,
    name: activeModel,
    provider: 'Inception',
    speed: 'Ultra Fast',
    badge: 'Fast',
  };

  const currentPersona = PERSONAS.find((p) => p.id === persona) || PERSONAS[0];
  const PersonaIcon = currentPersona.icon;

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between px-3 sm:px-4 py-2 sm:py-2.5 bg-white/95 dark:bg-[#212121]/95 backdrop-blur-md border-b border-zinc-200/70 dark:border-zinc-800/70 transition-colors w-full">
      {/* Left: Sidebar toggle & New Chat */}
      <div className="flex items-center gap-1 sm:gap-2">
        <button
          onClick={() => setSidebarOpen((prev) => !prev)}
          className="p-1.5 sm:p-2 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
          title={sidebarOpen ? 'Collapse sidebar' : 'Open sidebar'}
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          onClick={createNewChat}
          className="p-1.5 sm:p-2 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition md:hidden"
          title="New Chat"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {/* Center: Model Selector & Persona Preset */}
      <div className="flex items-center gap-1 sm:gap-2">
        {/* Model Selector Dropdown */}
        <div className="relative" ref={modelDropdownRef}>
          <button
            onClick={() => {
              setModelDropdownOpen((prev) => !prev);
              setPersonaDropdownOpen(false);
              setExportDropdownOpen(false);
            }}
            className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-100 font-semibold text-xs sm:text-sm transition-all"
          >
            <span className="flex items-center gap-1 sm:gap-1.5">
              <span className="text-brand-600 dark:text-brand-400 font-medium">Siri GPT</span>
              <span className="text-zinc-400 dark:text-zinc-500 font-normal hidden sm:inline">•</span>
              <span className="truncate max-w-[85px] sm:max-w-[140px] text-zinc-600 dark:text-zinc-300">
                {currentModelInfo.name}
              </span>
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-zinc-400 transition-transform ${
                modelDropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Model Dropdown Menu */}
          {modelDropdownOpen && (
            <div className="absolute left-1/2 -translate-x-1/2 mt-2 w-[calc(100vw-32px)] sm:w-88 max-w-sm rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl p-2 z-50 animate-fadeIn">
              <div className="px-3 py-2 border-b border-zinc-100 dark:border-zinc-800/80 mb-1">
                <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                  Select AI Engine
                </p>
              </div>

              <div className="space-y-1">
                {models.map((m) => {
                  const isSelected = m.id === activeModel;
                  return (
                    <button
                      key={m.id}
                      onClick={() => {
                        setActiveModel(m.id);
                        setModelDropdownOpen(false);
                      }}
                      className={`w-full text-left p-2.5 sm:p-3 rounded-xl transition-all flex items-start justify-between ${
                        isSelected
                          ? 'bg-zinc-100 dark:bg-zinc-800/90 text-zinc-900 dark:text-white'
                          : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/50 text-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      <div className="space-y-0.5 pr-2">
                        <div className="flex items-center gap-1.5">
                          {m.id.startsWith('mercury') ? (
                            <Zap className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                          ) : (
                            <Brain className="w-3.5 h-3.5 text-purple-400 flex-shrink-0" />
                          )}
                          <span className="font-semibold text-xs sm:text-sm">{m.name}</span>
                        </div>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-1">
                          {m.description}
                        </p>
                      </div>

                      {isSelected && (
                        <Check className="w-4 h-4 text-brand-600 dark:text-brand-400 flex-shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Persona Preset Dropdown */}
        <div className="relative" ref={personaDropdownRef}>
          <button
            onClick={() => {
              setPersonaDropdownOpen((prev) => !prev);
              setModelDropdownOpen(false);
              setExportDropdownOpen(false);
            }}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-medium transition-all"
            title="Custom Instructions & Persona"
          >
            <PersonaIcon className="w-3.5 h-3.5 text-brand-500" />
            <span className="truncate max-w-[100px]">{currentPersona.name}</span>
            <ChevronDown
              className={`w-3 h-3 text-zinc-400 transition-transform ${
                personaDropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {personaDropdownOpen && (
            <div className="absolute left-1/2 -translate-x-1/2 mt-2 w-72 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl p-2 z-50 animate-fadeIn">
              <div className="px-3 py-2 border-b border-zinc-100 dark:border-zinc-800/80 mb-1">
                <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                  Persona & Custom Instructions
                </p>
              </div>

              <div className="space-y-1">
                {PERSONAS.map((p) => {
                  const Icon = p.icon;
                  const isSelected = p.id === persona;
                  return (
                    <button
                      key={p.id}
                      onClick={() => {
                        setPersona(p.id);
                        setPersonaDropdownOpen(false);
                      }}
                      className={`w-full text-left p-2.5 rounded-xl transition-all flex items-start justify-between ${
                        isSelected
                          ? 'bg-zinc-100 dark:bg-zinc-800/90 text-zinc-900 dark:text-white'
                          : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/50 text-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      <div className="space-y-0.5 pr-2">
                        <div className="flex items-center gap-1.5">
                          <Icon className="w-3.5 h-3.5 text-brand-500 flex-shrink-0" />
                          <span className="font-semibold text-xs">{p.name}</span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-zinc-200/70 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                            {p.badge}
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-1">
                          {p.description}
                        </p>
                      </div>

                      {isSelected && (
                        <Check className="w-4 h-4 text-brand-600 dark:text-brand-400 flex-shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right: Actions (Voice Mode, Export, Share) */}
      <div className="flex items-center gap-1 sm:gap-2">
        {/* API Key Configure Button if not set */}
        {(!settings.inceptionApiKey && !settings.atriaApiKey) && (
          <button
            onClick={() => setSettingsModalOpen(true)}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-semibold hover:bg-amber-500/25 active:scale-95 transition-all shadow-sm"
            title="Configure your API key"
          >
            <Key className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Add API Key</span>
          </button>
        )}

        {/* Voice Conversation Mode Button */}
        <button
          onClick={() => setVoiceModalOpen(true)}
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full siri-gradient text-white text-xs font-semibold shadow-sm hover:shadow-cyan-500/25 active:scale-95 transition-all"
          title="Start Real-Time Voice Conversation"
        >
          <Headphones className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Voice Mode</span>
        </button>

        {/* Export Chat Dropdown */}
        {activeConversation && activeConversation.messages && activeConversation.messages.length > 0 && (
          <div className="relative" ref={exportDropdownRef}>
            <button
              onClick={() => {
                setExportDropdownOpen((prev) => !prev);
                setModelDropdownOpen(false);
                setPersonaDropdownOpen(false);
              }}
              className="p-1.5 sm:p-2 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
              title="Export conversation"
            >
              <Download className="w-4 h-4" />
            </button>

            {exportDropdownOpen && (
              <div className="absolute right-0 mt-2 w-52 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl p-1.5 z-50 animate-fadeIn">
                <div className="px-2.5 py-1.5 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider border-b border-zinc-100 dark:border-zinc-800">
                  Export Chat As
                </div>
                <button
                  onClick={() => {
                    exportChat('markdown');
                    setExportDropdownOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 text-xs font-medium rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                >
                  <FileText className="w-4 h-4 text-blue-500" />
                  <span>Markdown (.md)</span>
                </button>
                <button
                  onClick={() => {
                    exportChat('text');
                    setExportDropdownOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 text-xs font-medium rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                >
                  <FileText className="w-4 h-4 text-zinc-400" />
                  <span>Plain Text (.txt)</span>
                </button>
                <button
                  onClick={() => {
                    exportChat('json');
                    setExportDropdownOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 text-xs font-medium rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                >
                  <FileCode className="w-4 h-4 text-emerald-500" />
                  <span>JSON Backup (.json)</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Share Button */}
        {activeConversation && (
          <button
            onClick={() => setShareModalOpen(true)}
            className="p-1.5 sm:p-2 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
            title="Share Conversation"
          >
            <Share2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </header>
  );
};
