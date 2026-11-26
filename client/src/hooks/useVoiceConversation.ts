import { useState, useEffect, useRef, useCallback } from 'react';
import { VoiceState } from '../types';

interface UseVoiceConversationProps {
  onSendMessage: (text: string) => Promise<string | void>;
  systemPrompt?: string;
  selectedVoiceName?: string;
  speechRate?: number;
  speechPitch?: number;
  language?: string;
  elevenLabsVoiceId?: string;
  useElevenLabs?: boolean;
}

export function useVoiceConversation({
  onSendMessage,
  selectedVoiceName,
  speechRate = 1.0,
  speechPitch = 1.0,
  language = 'en-US',
  elevenLabsVoiceId,
  useElevenLabs = true,
}: UseVoiceConversationProps) {
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [userTranscript, setUserTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [aiCaption, setAiCaption] = useState('');
  const [lastAiResponse, setLastAiResponse] = useState('');
  const [micVolume, setMicVolume] = useState<number>(0);
  const [frequencyData, setFrequencyData] = useState<number[]>(new Array(32).fill(0));
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);

  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<any>(null);
  const animationFrameRef = useRef<number | null>(null);
  const silenceTimerRef = useRef<any>(null);
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const isSessionActiveRef = useRef<boolean>(false);

  // Load available speech synthesis voices
  useEffect(() => {
    const updateVoices = () => {
      if ('speechSynthesis' in window) {
        const voices = window.speechSynthesis.getVoices();
        setAvailableVoices(voices);
      }
    };

    updateVoices();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
  }, []);

  // Audio Analyzer Animation Loop
  const startAudioAnalysis = useCallback(() => {
    if (!analyserRef.current) return;
    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const updateMetrics = () => {
      if (!isSessionActiveRef.current) return;

      analyser.getByteFrequencyData(dataArray);

      // Calculate average volume
      let sum = 0;
      const step = Math.floor(bufferLength / 32) || 1;
      const sampledFrequencies: number[] = [];

      for (let i = 0; i < 32; i++) {
        const val = dataArray[i * step] || 0;
        sum += val;
        sampledFrequencies.push(val / 255); // 0.0 to 1.0
      }

      const avg = sum / (32 * 255);
      setMicVolume(avg);
      setFrequencyData(sampledFrequencies);

      animationFrameRef.current = requestAnimationFrame(updateMetrics);
    };

    animationFrameRef.current = requestAnimationFrame(updateMetrics);
  }, []);

  // Fallback browser speech synthesis
  const fallbackBrowserSpeak = useCallback(
    (cleanText: string) => {
      if (!('speechSynthesis' in window)) {
        if (isSessionActiveRef.current && !isPaused) {
          setVoiceState('listening');
          restartRecognition();
        } else {
          setVoiceState('idle');
        }
        return;
      }

      window.speechSynthesis.cancel();
      setVoiceState('speaking');

      const utterance = new SpeechSynthesisUtterance(cleanText);
      currentUtteranceRef.current = utterance;

      utterance.rate = speechRate || 1.0;
      utterance.pitch = speechPitch || 1.0;
      utterance.lang = language || 'en-US';

      // Pick chosen voice or preferred natural voice
      if (availableVoices.length > 0) {
        const chosen = availableVoices.find((v) => v.name === selectedVoiceName);
        if (chosen) {
          utterance.voice = chosen;
        } else {
          const natural = availableVoices.find(
            (v) =>
              (v.name.includes('Samantha') ||
                v.name.includes('Siri') ||
                v.name.includes('Natural') ||
                v.name.includes('Google') ||
                v.name.includes('Premium') ||
                v.name.includes('India')) &&
              (v.lang.startsWith('en') || v.lang.startsWith('hi'))
          );
          if (natural) utterance.voice = natural;
        }
      }

      let speechOscInterval: any = null;
      utterance.onstart = () => {
        speechOscInterval = setInterval(() => {
          const fakeFrequencies = Array.from({ length: 32 }, () =>
            Math.sin(Date.now() / 150 + Math.random()) * 0.4 + 0.4
          );
          setFrequencyData(fakeFrequencies);
          setMicVolume(0.4 + Math.random() * 0.3);
        }, 80);
      };

      utterance.onend = () => {
        if (speechOscInterval) clearInterval(speechOscInterval);
        setMicVolume(0);
        if (isSessionActiveRef.current && !isPaused) {
          setVoiceState('listening');
          restartRecognition();
        } else {
          setVoiceState('idle');
        }
      };

      utterance.onerror = (e) => {
        if (speechOscInterval) clearInterval(speechOscInterval);
        console.error('Speech synthesis error:', e);
        if (isSessionActiveRef.current && !isPaused) {
          setVoiceState('listening');
          restartRecognition();
        }
      };

      window.speechSynthesis.speak(utterance);
    },
    [availableVoices, selectedVoiceName, speechRate, speechPitch, language, isPaused]
  );

  // ElevenLabs High-Fidelity Realistic TTS with seamless fallback
  const speakResponse = useCallback(
    async (text: string) => {
      if (!text.trim()) {
        setVoiceState('listening');
        return;
      }

      // Cancel previous utterances or audio
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current = null;
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }

      setVoiceState('speaking');
      setAiCaption(text);
      setLastAiResponse(text);

      // Clean markdown tags for natural speech
      const cleanText = text
        .replace(/```[\s\S]*?```/g, ' [code snippet omitted] ')
        .replace(/`([^`]+)`/g, '$1')
        .replace(/[#*`_~\[\]\(\)>]/g, '')
        .replace(/https?:\/\/\S+/g, 'link')
        .replace(/\s+/g, ' ')
        .trim();

      if (!cleanText) {
        setVoiceState('listening');
        restartRecognition();
        return;
      }

      // Try ElevenLabs High-Fidelity Voice first
      if (useElevenLabs !== false) {
        try {
          const res = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: cleanText,
              voiceId: elevenLabsVoiceId || 'EXAVITQu4vr4xnSDxMaL',
            }),
          });

          if (res.ok) {
            const blob = await res.blob();
            const audioUrl = URL.createObjectURL(blob);
            const audio = new Audio(audioUrl);
            activeAudioRef.current = audio;

            let speechOscInterval: any = null;
            audio.onplay = () => {
              setVoiceState('speaking');
              speechOscInterval = setInterval(() => {
                const fakeFrequencies = Array.from({ length: 32 }, () =>
                  Math.sin(Date.now() / 130 + Math.random()) * 0.45 + 0.45
                );
                setFrequencyData(fakeFrequencies);
                setMicVolume(0.45 + Math.random() * 0.35);
              }, 70);
            };

            audio.onended = () => {
              if (speechOscInterval) clearInterval(speechOscInterval);
              URL.revokeObjectURL(audioUrl);
              activeAudioRef.current = null;
              setMicVolume(0);
              if (isSessionActiveRef.current && !isPaused) {
                setVoiceState('listening');
                restartRecognition();
              } else {
                setVoiceState('idle');
              }
            };

            audio.onerror = (e) => {
              if (speechOscInterval) clearInterval(speechOscInterval);
              URL.revokeObjectURL(audioUrl);
              activeAudioRef.current = null;
              console.warn('ElevenLabs playback error, falling back to browser speech:', e);
              fallbackBrowserSpeak(cleanText);
            };

            await audio.play();
            return;
          }
        } catch (err) {
          console.warn('ElevenLabs TTS request error, falling back to browser speech:', err);
        }
      }

      // Fallback to browser Web Speech API
      fallbackBrowserSpeak(cleanText);
    },
    [useElevenLabs, elevenLabsVoiceId, fallbackBrowserSpeak, isPaused]
  );

  // Setup Web Speech Recognition
  const setupSpeechRecognition = useCallback(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setPermissionError('Speech Recognition is not supported in this browser. Try Chrome, Edge, or Safari.');
      return null;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = language || 'en-US';

    recognition.onresult = (event: any) => {
      let finalStr = '';
      let interimStr = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalStr += event.results[i][0].transcript;
        } else {
          interimStr += event.results[i][0].transcript;
        }
      }

      if (interimStr) {
        setInterimTranscript(interimStr);
      }

      if (finalStr) {
        setUserTranscript(finalStr);
        setInterimTranscript('');

        // Reset silence timer and auto-submit
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = setTimeout(() => {
          handleUserSpeechDone(finalStr);
        }, 1200);
      }
    };

    recognition.onerror = (event: any) => {
      console.warn('Speech recognition warning/error:', event.error);
      if (event.error === 'not-allowed') {
        setPermissionError('Microphone permission was denied. Please allow microphone access in your browser settings.');
      }
    };

    recognition.onend = () => {
      // Auto-restart if we are still listening and session active
      if (isSessionActiveRef.current && voiceState === 'listening' && !isPaused) {
        try {
          recognition.start();
        } catch {}
      }
    };

    return recognition;
  }, [language, voiceState, isPaused]);

  const restartRecognition = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {}
      setTimeout(() => {
        if (isSessionActiveRef.current && !isPaused) {
          try {
            recognitionRef.current.start();
          } catch {}
        }
      }, 200);
    }
  };

  const handleUserSpeechDone = async (text: string) => {
    if (!text.trim() || isPaused) return;

    // Pause recognition while AI thinks & speaks
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }

    setVoiceState('thinking');
    setUserTranscript(text);
    setInterimTranscript('');

    try {
      const response = await onSendMessage(text);
      if (response) {
        speakResponse(response);
      } else {
        setVoiceState('listening');
        restartRecognition();
      }
    } catch (e) {
      console.error('Error getting response in voice mode:', e);
      setVoiceState('listening');
      restartRecognition();
    }
  };

  // Start Voice Session
  const startSession = async () => {
    setPermissionError(null);
    try {
      // Request mic
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      // AudioContext
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyserRef.current = analyser;

      const source = ctx.createMediaStreamSource(stream);
      source.connect(analyser);

      isSessionActiveRef.current = true;
      setIsPaused(false);
      setIsMuted(false);
      setVoiceState('listening');

      startAudioAnalysis();

      // Init Recognition
      const recognition = setupSpeechRecognition();
      if (recognition) {
        recognitionRef.current = recognition;
        try {
          recognition.start();
        } catch (e) {
          console.error('Recognition start error:', e);
        }
      }
    } catch (err: any) {
      console.error('Microphone error:', err);
      setPermissionError(
        err.name === 'NotAllowedError'
          ? 'Microphone permission was denied. Please grant microphone access to use Voice Mode.'
          : 'Could not initialize audio device: ' + err.message
      );
      setVoiceState('idle');
    }
  };

  // End Voice Session
  const endSession = useCallback(() => {
    isSessionActiveRef.current = false;
    setVoiceState('idle');

    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
        recognitionRef.current.abort();
      } catch {}
      recognitionRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    setMicVolume(0);
    setFrequencyData(new Array(32).fill(0));
    setUserTranscript('');
    setInterimTranscript('');
  }, []);

  const toggleMute = () => {
    if (mediaStreamRef.current) {
      const audioTrack = mediaStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
      }
    }
  };

  const togglePause = () => {
    if (activeAudioRef.current) {
      if (!isPaused) {
        activeAudioRef.current.pause();
      } else {
        activeAudioRef.current.play().catch(() => {});
      }
    }

    if (isPaused) {
      setIsPaused(false);
      setVoiceState('listening');
      restartRecognition();
    } else {
      setIsPaused(true);
      setVoiceState('idle');
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
    }
  };

  const replayLastResponse = () => {
    if (lastAiResponse) {
      speakResponse(lastAiResponse);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      endSession();
    };
  }, [endSession]);

  return {
    voiceState,
    isMuted,
    isPaused,
    userTranscript,
    interimTranscript,
    aiCaption,
    lastAiResponse,
    micVolume,
    frequencyData,
    permissionError,
    availableVoices,
    startSession,
    endSession,
    toggleMute,
    togglePause,
    replayLastResponse,
    speakResponse,
  };
}
