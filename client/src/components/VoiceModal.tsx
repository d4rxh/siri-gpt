import React, { useEffect, useState } from 'react';
import { useChat } from '../context/ChatContext';
import { useVoiceConversation } from '../hooks/useVoiceConversation';
import { streamChatDirect } from '../utils/aiClient';
import { SiriOrb } from './SiriOrb';
import { AudioWaveRibbon } from './AudioWaveRibbon';
import {
  Mic,
  MicOff,
  PhoneOff,
  Volume2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  AlertCircle,
  X,
  Send,
  MessageSquare,
} from 'lucide-react';

export const VoiceModal: React.FC = () => {
  const {
    voiceModalOpen,
    setVoiceModalOpen,
    activeConversation,
    activeModel,
    settings,
  } = useChat();

  const [manualText, setManualText] = useState('');
  const [showTextInput, setShowTextInput] = useState(false);
  const [orbSize, setOrbSize] = useState(250);

  useEffect(() => {
    const updateSize = () => {
      const isMobile = window.innerWidth < 640;
      const calculated = isMobile
        ? Math.min(240, Math.floor(window.innerHeight * 0.32))
        : Math.min(320, Math.floor(window.innerHeight * 0.4));
      setOrbSize(calculated);
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const handleVoiceSend = async (text: string) => {
    const currentApiKey = activeModel === 'Atria-Dawn'
      ? settings.atriaApiKey
      : settings.inceptionApiKey;

    // 1. Try backend /api/chat/stream
    try {
      const res = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(currentApiKey ? { 'x-api-key': currentApiKey } : {}),
        },
        body: JSON.stringify({
          conversationId: activeConversation?.id,
          message: text,
          model: activeModel,
          apiKey: currentApiKey,
          systemPrompt: settings.systemPrompt || undefined,
          temperature: settings.temperature,
        }),
      });

      if (res.ok) {
        const reader = res.body?.getReader();
        const decoder = new TextDecoder('utf-8');
        let currentBuffer = '';
        let fullText = '';

        while (reader) {
          const { done, value } = await reader.read();
          if (done) break;
          currentBuffer += decoder.decode(value, { stream: true });
          const lines = currentBuffer.split('\n');
          currentBuffer = lines.pop() || '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith('data: ')) continue;
            try {
              const data = JSON.parse(trimmed.slice(6));
              if (data.type === 'chunk') {
                fullText += data.chunk;
              } else if (data.type === 'done') {
                fullText = data.fullText || fullText;
              }
            } catch {}
          }
        }

        if (fullText.trim()) return fullText.trim();
      }
    } catch (e) {
      console.warn('Backend stream unavailable, checking direct fallback...');
    }

    // 2. Direct client stream (if user configured an API key in settings)
    if (currentApiKey && currentApiKey.trim()) {
      try {
        let directText = '';
        await new Promise<void>((resolve, reject) => {
          streamChatDirect({
            model: activeModel,
            messages: [{ role: 'user', content: text }],
            systemPrompt: settings.systemPrompt,
            temperature: settings.temperature,
            apiKey: currentApiKey,
            customBaseUrl: settings.customApiBaseUrl,
            onChunk: (chunk) => { directText += chunk; },
            onDone: () => resolve(),
            onError: (err) => reject(err),
          });
        });
        if (directText.trim()) return directText.trim();
      } catch (e) {
        console.warn('Direct stream error, trying instant free AI...', e);
      }
    }

    // 3. Instant Zero-Config Free Conversational AI fallback (always succeeds)
    try {
      const prompt = encodeURIComponent(text.trim());
      const sys = encodeURIComponent(settings.systemPrompt || 'You are Siri GPT, a friendly, concise, natural conversational assistant.');
      const res = await fetch(`https://text.pollinations.ai/${prompt}?system=${sys}&model=openai`);
      if (res.ok) {
        const reply = await res.text();
        if (reply && reply.trim()) return reply.trim();
      }
    } catch (err) {
      console.warn('Pollinations fallback failed:', err);
    }

    return "I'm right here! How can I help you today?";
  };

  const {
    voiceState,
    isMuted,
    isPaused,
    userTranscript,
    interimTranscript,
    aiCaption,
    micVolume,
    frequencyData,
    permissionError,
    startSession,
    endSession,
    toggleMute,
    togglePause,
    replayLastResponse,
    speakResponse,
  } = useVoiceConversation({
    onSendMessage: handleVoiceSend,
    selectedVoiceName: settings.voiceName,
    speechRate: settings.speechRate,
    speechPitch: settings.speechPitch,
    language: settings.language,
    elevenLabsVoiceId: settings.elevenLabsVoiceId || 'EXAVITQu4vr4xnSDxMaL',
    useElevenLabs: settings.useElevenLabs !== false,
  });

  useEffect(() => {
    if (voiceModalOpen) {
      startSession();
    } else {
      endSession();
    }
  }, [voiceModalOpen]);

  const handleManualSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!manualText.trim()) return;
    const txt = manualText.trim();
    setManualText('');
    handleVoiceSend(txt).then((ans) => {
      if (ans) speakResponse(ans);
    });
  };

  if (!voiceModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-between bg-[#111113] text-white overflow-hidden select-none animate-fadeIn">
      {/* Subtle Ambient Cosmic Background Glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] sm:w-[500px] h-[380px] sm:h-[500px] bg-gradient-to-tr from-cyan-500/20 via-purple-600/15 to-transparent rounded-full blur-[120px] animate-pulse-subtle" />
      </div>

      {/* Top Header */}
      <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 py-4 border-b border-white/10 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl overflow-hidden flex-shrink-0 shadow-md">
            <img
              src="/siri-icon.png"
              alt="Siri GPT"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="font-semibold text-base sm:text-lg tracking-tight">Siri GPT Voice</h2>
              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                ElevenLabs AI
              </span>
            </div>
            <p className="text-[11px] text-white/50">{activeModel} • Realistic Indian Voice</p>
          </div>
        </div>

        {/* State Pill */}
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-medium">
          <span
            className={`w-2 h-2 rounded-full ${
              voiceState === 'listening'
                ? 'bg-cyan-400 animate-pulse'
                : voiceState === 'thinking'
                ? 'bg-purple-400 animate-ping'
                : voiceState === 'speaking'
                ? 'bg-pink-400 animate-pulse'
                : 'bg-white/40'
            }`}
          />
          <span className="capitalize text-[11px] sm:text-xs">
            {voiceState === 'listening'
              ? 'Listening...'
              : voiceState === 'thinking'
              ? 'Thinking...'
              : voiceState === 'speaking'
              ? 'Speaking'
              : 'Paused'}
          </span>
        </div>

        {/* Close Button */}
        <button
          onClick={() => {
            endSession();
            setVoiceModalOpen(false);
          }}
          className="p-2 text-white/60 hover:text-white rounded-full hover:bg-white/10 transition"
          aria-label="Exit Voice Mode"
        >
          <X className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>
      </div>

      {/* Permission Warning */}
      {permissionError && (
        <div className="relative z-10 mx-auto mt-2 max-w-sm sm:max-w-md px-3 py-2 bg-red-500/20 border border-red-500/40 rounded-xl flex items-center gap-2.5 text-red-200 text-xs backdrop-blur">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
          <span className="flex-1">{permissionError}</span>
        </div>
      )}

      {/* Center Liquid Orb & Sound Bars */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 my-auto">
        <div className="relative flex items-center justify-center my-1 sm:my-3">
          <SiriOrb
            state={voiceState}
            volume={micVolume}
            frequencies={frequencyData}
            size={orbSize}
            onOrbClick={() => {
              if (voiceState === 'speaking') {
                replayLastResponse();
              }
            }}
          />
        </div>

        {/* Minimal Clean Sound Wave */}
        <div className="mt-2">
          <AudioWaveRibbon state={voiceState} volume={micVolume} frequencies={frequencyData} />
        </div>

        {/* Real-time Subtitles / Captions */}
        <div className="mt-3 sm:mt-5 max-w-md w-full text-center px-4 min-h-[60px] flex flex-col items-center justify-center">
          {voiceState === 'listening' && (
            <div className="text-white/85 font-medium text-base sm:text-lg leading-relaxed animate-fadeIn">
              {userTranscript || interimTranscript ? (
                <span>
                  "{userTranscript} <span className="text-cyan-400/80">{interimTranscript}</span>"
                </span>
              ) : (
                <span className="text-white/40 text-sm italic flex items-center gap-2">
                  <Mic className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                  Listening... speak naturally
                </span>
              )}
            </div>
          )}

          {voiceState === 'thinking' && (
            <div className="flex items-center gap-2 text-purple-300 animate-pulse text-sm sm:text-base font-medium">
              <Sparkles className="w-4 h-4 animate-spin" />
              <span>Thinking...</span>
            </div>
          )}

          {voiceState === 'speaking' && (
            <div className="text-white text-sm sm:text-base font-normal leading-relaxed line-clamp-3 animate-fadeIn">
              "{aiCaption}"
            </div>
          )}
        </div>

        {/* Quick Suggestion Chips */}
        {voiceState === 'listening' && !userTranscript && (
          <div className="flex flex-wrap gap-1.5 justify-center mt-2 max-w-xs sm:max-w-md">
            {[
              'Tell me a fact',
              'Explain AI diffusion',
              'Tell me a joke',
            ].map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => {
                  handleVoiceSend(prompt).then((ans) => {
                    if (ans) speakResponse(ans);
                  });
                }}
                className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-[11px] sm:text-xs text-white/80 transition"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        {/* Optional Text Input in Voice Mode */}
        {showTextInput && (
          <form
            onSubmit={handleManualSubmit}
            className="w-full max-w-xs sm:max-w-md mt-3 flex items-center gap-2 px-3 py-1.5 bg-white/10 rounded-2xl border border-white/20 backdrop-blur shadow-xl"
          >
            <input
              type="text"
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              placeholder="Type message to Siri GPT..."
              className="flex-1 bg-transparent text-xs sm:text-sm text-white placeholder-white/40 outline-none"
              autoFocus
            />
            <button
              type="submit"
              className="p-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-semibold transition"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        )}
      </div>

      {/* Bottom Controls Bar */}
      <div className="relative z-10 px-4 sm:px-6 py-4 sm:py-6 flex items-center justify-center gap-3 sm:gap-5 border-t border-white/10 bg-black/40 backdrop-blur-xl">
        {/* Toggle Manual Text Input */}
        <button
          onClick={() => setShowTextInput((prev) => !prev)}
          className={`p-3 rounded-full transition shadow-md active:scale-95 ${
            showTextInput
              ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40'
              : 'bg-white/10 text-white/80 hover:text-white hover:bg-white/20'
          }`}
          title="Type message"
        >
          <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* Replay latest response */}
        <button
          onClick={replayLastResponse}
          className="p-3 rounded-full bg-white/10 text-white/80 hover:text-white hover:bg-white/20 transition-all shadow-md active:scale-95"
          title="Replay Response"
        >
          <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* Mute/Unmute Mic */}
        <button
          onClick={toggleMute}
          className={`p-3.5 rounded-full transition-all shadow-md active:scale-95 ${
            isMuted
              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
              : 'bg-white/10 text-white hover:bg-white/20'
          }`}
          title={isMuted ? 'Unmute Microphone' : 'Mute Microphone'}
        >
          {isMuted ? (
            <MicOff className="w-5 h-5 sm:w-6 sm:h-6" />
          ) : (
            <Mic className="w-5 h-5 sm:w-6 sm:h-6" />
          )}
        </button>

        {/* End Voice Conversation (Hang up) */}
        <button
          onClick={() => {
            endSession();
            setVoiceModalOpen(false);
          }}
          className="p-4 rounded-full bg-red-600 hover:bg-red-500 text-white shadow-xl hover:shadow-red-500/40 transition-all active:scale-90"
          title="End Voice Conversation"
        >
          <PhoneOff className="w-6 h-6 sm:w-7 sm:h-7" />
        </button>

        {/* Pause/Resume Conversation */}
        <button
          onClick={togglePause}
          className={`p-3 rounded-full transition-all shadow-md active:scale-95 ${
            isPaused
              ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
              : 'bg-white/10 text-white hover:bg-white/20'
          }`}
          title={isPaused ? 'Resume' : 'Pause'}
        >
          {isPaused ? (
            <Play className="w-4 h-4 sm:w-5 sm:h-5" />
          ) : (
            <Pause className="w-4 h-4 sm:w-5 sm:h-5" />
          )}
        </button>

        {/* Restart voice session */}
        <button
          onClick={() => {
            endSession();
            setTimeout(startSession, 200);
          }}
          className="p-3 rounded-full bg-white/10 text-white/80 hover:text-white hover:bg-white/20 transition-all shadow-md active:scale-95"
          title="Restart Session"
        >
          <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      </div>
    </div>
  );
};
