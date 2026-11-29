import React from 'react';
import { AuraState } from '../types/aura';

interface SoundWaveProps {
  state: AuraState;
  audioLevel: number;
}

export const SoundWave: React.FC<SoundWaveProps> = ({ state, audioLevel }) => {
  const isActive = state === 'listening' || state === 'speaking';
  const barCount = 18;

  return (
    <div className="flex items-center justify-center gap-1.5 h-8 px-4" aria-hidden="true">
      {Array.from({ length: barCount }).map((_, i) => {
        // Compute pseudo frequency curve
        const centerDist = Math.abs(i - barCount / 2) / (barCount / 2);
        const curveFactor = Math.cos(centerDist * Math.PI * 0.5);

        let heightPercent = 15;
        if (isActive) {
          const dynamicBoost = Math.max(0.2, audioLevel);
          const wave = Math.sin((i + Date.now() / 200) * 0.8) * 0.5 + 0.5;
          heightPercent = Math.min(100, Math.max(18, (curveFactor * dynamicBoost * wave * 100)));
        } else if (state === 'thinking' || state === 'searching') {
          const wave = Math.sin((i * 0.6) + (Date.now() / 150)) * 0.5 + 0.5;
          heightPercent = 20 + wave * 35;
        }

        const barColor = state === 'listening'
          ? 'bg-emerald-400'
          : state === 'speaking'
          ? 'bg-sky-400'
          : state === 'thinking' || state === 'searching'
          ? 'bg-purple-400'
          : 'bg-slate-700';

        return (
          <div
            key={i}
            className={`w-1 rounded-full transition-all duration-75 ${barColor} opacity-80`}
            style={{
              height: `${heightPercent}%`,
              boxShadow: isActive ? '0 0 8px currentColor' : 'none',
            }}
          />
        );
      })}
    </div>
  );
};
