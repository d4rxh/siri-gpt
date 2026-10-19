import React, { useState, useRef, useEffect } from 'react';
import { useChat } from '../context/ChatContext';
import {
  ArrowUp,
  Square,
  Paperclip,
  Mic,
  MicOff,
  Image as ImageIcon,
  X,
  FileText,
  Loader2,
  Globe,
} from 'lucide-react';

export const InputComposer: React.FC = () => {
  const {
    sendMessage,
    stopGenerating,
    isGenerating,
    attachedFiles,
    setAttachedFiles,
    uploadFiles,
    isUploading,
    errorMessage,
    deepResearchEnabled,
    setDeepResearchEnabled,
  } = useChat();

  const [input, setInput] = useState('');
  const [isDictating, setIsDictating] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dictationRecognitionRef = useRef<any>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${Math.min(scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isGenerating) {
      stopGenerating();
      return;
    }

    if (!input.trim() && attachedFiles.length === 0) return;

    sendMessage(input.trim());
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      uploadFiles(e.target.files);
      e.target.value = '';
    }
  };

  const removeAttachment = (id: string) => {
    setAttachedFiles((prev) => prev.filter((f) => f.id !== id));
  };

  // Inline Quick Voice Dictation
  const toggleDictation = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Speech Recognition is not supported in this browser.');
      return;
    }

    if (isDictating) {
      if (dictationRecognitionRef.current) {
        dictationRecognitionRef.current.stop();
      }
      setIsDictating(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    dictationRecognitionRef.current = recognition;

    let baseText = input;

    recognition.onresult = (event: any) => {
      let interim = '';
      let final = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript;
        } else {
          interim += event.results[i][0].transcript;
        }
      }

      const separator = baseText && !baseText.endsWith(' ') ? ' ' : '';
      setInput(baseText + separator + final + interim);
    };

    recognition.onend = () => {
      setIsDictating(false);
    };

    recognition.onerror = () => {
      setIsDictating(false);
    };

    try {
      recognition.start();
      setIsDictating(true);
    } catch {
      setIsDictating(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 pb-4 sm:pb-6">
      {/* Error banner if any */}
      {errorMessage && (
        <div className="mb-3 px-4 py-2.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-600 dark:text-red-400 text-xs flex items-center justify-between">
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Attachment Previews */}
      {attachedFiles.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2 p-2 rounded-2xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60">
          {attachedFiles.map((f) => (
            <div
              key={f.id}
              className="group relative flex items-center gap-2 pl-2 pr-1.5 py-1 rounded-xl bg-white dark:bg-zinc-700/80 text-xs text-zinc-800 dark:text-zinc-200 shadow-sm border border-zinc-200 dark:border-zinc-600"
            >
              {f.isImage && f.dataUrl ? (
                <img src={f.dataUrl} alt={f.name} className="w-5 h-5 rounded object-cover" />
              ) : (
                <FileText className="w-4 h-4 text-brand-500" />
              )}
              <span className="truncate max-w-[140px] font-medium">{f.name}</span>
              <button
                onClick={() => removeAttachment(f.id)}
                className="p-1 text-zinc-400 hover:text-red-500 rounded-full"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Main Composer Box */}
      <div className="relative rounded-3xl bg-[#f4f4f4] dark:bg-[#2f2f2f] border border-zinc-300/80 dark:border-zinc-700/80 shadow-lg focus-within:border-brand-500 focus-within:ring-1 focus-within:ring-brand-500 transition-all">
        {/* Hidden File Picker */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          multiple
          className="hidden"
          accept="image/*,.txt,.md,.js,.ts,.tsx,.json,.py,.pdf"
        />

        {/* Text Input */}
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message Siri GPT..."
          rows={1}
          className="w-full bg-transparent px-4 sm:px-5 pt-3.5 pb-12 sm:pb-12 text-[15px] text-zinc-900 dark:text-zinc-100 placeholder-zinc-500 resize-none outline-none max-h-52 leading-relaxed"
        />

        {/* Bottom Actions Bar inside Composer */}
        <div className="absolute left-3 right-3 bottom-2.5 flex items-center justify-between">
          {/* Left Actions: Attach File, Voice Dictation */}
          <div className="flex items-center gap-1.5">
            {/* Attachment Button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="p-2 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 rounded-full hover:bg-zinc-200/60 dark:hover:bg-zinc-700/60 transition disabled:opacity-50"
              title="Attach document or image"
            >
              {isUploading ? (
                <Loader2 className="w-4 h-4 animate-spin text-brand-500" />
              ) : (
                <Paperclip className="w-4 h-4" />
              )}
            </button>

            {/* Quick Voice Dictation Button */}
            <button
              type="button"
              onClick={toggleDictation}
              className={`p-2 rounded-full transition ${
                isDictating
                  ? 'bg-red-500/20 text-red-500 animate-pulse'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-700/60'
              }`}
              title={isDictating ? 'Stop dictation' : 'Speech-to-text dictation'}
            >
              {isDictating ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            {/* Deep Research Toggle Button */}
            <button
              type="button"
              onClick={() => setDeepResearchEnabled((prev) => !prev)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
                deepResearchEnabled
                  ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border border-cyan-500/40 shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-700/60 border border-transparent'
              }`}
              title={deepResearchEnabled ? 'Deep Research Enabled (Web Search Active)' : 'Click to enable Deep Web Research'}
            >
              <Globe className={`w-3.5 h-3.5 ${deepResearchEnabled ? 'text-cyan-500 animate-spin-slow' : ''}`} />
              <span className="text-[12px] font-medium hidden xs:inline sm:inline">Research</span>
              {deepResearchEnabled && (
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 dark:bg-cyan-400 animate-pulse" />
              )}
            </button>
          </div>

          {/* Right Action: Send or Stop */}
          <div>
            {isGenerating ? (
              <button
                type="button"
                onClick={stopGenerating}
                className="p-2 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:opacity-85 shadow-md active:scale-95 transition-all"
                title="Stop generation"
              >
                <Square className="w-4 h-4 fill-current" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleSubmit()}
                disabled={!input.trim() && attachedFiles.length === 0}
                className="p-2 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:opacity-85 disabled:opacity-30 disabled:pointer-events-none shadow-md active:scale-95 transition-all"
                title="Send message"
              >
                <ArrowUp className="w-4 h-4 stroke-[2.5]" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Privacy Disclaimer Footer */}
      <p className="mt-2 text-center text-[11px] text-zinc-400 dark:text-zinc-500">
        Siri GPT can make mistakes. Verify important information.
      </p>
    </div>
  );
};
