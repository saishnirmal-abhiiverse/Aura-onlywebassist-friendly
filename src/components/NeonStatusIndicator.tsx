import React from 'react';
import { LiveSessionStatus } from '../hooks/useLiveSession';

interface NeonStatusIndicatorProps {
  status: LiveSessionStatus;
  wakeWordEnabled?: boolean;
  isWakeWordListening?: boolean;
  wakeWordDetected?: boolean;
}

export const NeonStatusIndicator: React.FC<NeonStatusIndicatorProps> = ({
  status,
  wakeWordEnabled = true,
  isWakeWordListening = false,
  wakeWordDetected = false,
}) => {
  const getStatusLabel = () => {
    if (wakeWordDetected) {
      return '"Hey AURA" Detected!';
    }
    switch (status) {
      case 'listening':
        return 'Listening...';
      case 'speaking':
        return 'Speaking...';
      case 'connecting':
        return 'Connecting...';
      case 'error':
        return 'Offline';
      case 'disconnected':
      default:
        return wakeWordEnabled && isWakeWordListening
          ? 'Listening for "Hey AURA"...'
          : 'Ready to talk';
    }
  };

  const isLive = status === 'listening' || status === 'speaking' || wakeWordDetected;

  return (
    <aside
      aria-live="polite"
      className="hidden sm:flex absolute right-8 sm:right-14 top-1/2 -translate-y-1/2 items-center gap-3 select-none pointer-events-none z-20"
    >
      {/* Glowing Neon Dot matching reference screenshot */}
      <div className="relative flex items-center justify-center">
        {isLive && (
          <span className="absolute w-4 h-4 rounded-full bg-blue-400/50 animate-ping" />
        )}
        <div
          className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
            wakeWordDetected
              ? 'bg-emerald-300 shadow-[0_0_16px_#34d399]'
              : status === 'speaking'
              ? 'bg-cyan-300 shadow-[0_0_12px_#38bdf8]'
              : status === 'listening'
              ? 'bg-blue-400 shadow-[0_0_14px_#60a5fa]'
              : status === 'connecting'
              ? 'bg-indigo-400 animate-pulse shadow-[0_0_10px_#818cf8]'
              : isWakeWordListening
              ? 'bg-blue-400/80 shadow-[0_0_10px_#60a5fa] animate-pulse'
              : 'bg-blue-500/40'
          }`}
        />
      </div>

      {/* Status Label Text */}
      <span
        className={`text-xs sm:text-sm font-medium tracking-wide font-['Plus_Jakarta_Sans',sans-serif] transition-colors ${
          wakeWordDetected ? 'text-emerald-200' : 'text-slate-200'
        }`}
        style={{
          textShadow: isLive ? '0 0 10px rgba(147, 197, 253, 0.75)' : 'none',
        }}
      >
        {getStatusLabel()}
      </span>
    </aside>
  );
};
