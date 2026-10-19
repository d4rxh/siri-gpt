import React from 'react';
import { VoiceState } from '../types';

interface AudioWaveRibbonProps {
  state: VoiceState;
  volume: number; // 0 to 1
  frequencies?: number[];
}

export const AudioWaveRibbon: React.FC<AudioWaveRibbonProps> = ({
  state,
  volume = 0,
}) => {
  // A clean, minimalist, high-end Apple / ChatGPT sound visualizer (4 gentle pulsing glowing sound bars)
  const isSpeaking = state === 'speaking';
  const isListening = state === 'listening';
  const isThinking = state === 'thinking';

  const bars = [0.4, 0.8, 1.0, 0.6, 0.9, 0.5];

  return (
    <div className="flex items-center justify-center gap-1.5 h-8">
      {bars.map((weight, idx) => {
        let height = 6;
        if (isListening) {
          height = Math.max(6, Math.min(28, 6 + volume * 26 * weight));
        } else if (isSpeaking) {
          height = Math.max(6, Math.min(28, 8 + Math.sin(Date.now() / 150 + idx) * 10 * weight + volume * 14));
        } else if (isThinking) {
          height = Math.max(6, 6 + Math.sin(Date.now() / 200 + idx) * 10);
        }

        const bg =
          isSpeaking
            ? '#ff2d55'
            : isThinking
            ? '#af52de'
            : isListening
            ? '#2997ff'
            : 'rgba(255, 255, 255, 0.25)';

        return (
          <div
            key={idx}
            className="w-1 rounded-full transition-all duration-100 ease-out"
            style={{
              height: `${height}px`,
              backgroundColor: bg,
              boxShadow: isListening || isSpeaking ? `0 0 8px ${bg}` : 'none',
            }}
          />
        );
      })}
    </div>
  );
};
