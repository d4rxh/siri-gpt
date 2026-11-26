import React, { useState } from 'react';
import { useChat } from '../context/ChatContext';
import {
  X,
  Sliders,
  Volume2,
  Trash2,
  Moon,
  Sun,
  Laptop,
  Check,
  Shield,
  Sparkles,
  Type,
  Globe,
  Key,
  Eye,
  EyeOff,
  ExternalLink,
  Lock,
} from 'lucide-react';

export const SettingsModal: React.FC = () => {
  const {
    settingsModalOpen,
    setSettingsModalOpen,
    settings,
    updateSettings,
    clearAllConversations,
  } = useChat();

  const [activeTab, setActiveTab] = useState<'general' | 'api' | 'voice' | 'instructions' | 'data'>('general');
  const [localPrompt, setLocalPrompt] = useState(settings.systemPrompt);
  const [localInceptionKey, setLocalInceptionKey] = useState(settings.inceptionApiKey || '');
  const [localAtriaKey, setLocalAtriaKey] = useState(settings.atriaApiKey || '');
  const [localBaseUrl, setLocalBaseUrl] = useState(settings.customApiBaseUrl || '');
  const [showInceptionKey, setShowInceptionKey] = useState(false);
  const [showAtriaKey, setShowAtriaKey] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [isPlayingSample, setIsPlayingSample] = useState(false);

  if (!settingsModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-white dark:bg-[#1e1e1e] rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg overflow-hidden flex-shrink-0 shadow-sm">
              <img
                src="/siri-icon.png"
                alt="Siri GPT"
                className="w-full h-full object-contain"
              />
            </div>
            <h2 className="font-semibold text-lg text-zinc-900 dark:text-zinc-100">
              Settings
            </h2>
          </div>
          <button
            onClick={() => setSettingsModalOpen(false)}
            className="p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Layout (Tabs + Content) */}
        <div className="flex flex-1 overflow-hidden flex-col sm:flex-row">
          {/* Tabs Sidebar */}
          <div className="w-full sm:w-48 p-3 border-b sm:border-b-0 sm:border-r border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 flex sm:flex-col gap-1 overflow-x-auto">
            <button
              onClick={() => setActiveTab('general')}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
                activeTab === 'general'
                  ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>General</span>
            </button>

            <button
              onClick={() => setActiveTab('api')}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
                activeTab === 'api'
                  ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
              }`}
            >
              <Key className="w-4 h-4 text-cyan-500" />
              <span>API Keys</span>
            </button>

            <button
              onClick={() => setActiveTab('voice')}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
                activeTab === 'voice'
                  ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
              }`}
            >
              <Volume2 className="w-4 h-4" />
              <span>Voice & Audio</span>
            </button>

            <button
              onClick={() => setActiveTab('instructions')}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
                activeTab === 'instructions'
                  ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Personality</span>
            </button>

            <button
              onClick={() => setActiveTab('data')}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
                activeTab === 'data'
                  ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
              }`}
            >
              <Shield className="w-4 h-4" />
              <span>Data & Privacy</span>
            </button>
          </div>

          {/* Tab Content Panel */}
          <div className="flex-1 p-6 overflow-y-auto space-y-6">
            {/* GENERAL TAB */}
            {activeTab === 'general' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">
                    Theme Preference
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: 'dark', label: 'Dark', icon: Moon },
                      { id: 'light', label: 'Light', icon: Sun },
                      { id: 'system', label: 'System', icon: Laptop },
                    ].map((item) => {
                      const Icon = item.icon;
                      const isSelected = settings.theme === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => updateSettings({ theme: item.id as any })}
                          className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border transition ${
                            isSelected
                              ? 'border-brand-500 bg-brand-500/10 text-brand-600 dark:text-brand-400'
                              : 'border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                          }`}
                        >
                          <Icon className="w-5 h-5 mb-1.5" />
                          <span className="text-xs font-medium">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
                    Language
                  </label>
                  <select
                    value={settings.language}
                    onChange={(e) => updateSettings({ language: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-900 dark:text-zinc-100 outline-none"
                  >
                    <option value="en-US">English (United States)</option>
                    <option value="en-GB">English (United Kingdom)</option>
                    <option value="es-ES">Spanish (Español)</option>
                    <option value="fr-FR">French (Français)</option>
                    <option value="de-DE">German (Deutsch)</option>
                    <option value="hi-IN">Hindi (हिन्दी)</option>
                    <option value="ja-JP">Japanese (日本語)</option>
                  </select>
                </div>
              </div>
            )}

            {/* API KEYS TAB */}
            {activeTab === 'api' && (
              <div className="space-y-6 animate-fadeIn">
                <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-xs text-cyan-700 dark:text-cyan-300 flex items-start gap-3">
                  <Lock className="w-4 h-4 flex-shrink-0 mt-0.5 text-cyan-500" />
                  <div>
                    <p className="font-semibold mb-0.5">Bring Your Own Key (BYOK)</p>
                    <p className="opacity-90 leading-relaxed">
                      Your API keys are stored securely in your browser's local storage and used directly for requests. They are never hardcoded or stored on external servers.
                    </p>
                  </div>
                </div>

                {/* Inception Labs API Key */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-2">
                      <span>Inception Labs API Key</span>
                      <span className="text-[10px] font-normal px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                        Mercury 2 & 2.5
                      </span>
                    </label>
                    <a
                      href="https://inceptionlabs.ai"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1"
                    >
                      <span>Get Free Key</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  <div className="relative">
                    <input
                      type={showInceptionKey ? 'text' : 'password'}
                      value={localInceptionKey}
                      onChange={(e) => setLocalInceptionKey(e.target.value)}
                      placeholder="sk_..."
                      className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm font-mono text-zinc-900 dark:text-zinc-100 outline-none focus:border-cyan-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowInceptionKey((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                    >
                      {showInceptionKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-[11px] text-zinc-500">
                    Powers discrete diffusion models: 5-10x faster response time with 128k context.
                  </p>
                </div>

                {/* Atria ASI API Key */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-2">
                      <span>Atria ASI API Key</span>
                      <span className="text-[10px] font-normal px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                        Atria-Dawn
                      </span>
                    </label>
                    <a
                      href="https://atria-asi.ai"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1"
                    >
                      <span>Get Key</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  <div className="relative">
                    <input
                      type={showAtriaKey ? 'text' : 'password'}
                      value={localAtriaKey}
                      onChange={(e) => setLocalAtriaKey(e.target.value)}
                      placeholder="atr_..."
                      className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm font-mono text-zinc-900 dark:text-zinc-100 outline-none focus:border-cyan-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAtriaKey((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                    >
                      {showAtriaKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Custom Base URL (Optional) */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Custom Base URL (Optional)
                  </label>
                  <input
                    type="text"
                    value={localBaseUrl}
                    onChange={(e) => setLocalBaseUrl(e.target.value)}
                    placeholder="https://api.inceptionlabs.ai/v1"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-mono text-zinc-900 dark:text-zinc-100 outline-none focus:border-cyan-500"
                  />
                </div>

                {/* Save Button */}
                <div className="pt-2 flex items-center justify-between">
                  <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                    {saveSuccess ? '✓ API Keys saved successfully!' : ''}
                  </span>
                  <button
                    onClick={() => {
                      updateSettings({
                        inceptionApiKey: localInceptionKey.trim(),
                        atriaApiKey: localAtriaKey.trim(),
                        customApiBaseUrl: localBaseUrl.trim(),
                      });
                      setSaveSuccess(true);
                      setTimeout(() => setSaveSuccess(false), 2500);
                    }}
                    className="px-5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md hover:opacity-95 transition active:scale-95"
                  >
                    Save API Keys
                  </button>
                </div>
              </div>
            )}

            {/* VOICE & AUDIO TAB */}
            {activeTab === 'voice' && (
              <div className="space-y-6">
                {/* ElevenLabs Realistic Voice Section */}
                <div className="p-4 rounded-2xl bg-gradient-to-br from-cyan-500/10 via-purple-500/5 to-transparent border border-cyan-500/20 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-cyan-500" />
                      <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        ElevenLabs AI Voice Mode
                      </span>
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-600 dark:text-cyan-300">
                        Active
                      </span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.useElevenLabs !== false}
                        onChange={(e) => updateSettings({ useElevenLabs: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-zinc-300 peer-focus:outline-none rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cyan-500"></div>
                    </label>
                  </div>

                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    Ultra-realistic human neural speech synthesis powered by ElevenLabs Multilingual v2.
                  </p>

                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                      Select Voice Model:
                    </label>
                    <select
                      value={settings.elevenLabsVoiceId || 'EXAVITQu4vr4xnSDxMaL'}
                      onChange={(e) => updateSettings({ elevenLabsVoiceId: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-900 dark:text-zinc-100 outline-none focus:border-cyan-500"
                    >
                      <option value="EXAVITQu4vr4xnSDxMaL">
                        🇮🇳 Aditi / Sarah (Indian & Multilingual Female) — Recommended
                      </option>
                      <option value="pFZP5JQG7iQjIQuC4Bku">
                        🌸 Lily (Warm & Gentle Female)
                      </option>
                      <option value="Xb7hH8MSUJpSbSDYk0k2">
                        🎙️ Alice (Confident & Modern Female)
                      </option>
                      <option value="cgSgspJ2msm6clMCkdW9">
                        ✨ Jessica (Bright & Friendly Female)
                      </option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      disabled={isPlayingSample}
                      onClick={async () => {
                        setIsPlayingSample(true);
                        try {
                          const res = await fetch('/api/tts', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              text: 'Namaste, I am Siri. How can I help you today?',
                              voiceId: settings.elevenLabsVoiceId || 'EXAVITQu4vr4xnSDxMaL',
                            }),
                          });
                          if (res.ok) {
                            const blob = await res.blob();
                            const audio = new Audio(URL.createObjectURL(blob));
                            audio.onended = () => setIsPlayingSample(false);
                            audio.onerror = () => setIsPlayingSample(false);
                            await audio.play();
                            return;
                          }
                        } catch (e) {
                          console.error(e);
                        }
                        setIsPlayingSample(false);
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-750 text-zinc-800 dark:text-zinc-200 shadow-sm transition active:scale-95 disabled:opacity-50"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-cyan-500" />
                      <span>{isPlayingSample ? 'Playing Sample...' : 'Play Voice Sample'}</span>
                    </button>

                    <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                      <Lock className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Server-side API Key (Hidden from client)</span>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                      Speech Speed: {settings.speechRate}x
                    </label>
                  </div>
                  <input
                    type="range"
                    min="0.75"
                    max="1.5"
                    step="0.05"
                    value={settings.speechRate}
                    onChange={(e) => updateSettings({ speechRate: parseFloat(e.target.value) })}
                    className="w-full accent-brand-500"
                  />
                  <div className="flex justify-between text-[10px] text-zinc-400 mt-1">
                    <span>Slower (0.75x)</span>
                    <span>Normal (1.0x)</span>
                    <span>Faster (1.5x)</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                      Speech Pitch: {settings.speechPitch}x
                    </label>
                  </div>
                  <input
                    type="range"
                    min="0.8"
                    max="1.2"
                    step="0.05"
                    value={settings.speechPitch}
                    onChange={(e) => updateSettings({ speechPitch: parseFloat(e.target.value) })}
                    className="w-full accent-brand-500"
                  />
                </div>

                <div className="pt-2">
                  <div className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700">
                    <div>
                      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        Auto-read AI chat replies
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Automatically speak assistant responses in text mode
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.autoSpeak}
                      onChange={(e) => updateSettings({ autoSpeak: e.target.checked })}
                      className="w-4 h-4 accent-brand-500 rounded cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* INSTRUCTIONS TAB */}
            {activeTab === 'instructions' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
                    Custom Instructions
                  </label>
                  <p className="text-xs text-zinc-500 mb-3">
                    What would you like Siri GPT to know about you to provide better responses?
                  </p>
                  <textarea
                    rows={4}
                    value={localPrompt}
                    onChange={(e) => setLocalPrompt(e.target.value)}
                    placeholder="e.g. Always explain code with clean TypeScript examples. Prefer concise answers unless I ask for detail..."
                    className="w-full p-3.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-900 dark:text-zinc-100 outline-none focus:ring-1 focus:ring-brand-500"
                  />
                  <div className="flex justify-end mt-2">
                    <button
                      onClick={() => updateSettings({ systemPrompt: localPrompt })}
                      className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-medium shadow transition"
                    >
                      Save Instructions
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* DATA TAB */}
            {activeTab === 'data' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
                    Clear Conversations
                  </label>
                  <p className="text-xs text-zinc-500 mb-4">
                    Permanently delete all previous chat conversations and messages stored in your database.
                  </p>

                  {showClearConfirm ? (
                    <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 space-y-3">
                      <p className="text-xs text-red-600 dark:text-red-400 font-medium">
                        Are you sure? This action cannot be undone.
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setShowClearConfirm(false)}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => {
                            clearAllConversations();
                            setShowClearConfirm(false);
                            setSettingsModalOpen(false);
                          }}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-600 hover:bg-red-500 text-white shadow"
                        >
                          Confirm & Delete All
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowClearConfirm(true)}
                      className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-500/10 text-xs font-semibold transition"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Clear all chats</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
