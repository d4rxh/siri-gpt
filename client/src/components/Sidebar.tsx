import React, { useState } from 'react';
import { useChat } from '../context/ChatContext';
import { Conversation } from '../types';
import {
  Plus,
  MessageSquare,
  Search,
  Pin,
  PinOff,
  Edit2,
  Trash2,
  Settings,
  Sun,
  Moon,
  ChevronLeft,
  Sparkles,
  X,
  Check,
  CheckCheck,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const {
    conversations,
    activeConversationId,
    selectConversation,
    createNewChat,
    deleteConversation,
    togglePinConversation,
    renameConversation,
    sidebarOpen,
    setSidebarOpen,
    setSettingsModalOpen,
    searchQuery,
    setSearchQuery,
    settings,
    updateSettings,
  } = useChat();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  // Group conversations by time
  const now = Date.now();
  const ONE_DAY = 24 * 60 * 60 * 1000;
  const SEVEN_DAYS = 7 * ONE_DAY;

  const filtered = conversations.filter((c) => {
    if (!searchQuery.trim()) return true;
    return (
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.last_message && c.last_message.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  });

  const pinned = filtered.filter((c) => c.pinned);
  const unpinned = filtered.filter((c) => !c.pinned);

  const today = unpinned.filter((c) => now - c.updated_at < ONE_DAY);
  const yesterday = unpinned.filter(
    (c) => now - c.updated_at >= ONE_DAY && now - c.updated_at < 2 * ONE_DAY
  );
  const previous7Days = unpinned.filter(
    (c) => now - c.updated_at >= 2 * ONE_DAY && now - c.updated_at < SEVEN_DAYS
  );
  const older = unpinned.filter((c) => now - c.updated_at >= SEVEN_DAYS);

  const startRename = (c: Conversation, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(c.id);
    setEditingTitle(c.title);
  };

  const submitRename = (id: string, e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (editingTitle.trim()) {
      renameConversation(id, editingTitle.trim());
    }
    setEditingId(null);
  };

  const toggleTheme = () => {
    const nextTheme = settings.theme === 'dark' ? 'light' : 'dark';
    updateSettings({ theme: nextTheme });
  };

  const renderConvItem = (c: Conversation) => {
    const isActive = c.id === activeConversationId;
    const isEditing = c.id === editingId;

    return (
      <div
        key={c.id}
        onClick={() => {
          if (!isEditing) {
            selectConversation(c.id);
            if (window.innerWidth < 768) {
              setSidebarOpen(false);
            }
          }
        }}
        className={`group relative flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer text-sm transition-all duration-150 ${
          isActive
            ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-medium'
            : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/60 hover:text-zinc-900 dark:hover:text-zinc-200'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <MessageSquare className="w-4 h-4 flex-shrink-0 opacity-70" />

          {isEditing ? (
            <form onSubmit={(e) => submitRename(c.id, e)} className="flex-1 flex items-center gap-1">
              <input
                type="text"
                value={editingTitle}
                onChange={(e) => setEditingTitle(e.target.value)}
                autoFocus
                onBlur={() => submitRename(c.id)}
                className="w-full bg-white dark:bg-zinc-900 px-2 py-0.5 rounded text-xs text-zinc-900 dark:text-zinc-100 border border-zinc-400 dark:border-zinc-700 outline-none focus:ring-1 focus:ring-brand-500"
              />
              <button type="submit" className="p-0.5 text-emerald-500 hover:text-emerald-400">
                <Check className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            <span className="truncate pr-2">{c.title || 'Untitled Chat'}</span>
          )}
        </div>

        {/* Hover action buttons */}
        {!isEditing && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
            {/* Pin / Unpin */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                togglePinConversation(c.id);
              }}
              className="p-1 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 rounded"
              title={c.pinned ? 'Unpin' : 'Pin'}
            >
              {c.pinned ? <PinOff className="w-3.5 h-3.5 text-brand-500" /> : <Pin className="w-3.5 h-3.5" />}
            </button>

            {/* Rename */}
            <button
              onClick={(e) => startRename(c, e)}
              className="p-1 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 rounded"
              title="Rename"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>

            {/* Delete */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (window.confirm('Delete this chat?')) {
                  deleteConversation(c.id);
                }
              }}
              className="p-1 text-zinc-500 hover:text-red-500 rounded"
              title="Delete"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm md:hidden transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 flex flex-col w-[275px] bg-[#f9f9f9] dark:bg-[#171717] border-r border-zinc-200 dark:border-zinc-800 transition-all duration-300 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full md:-ml-[275px]'
        }`}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between px-4 pt-4 pb-2">
          <div className="flex items-center gap-2.5">
            <img
              src="/siri-icon.png"
              alt="Siri GPT"
              className="w-7 h-7 rounded-lg object-contain shadow-md flex-shrink-0"
            />
            <span className="font-semibold text-base tracking-tight text-zinc-900 dark:text-zinc-100">
              Siri GPT
            </span>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="p-1.5 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-800 transition md:hidden"
            title="Close Sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* New Chat Button */}
        <div className="px-3 py-2">
          <button
            onClick={() => {
              createNewChat();
              if (window.innerWidth < 768) {
                setSidebarOpen(false);
              }
            }}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white dark:bg-zinc-800/80 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-100 font-medium text-sm border border-zinc-200 dark:border-zinc-700/60 shadow-sm transition-all active:scale-[0.99]"
          >
            <div className="flex items-center gap-2.5">
              <Plus className="w-4 h-4 text-brand-600 dark:text-brand-500" />
              <span>New chat</span>
            </div>
            <span className="text-[11px] text-zinc-400 dark:text-zinc-500 border border-zinc-200 dark:border-zinc-700 px-1.5 py-0.5 rounded">
              ⌘K
            </span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="px-3 pb-2">
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 absolute left-3 text-zinc-400" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-zinc-200/60 dark:bg-zinc-800/50 text-xs text-zinc-900 dark:text-zinc-100 placeholder-zinc-500 outline-none focus:ring-1 focus:ring-brand-500 border border-transparent transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 p-0.5 text-zinc-400 hover:text-zinc-600"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Conversations History List */}
        <div className="flex-1 overflow-y-auto px-2 space-y-4 py-2">
          {pinned.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                <Pin className="w-3 h-3" />
                <span>Pinned</span>
              </div>
              <div className="space-y-0.5">{pinned.map(renderConvItem)}</div>
            </div>
          )}

          {today.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                Today
              </div>
              <div className="space-y-0.5">{today.map(renderConvItem)}</div>
            </div>
          )}

          {yesterday.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                Yesterday
              </div>
              <div className="space-y-0.5">{yesterday.map(renderConvItem)}</div>
            </div>
          )}

          {previous7Days.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                Previous 7 Days
              </div>
              <div className="space-y-0.5">{previous7Days.map(renderConvItem)}</div>
            </div>
          )}

          {older.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                Older
              </div>
              <div className="space-y-0.5">{older.map(renderConvItem)}</div>
            </div>
          )}

          {filtered.length === 0 && (
            <div className="px-4 py-8 text-center text-xs text-zinc-400">
              {searchQuery ? 'No matching conversations' : 'No chat history yet'}
            </div>
          )}
        </div>

        {/* Footer Account & Settings */}
        <div className="p-3 border-t border-zinc-200 dark:border-zinc-800 space-y-1">
          {/* Theme Switcher Button */}
          <button
            onClick={toggleTheme}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition"
          >
            <div className="flex items-center gap-2.5">
              {settings.theme === 'dark' ? (
                <Moon className="w-4 h-4 text-cyan-400" />
              ) : (
                <Sun className="w-4 h-4 text-amber-500" />
              )}
              <span>{settings.theme === 'dark' ? 'Dark mode' : 'Light mode'}</span>
            </div>
            <span className="text-[10px] text-zinc-400 capitalize">{settings.theme}</span>
          </button>

          {/* Settings Button */}
          <button
            onClick={() => setSettingsModalOpen(true)}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition"
          >
            <Settings className="w-4 h-4 text-zinc-400" />
            <span>Settings & Preferences</span>
          </button>

          {/* User profile preview */}
          <div className="pt-1 flex items-center gap-2.5 px-3 py-1.5 text-xs text-zinc-500">
            <div className="w-6 h-6 rounded-full siri-gradient flex items-center justify-center text-[10px] text-white font-bold">
              SG
            </div>
            <div className="truncate flex-1">
              <p className="font-medium text-zinc-800 dark:text-zinc-200 truncate">Siri Explorer</p>
              <p className="text-[10px] text-zinc-400 truncate">Powered by Mercury & Atria</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
