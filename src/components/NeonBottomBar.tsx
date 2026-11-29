import React from 'react';
import { Sparkles, Mic, MicOff } from 'lucide-react';
import { LiveSessionStatus } from '../hooks/useLiveSession';

interface NeonBottomBarProps {
  status: LiveSessionStatus;
  onClick: () => void;
  wakeWordEnabled?: boolean;
}

export const NeonBottomBar: React.FC<NeonBottomBarProps> = ({
  status,
  onClick,
  wakeWordEnabled = true,
}) => {
  const isLive = status === 'listening' || status === 'speaking' || status === 'connecting';

  return (
    <div className="w-full pb-8 pt-4 flex flex-col items-center justify-center z-20 select-none">
      <button
        onClick={onClick}
        aria-label={isLive ? 'End Voice Session' : 'Start Voice Conversation with AURA'}
        className="group relative flex items-center justify-center gap-2.5 px-7 py-3 rounded-full border border-blue-400/40 bg-gradient-to-r from-slate-950/80 via-blue-950/30 to-slate-950/80 backdrop-blur-xl hover:border-blue-300 transition-all duration-300 cursor-pointer shadow-[0_0_20px_rgba(59,130,246,0.35)] hover:shadow-[0_0_30px_rgba(96,165,250,0.55)] active:scale-95"
      >
        {/* Glow halo */}
        <div className="absolute inset-0 rounded-full bg-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

        {/* Sparkle icon matching screenshot */}
        <Sparkles
          className={`w-4 h-4 text-blue-200 transition-transform duration-300 group-hover:scale-110 drop-shadow-[0_0_8px_rgba(147,197,253,0.8)] ${
            isLive ? 'animate-pulse text-cyan-200' : ''
          }`}
        />

        {/* Button Label matching screenshot */}
        <span
          className="text-xs sm:text-sm font-medium tracking-wider text-slate-100 font-['Outfit',sans-serif]"
          style={{
            textShadow: '0 0 10px rgba(147, 197, 253, 0.6)',
          }}
        >
          {isLive ? 'End Conversation' : 'Ask AURA...'}
        </span>
      </button>

      {/* Helpful subtle hint */}
      <span className="mt-2.5 text-[11px] text-slate-400/80 tracking-wide font-['Plus_Jakarta_Sans',sans-serif]">
        {status === 'speaking'
          ? 'AURA is speaking · Speak anytime to interrupt'
          : status === 'listening'
          ? 'Listening in real-time · Just speak naturally'
          : status === 'connecting'
          ? 'Connecting to Gemini Live audio...'
          : wakeWordEnabled
          ? 'Say "Hey AURA" or tap button to talk hands-free'
          : 'Tap capsule or button to start real-time voice'}
      </span>
    </div>
  );
};
