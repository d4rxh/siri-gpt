import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Message, FileAttachment } from '../types';
import { useChat } from '../context/ChatContext';
import {
  Copy,
  Check,
  RotateCcw,
  ThumbsUp,
  ThumbsDown,
  Volume2,
  VolumeX,
  Edit3,
  FileText,
  Sparkles,
  Globe,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Download,
  Maximize2,
  X as CloseIcon,
  Play,
} from 'lucide-react';

interface ChatMessageProps {
  message: Message;
  isLastAssistant?: boolean;
}

const CodeBlock: React.FC<{ language: string; value: string }> = ({ language, value }) => {
  const { openCanvas } = useChat();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative my-3 sm:my-4 rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-[#1e1e1e] text-zinc-100 shadow-sm max-w-full">
      {/* Code Header */}
      <div className="flex items-center justify-between px-3.5 py-1.5 bg-[#252526] text-xs font-mono text-zinc-400 border-b border-zinc-800">
        <span className="text-[11px] capitalize text-zinc-400">{language || 'code'}</span>
        
        <div className="flex items-center gap-1.5">
          {/* Open in Canvas Button */}
          <button
            onClick={() => openCanvas(language, value)}
            className="flex items-center gap-1 px-2 py-0.5 rounded hover:bg-zinc-700/70 text-cyan-400 hover:text-cyan-300 transition text-xs font-sans font-medium"
            title="Open in Interactive Canvas & Live Sandbox"
          >
            <Play className="w-3 h-3 fill-current" />
            <span className="text-[11px]">Canvas</span>
          </button>

          {/* Copy Button */}
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-2 py-0.5 rounded hover:bg-zinc-700/60 text-zinc-300 hover:text-white transition text-xs font-sans"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-[11px] text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span className="text-[11px]">Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code Content */}
      <div className="p-3 sm:p-4 overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed bg-[#18181b]">
        <pre className="whitespace-pre">
          <code>{value}</code>
        </pre>
      </div>
    </div>
  );
};

const MarkdownImage: React.FC<{ src?: string; alt?: string }> = ({ src, alt }) => {
  const [loading, setLoading] = useState(true);
  const [isZoomed, setIsZoomed] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(src || '');

  React.useEffect(() => {
    setCurrentSrc(src || '');
    setLoading(true);

    // If external generator takes longer than 3.5s, auto-fallback to local instant diagram
    const timer = setTimeout(() => {
      setLoading(false);
      if (src && src.includes('pollinations.ai')) {
        const promptMatch = src.match(/pollinations\.ai\/prompt\/([^?&]+)/);
        const topic = promptMatch ? promptMatch[1] : (alt || 'concept');
        setCurrentSrc(`/api/diagram?topic=${encodeURIComponent(topic)}`);
      }
    }, 3500);

    return () => clearTimeout(timer);
  }, [src, alt]);

  if (!currentSrc) return null;

  return (
    <div className="my-3 sm:my-4">
      <div className="relative group rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-700/80 bg-zinc-50 dark:bg-zinc-900/50 shadow-md transition-all">
        {/* Loading shimmer */}
        {loading && (
          <div className="w-full h-56 sm:h-72 bg-zinc-200 dark:bg-zinc-800 animate-pulse flex items-center justify-center">
            <div className="flex flex-col items-center gap-2 text-zinc-400">
              <ImageIcon className="w-8 h-8 animate-bounce text-brand-500" />
              <span className="text-xs font-medium">Loading educational diagram...</span>
            </div>
          </div>
        )}

        {/* Image */}
        <img
          src={currentSrc}
          alt={alt || 'Educational diagram'}
          onLoad={() => setLoading(false)}
          onError={() => {
            setLoading(false);
            if (!currentSrc.includes('/api/diagram')) {
              const promptMatch = (src || '').match(/pollinations\.ai\/prompt\/([^?&]+)/);
              const topic = promptMatch ? promptMatch[1] : (alt || 'concept');
              setCurrentSrc(`/api/diagram?topic=${encodeURIComponent(topic)}`);
            }
          }}
          className={`w-full max-h-[520px] object-contain cursor-zoom-in transition-transform duration-300 ${
            loading ? 'hidden' : 'block'
          } group-hover:scale-[1.01]`}
          onClick={() => setIsZoomed(true)}
        />

        {/* Caption Bar */}
        {!loading && (
          <div className="flex items-center justify-between px-3.5 py-2 bg-white/95 dark:bg-zinc-800/95 backdrop-blur-sm border-t border-zinc-200 dark:border-zinc-700/60 text-xs">
            <div className="flex items-center gap-1.5 min-w-0 pr-2">
              <ImageIcon className="w-3.5 h-3.5 text-cyan-500 flex-shrink-0" />
              <span className="font-medium text-zinc-700 dark:text-zinc-300 truncate">
                {alt || 'Study Diagram / চিত্র'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button
                onClick={() => setIsZoomed(true)}
                className="flex items-center gap-1 px-2 py-1 rounded-lg bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-700 dark:hover:bg-zinc-600 text-zinc-700 dark:text-zinc-200 transition text-[11px]"
                title="Fullscreen View"
              >
                <Maximize2 className="w-3 h-3" />
                <span className="hidden sm:inline">Zoom</span>
              </button>
              <a
                href={currentSrc}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="flex items-center gap-1 px-2 py-1 rounded-lg bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-700 dark:hover:bg-zinc-600 text-zinc-700 dark:text-zinc-200 transition text-[11px]"
                title="Open original"
              >
                <Download className="w-3 h-3" />
                <span className="hidden sm:inline">Save</span>
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {isZoomed && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center p-4 animate-fadeIn"
          onClick={() => setIsZoomed(false)}
        >
          <div
            className="relative max-w-5xl w-full max-h-[90vh] flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between pb-2.5 text-white text-sm">
              <span className="font-semibold truncate pr-4 text-zinc-200">
                {alt || 'Diagram Fullscreen View'}
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={currentSrc}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs text-white transition flex items-center gap-1.5 border border-zinc-700"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Image</span>
                </a>
                <button
                  onClick={() => setIsZoomed(false)}
                  className="p-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white transition border border-zinc-700"
                >
                  <CloseIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-2 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-800 shadow-2xl overflow-auto max-h-[82vh] flex items-center justify-center">
              <img
                src={currentSrc}
                alt={alt || 'Fullscreen'}
                className="max-w-full max-h-[78vh] object-contain rounded-xl"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const ChatMessage: React.FC<ChatMessageProps> = ({ message, isLastAssistant }) => {
  const { rateMessage, regenerateResponse, editAndResend, settings } = useChat();
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);
  const [showSources, setShowSources] = useState(false);
  const activeAudioRef = React.useRef<HTMLAudioElement | null>(null);

  const isUser = message.role === 'user';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const fallbackSpeak = (text: string) => {
    if (!('speechSynthesis' in window)) {
      setIsSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = settings.speechRate || 1.0;
    utterance.pitch = settings.speechPitch || 1.0;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleSpeak = async () => {
    if (isSpeaking) {
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current = null;
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsSpeaking(false);
      return;
    }

    const cleanText = message.content
      .replace(/```[\s\S]*?```/g, ' [code omitted] ')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/[#*`_~\[\]\(\)>]/g, '')
      .trim();

    if (!cleanText) return;

    setIsSpeaking(true);

    if (settings.useElevenLabs !== false) {
      try {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: cleanText,
            voiceId: settings.elevenLabsVoiceId || 'EXAVITQu4vr4xnSDxMaL',
          }),
        });

        if (res.ok) {
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          const audio = new Audio(url);
          activeAudioRef.current = audio;

          audio.onended = () => {
            URL.revokeObjectURL(url);
            activeAudioRef.current = null;
            setIsSpeaking(false);
          };

          audio.onerror = () => {
            URL.revokeObjectURL(url);
            activeAudioRef.current = null;
            fallbackSpeak(cleanText);
          };

          await audio.play();
          return;
        }
      } catch (err) {
        console.warn('ElevenLabs TTS failed, fallback to browser speech:', err);
      }
    }

    fallbackSpeak(cleanText);
  };

  const handleSaveEdit = () => {
    if (editContent.trim()) {
      editAndResend(message.id, editContent.trim());
      setIsEditing(false);
    }
  };

  return (
    <div className="w-full py-3 sm:py-4 px-3 sm:px-6 transition-colors">
      {/* Centered Conversation Column (Standard ChatGPT alignment) */}
      <div className="max-w-3xl mx-auto w-full">
        {isUser ? (
          /* USER MESSAGE: Right-aligned bubble */
          <div className="flex flex-col items-end w-full">
            {/* Attached file chips */}
            {message.attachments && message.attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2 justify-end max-w-[85%] sm:max-w-[75%]">
                {message.attachments.map((att: FileAttachment, idx: number) => (
                  <div
                    key={idx}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-zinc-200 dark:bg-zinc-800 text-xs text-zinc-800 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700"
                  >
                    {att.isImage && att.dataUrl ? (
                      <img src={att.dataUrl} alt={att.name} className="w-4 h-4 rounded object-cover" />
                    ) : (
                      <FileText className="w-3.5 h-3.5 text-zinc-400" />
                    )}
                    <span className="truncate max-w-[130px]">{att.name}</span>
                  </div>
                ))}
              </div>
            )}

            {isEditing ? (
              <div className="w-full max-w-[90%] sm:max-w-[80%] bg-white dark:bg-zinc-800 p-3 rounded-2xl border border-zinc-300 dark:border-zinc-700 shadow-md">
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full bg-transparent resize-none outline-none text-sm text-zinc-900 dark:text-zinc-100 font-normal leading-relaxed min-h-[80px]"
                />
                <div className="flex justify-end gap-2 mt-2">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-3 py-1 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-700"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveEdit}
                    className="px-3 py-1 rounded-lg text-xs font-medium bg-brand-600 hover:bg-brand-500 text-white"
                  >
                    Save & Submit
                  </button>
                </div>
              </div>
            ) : (
              <div className="group/user flex items-center gap-2 max-w-[88%] sm:max-w-[75%] justify-end">
                {/* Inline Edit Prompt Button (No negative absolute margins that cause mobile overflow!) */}
                <button
                  onClick={() => setIsEditing(true)}
                  className="p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 opacity-0 group-hover/user:opacity-100 transition-opacity flex-shrink-0"
                  title="Edit prompt"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>

                <div className="px-4 py-2.5 sm:px-5 sm:py-3 rounded-3xl rounded-br-md bg-[#f4f4f4] dark:bg-[#2f2f2f] text-zinc-900 dark:text-zinc-100 text-sm sm:text-[15px] leading-relaxed shadow-sm break-words [overflow-wrap:anywhere]">
                  <p className="whitespace-pre-wrap">{message.content}</p>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* ASSISTANT MESSAGE: Left-aligned clean text */
          <div className="flex gap-3 sm:gap-4 w-full items-start">
            {/* Avatar Icon */}
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl overflow-hidden flex-shrink-0 shadow-sm mt-0.5">
              <img
                src="/siri-icon.png"
                alt="Siri GPT"
                className="w-full h-full object-contain"
              />
            </div>

            <div className="flex-1 min-w-0">
              {/* Model Tag */}
              {message.model && (
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                    Siri GPT • {message.model}
                  </span>
                </div>
              )}

              {/* Deep Research Sources Box */}
              {message.research_sources && message.research_sources.length > 0 && (
                <div className="mb-3.5">
                  <button
                    onClick={() => setShowSources(!showSources)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/90 hover:bg-zinc-200/80 dark:hover:bg-zinc-700/80 border border-zinc-200 dark:border-zinc-700/80 text-xs font-medium text-zinc-700 dark:text-zinc-300 transition-all shadow-xs"
                  >
                    <Globe className="w-3.5 h-3.5 text-cyan-500 flex-shrink-0" />
                    <span>{message.research_sources.length} sources researched</span>
                    {showSources ? (
                      <ChevronUp className="w-3.5 h-3.5 text-zinc-400 ml-0.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 text-zinc-400 ml-0.5" />
                    )}
                  </button>

                  {showSources && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 pt-0.5 animate-fadeIn">
                      {message.research_sources.map((src, i) => (
                        <a
                          key={i}
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex flex-col p-2.5 rounded-xl bg-white dark:bg-zinc-800/70 hover:bg-zinc-50 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/70 hover:border-cyan-500/50 dark:hover:border-cyan-500/50 transition-all text-xs shadow-xs"
                        >
                          <div className="flex items-center justify-between text-[11px] text-zinc-400 dark:text-zinc-500 mb-1">
                            <span className="font-semibold text-cyan-600 dark:text-cyan-400 truncate max-w-[170px]">
                              {src.domain || 'Source'}
                            </span>
                            <ExternalLink className="w-3 h-3 group-hover:text-cyan-500 transition-colors" />
                          </div>
                          <p className="font-medium text-zinc-800 dark:text-zinc-200 line-clamp-2 leading-snug">
                            {src.title}
                          </p>
                          {src.snippet && (
                            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-1 leading-tight">
                              {src.snippet}
                            </p>
                          )}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Markdown Content */}
              <div className="markdown-body text-sm sm:text-[15px] text-zinc-800 dark:text-zinc-200 font-normal leading-relaxed break-words [overflow-wrap:anywhere]">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    code({ node, inline, className, children, ...props }: any) {
                      const match = /language-(\w+)/.exec(className || '');
                      return !inline && match ? (
                        <CodeBlock
                          language={match[1]}
                          value={String(children).replace(/\n$/, '')}
                        />
                      ) : (
                        <code className={className} {...props}>
                          {children}
                        </code>
                      );
                    },
                    img({ src, alt }: any) {
                      return <MarkdownImage src={src} alt={alt} />;
                    },
                  }}
                >
                  {message.content}
                </ReactMarkdown>
              </div>

              {/* Action Toolbar */}
              <div className="flex items-center gap-1 sm:gap-2 mt-3 pt-1 text-zinc-400 dark:text-zinc-500 text-xs flex-wrap">
                {/* Copy */}
                <button
                  onClick={handleCopy}
                  className="p-1.5 rounded-lg hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-200/50 dark:hover:bg-zinc-800 transition"
                  title="Copy message"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>

                {/* Read Aloud */}
                <button
                  onClick={handleSpeak}
                  className={`p-1.5 rounded-lg transition ${
                    isSpeaking
                      ? 'text-cyan-400 bg-cyan-500/10'
                      : 'hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-200/50 dark:hover:bg-zinc-800'
                  }`}
                  title={isSpeaking ? 'Stop speaking' : 'Read aloud'}
                >
                  {isSpeaking ? (
                    <VolumeX className="w-3.5 h-3.5" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" />
                  )}
                </button>

                {/* Regenerate (if last message) */}
                {isLastAssistant && (
                  <button
                    onClick={regenerateResponse}
                    className="p-1.5 rounded-lg hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-200/50 dark:hover:bg-zinc-800 transition"
                    title="Regenerate response"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}

                {/* Rate Up */}
                <button
                  onClick={() => rateMessage(message.id, 'up')}
                  className={`p-1.5 rounded-lg transition ${
                    message.rating === 'up'
                      ? 'text-emerald-500 bg-emerald-500/10'
                      : 'hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-200/50 dark:hover:bg-zinc-800'
                  }`}
                  title="Good response"
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                </button>

                {/* Rate Down */}
                <button
                  onClick={() => rateMessage(message.id, 'down')}
                  className={`p-1.5 rounded-lg transition ${
                    message.rating === 'down'
                      ? 'text-red-500 bg-red-500/10'
                      : 'hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-200/50 dark:hover:bg-zinc-800'
                  }`}
                  title="Poor response"
                >
                  <ThumbsDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
