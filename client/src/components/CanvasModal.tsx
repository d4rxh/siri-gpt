import React, { useState, useEffect, useRef } from 'react';
import { useChat } from '../context/ChatContext';
import {
  X,
  Play,
  Code2,
  Copy,
  Check,
  Download,
  Maximize2,
  Minimize2,
  RefreshCw,
  ExternalLink,
  Layers,
} from 'lucide-react';

export const CanvasModal: React.FC = () => {
  const { canvasOpen, canvasData, closeCanvas, updateCanvasCode } = useChat();

  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [code, setCode] = useState('');
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    if (canvasData) {
      setCode(canvasData.code);
      // If code is HTML or SVG, default to preview; otherwise code
      const isWeb = /html|svg|xml|jsx|tsx|css/i.test(canvasData.language || '');
      setActiveTab(isWeb ? 'preview' : 'code');
    }
  }, [canvasData]);

  if (!canvasOpen || !canvasData) return null;

  const handleCodeChange = (newCode: string) => {
    setCode(newCode);
    updateCanvasCode(newCode);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const extMap: Record<string, string> = {
      html: 'html',
      javascript: 'js',
      js: 'js',
      typescript: 'ts',
      ts: 'ts',
      tsx: 'tsx',
      jsx: 'jsx',
      python: 'py',
      py: 'py',
      css: 'css',
      svg: 'svg',
      json: 'json',
      markdown: 'md',
      md: 'md',
    };
    const lang = (canvasData.language || 'txt').toLowerCase();
    const ext = extMap[lang] || 'txt';
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `siri-canvas-${Date.now()}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleOpenNewTab = () => {
    const blob = new Blob([code], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
  };

  // Generate iframe srcDoc
  const getPreviewDoc = () => {
    const lang = (canvasData.language || '').toLowerCase();
    if (lang === 'svg') {
      return `<!DOCTYPE html><html><head><style>body{margin:0;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#18181b;}</style></head><body>${code}</body></html>`;
    }
    if (code.includes('<!DOCTYPE html>') || code.includes('<html')) {
      return code;
    }
    // Generic HTML wrapper
    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; margin: 0; padding: 16px; }
  </style>
</head>
<body class="bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100">
  ${code}
</body>
</html>`;
  };

  return (
    <div
      className={`fixed z-50 transition-all duration-300 flex flex-col bg-white dark:bg-[#1e1e1e] border-l border-zinc-200 dark:border-zinc-800 shadow-2xl ${
        isFullscreen
          ? 'inset-0 w-full h-full'
          : 'top-0 right-0 bottom-0 w-full md:w-[620px] lg:w-[720px] xl:w-[840px] max-w-full'
      }`}
    >
      {/* Canvas Top Bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-zinc-50 dark:bg-[#252526] border-b border-zinc-200 dark:border-zinc-800 flex-shrink-0">
        {/* Left: Title & Language Badge */}
        <div className="flex items-center gap-2.5 min-w-0 pr-3">
          <div className="w-7 h-7 rounded-lg siri-gradient flex items-center justify-center text-white flex-shrink-0 shadow-sm">
            <Layers className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 truncate">
                {canvasData.title || 'Interactive Canvas'}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-zinc-200/80 dark:bg-zinc-700/80 text-[10px] font-mono font-medium text-zinc-700 dark:text-zinc-300 uppercase">
                {canvasData.language || 'code'}
              </span>
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate hidden sm:block">
              ChatGPT Canvas & Live Interactive Sandbox
            </p>
          </div>
        </div>

        {/* Center: Tabs */}
        <div className="flex items-center bg-zinc-200/80 dark:bg-zinc-800 p-0.5 rounded-xl text-xs font-medium">
          <button
            onClick={() => setActiveTab('preview')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition ${
              activeTab === 'preview'
                ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-xs'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <Play className="w-3.5 h-3.5" />
            <span>Preview</span>
          </button>
          <button
            onClick={() => setActiveTab('code')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition ${
              activeTab === 'code'
                ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-xs'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Editor</span>
          </button>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1 sm:gap-1.5 pl-2">
          {/* Copy */}
          <button
            onClick={handleCopy}
            className="p-1.5 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 rounded-lg hover:bg-zinc-200/60 dark:hover:bg-zinc-700 transition"
            title="Copy Code"
          >
            {copied ? (
              <Check className="w-4 h-4 text-emerald-500" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </button>

          {/* Download */}
          <button
            onClick={handleDownload}
            className="p-1.5 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 rounded-lg hover:bg-zinc-200/60 dark:hover:bg-zinc-700 transition"
            title="Download File"
          >
            <Download className="w-4 h-4" />
          </button>

          {/* New Tab (for web preview) */}
          <button
            onClick={handleOpenNewTab}
            className="p-1.5 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 rounded-lg hover:bg-zinc-200/60 dark:hover:bg-zinc-700 transition hidden sm:inline-flex"
            title="Open Preview in New Tab"
          >
            <ExternalLink className="w-4 h-4" />
          </button>

          {/* Fullscreen */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 rounded-lg hover:bg-zinc-200/60 dark:hover:bg-zinc-700 transition hidden sm:inline-flex"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>

          {/* Close */}
          <button
            onClick={closeCanvas}
            className="p-1.5 text-zinc-500 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 transition ml-1"
            title="Close Canvas"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Canvas Body */}
      <div className="flex-1 min-h-0 relative overflow-hidden bg-white dark:bg-[#18181b]">
        {activeTab === 'preview' ? (
          <div className="w-full h-full relative flex flex-col">
            <iframe
              ref={iframeRef}
              srcDoc={getPreviewDoc()}
              title="Canvas Live Preview"
              sandbox="allow-scripts allow-modals allow-forms allow-same-origin"
              className="w-full h-full border-none bg-white"
            />
          </div>
        ) : (
          <div className="w-full h-full flex flex-col">
            <textarea
              value={code}
              onChange={(e) => handleCodeChange(e.target.value)}
              spellCheck={false}
              className="w-full h-full p-4 font-mono text-xs sm:text-sm text-zinc-800 dark:text-zinc-200 bg-transparent resize-none outline-none leading-relaxed overflow-auto"
              placeholder="Edit your code in real-time..."
            />
          </div>
        )}
      </div>

      {/* Footer Status Bar */}
      <div className="px-4 py-2 bg-zinc-50 dark:bg-[#252526] border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
        <span>
          {code.split('\n').length} lines • {code.length} characters
        </span>
        <span className="flex items-center gap-1.5 text-brand-600 dark:text-brand-400 font-medium">
          <RefreshCw className="w-3 h-3 animate-spin-slow" />
          Live synced
        </span>
      </div>
    </div>
  );
};
