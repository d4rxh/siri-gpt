import React, { useEffect } from 'react';
import { ChatProvider, useChat } from './context/ChatContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { ChatArea } from './components/ChatArea';
import { InputComposer } from './components/InputComposer';
import { VoiceModal } from './components/VoiceModal';
import { SettingsModal } from './components/SettingsModal';
import { ShareModal } from './components/ShareModal';
import { CanvasModal } from './components/CanvasModal';

const ChatAppContent: React.FC = () => {
  const {
    createNewChat,
    voiceModalOpen,
    setVoiceModalOpen,
    settingsModalOpen,
    setSettingsModalOpen,
    shareModalOpen,
    setShareModalOpen,
    canvasOpen,
    closeCanvas,
  } = useChat();

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + K => New Chat
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        createNewChat();
      }

      // Escape => Close any open modal
      if (e.key === 'Escape') {
        if (voiceModalOpen) setVoiceModalOpen(false);
        if (settingsModalOpen) setSettingsModalOpen(false);
        if (shareModalOpen) setShareModalOpen(false);
        if (canvasOpen) closeCanvas();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    createNewChat,
    voiceModalOpen,
    settingsModalOpen,
    shareModalOpen,
    canvasOpen,
    setVoiceModalOpen,
    setSettingsModalOpen,
    setShareModalOpen,
    closeCanvas,
  ]);

  return (
    <div className="flex h-[100dvh] w-full max-w-full overflow-hidden bg-white dark:bg-[#212121] text-zinc-900 dark:text-[#ececec]">
      {/* Collapsible Left Sidebar */}
      <Sidebar />

      {/* Main Chat Interface */}
      <main className="flex-1 flex flex-col h-full min-w-0 max-w-full relative overflow-hidden">
        <Header />
        <ChatArea />
        <InputComposer />
      </main>

      {/* Voice Mode Fullscreen Overlay */}
      <VoiceModal />

      {/* Settings Modal */}
      <SettingsModal />

      {/* Share Modal */}
      <ShareModal />

      {/* Interactive Code & HTML Canvas Sandbox */}
      <CanvasModal />
    </div>
  );
};

export function App() {
  return (
    <ChatProvider>
      <ChatAppContent />
    </ChatProvider>
  );
}

export default App;
