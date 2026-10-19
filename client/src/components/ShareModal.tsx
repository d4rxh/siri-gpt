import React, { useState } from 'react';
import { useChat } from '../context/ChatContext';
import { X, Copy, Check, Share2, Globe } from 'lucide-react';

export const ShareModal: React.FC = () => {
  const { shareModalOpen, setShareModalOpen, activeConversation } = useChat();
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [loading, setLoading] = useState(false);

  if (!shareModalOpen || !activeConversation) return null;

  const handleGenerateShare = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversationId: activeConversation.id }),
      });
      if (res.ok) {
        const data = await res.json();
        const fullUrl = `${window.location.origin}${data.url}`;
        setShareUrl(fullUrl);
      }
    } catch (e) {
      console.error('Failed to create share link', e);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareUrl || window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md bg-white dark:bg-[#1e1e1e] rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 relative">
        <button
          onClick={() => setShareModalOpen(false)}
          className="absolute right-4 top-4 p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-2xl siri-gradient flex items-center justify-center text-white shadow-md">
            <Share2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
              Share Conversation
            </h3>
            <p className="text-xs text-zinc-500">
              Generate a public link to share this chat
            </p>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 mb-5">
          <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 truncate">
            {activeConversation.title}
          </p>
          <p className="text-[11px] text-zinc-500 mt-1">
            {activeConversation.messages?.length || 0} messages • {activeConversation.model}
          </p>
        </div>

        {shareUrl ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 p-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-700 dark:text-zinc-300 font-mono overflow-hidden">
              <Globe className="w-4 h-4 text-brand-500 flex-shrink-0" />
              <span className="truncate flex-1">{shareUrl}</span>
            </div>

            <button
              onClick={copyToClipboard}
              className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-medium text-xs flex items-center justify-center gap-2 shadow transition"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Copied to Clipboard!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>
        ) : (
          <button
            onClick={handleGenerateShare}
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white font-medium text-xs flex items-center justify-center gap-2 shadow transition"
          >
            {loading ? 'Generating...' : 'Create Public Share Link'}
          </button>
        )}
      </div>
    </div>
  );
};
