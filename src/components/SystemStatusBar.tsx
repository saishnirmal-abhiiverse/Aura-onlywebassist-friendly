import React, { useState, useEffect } from 'react';
import { AuraState, AuraSettings } from '../types/aura';
import { Sparkles, MessageSquare, Settings as SettingsIcon, Mic, MicOff, Volume2 } from 'lucide-react';

interface SystemStatusBarProps {
  auraState: AuraState;
  settings: AuraSettings;
  messageCount: number;
  onOpenTranscript: () => void;
  onOpenSettings: () => void;
  isMicActive: boolean;
}

export const SystemStatusBar: React.FC<SystemStatusBarProps> = ({
  auraState,
  settings,
  messageCount,
  onOpenTranscript,
  onOpenSettings,
  isMicActive,
}) => {
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const getStateBadge = () => {
    switch (auraState) {
      case 'listening':
        return { text: 'LISTENING', dot: 'bg-emerald-400 animate-pulse', color: 'text-emerald-400' };
      case 'thinking':
        return { text: 'THINKING', dot: 'bg-purple-400 animate-ping', color: 'text-purple-400' };
      case 'searching':
        return { text: 'SEARCHING', dot: 'bg-sky-400 animate-bounce', color: 'text-sky-400' };
      case 'acting':
        return { text: 'ACTING', dot: 'bg-amber-400 animate-pulse', color: 'text-amber-400' };
      case 'speaking':
        return { text: 'SPEAKING', dot: 'bg-cyan-400 animate-pulse', color: 'text-cyan-400' };
      case 'error':
        return { text: 'ATTENTION', dot: 'bg-red-400', color: 'text-red-400' };
      default:
        return { text: 'ONLINE', dot: 'bg-cyan-400', color: 'text-cyan-400' };
    }
  };

  const badge = getStateBadge();

  return (
    <header className="w-full px-4 sm:px-8 py-3.5 flex items-center justify-between border-b border-white/5 bg-black/40 backdrop-blur-xl z-20">
      {/* Brand & State */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="font-bold text-lg tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-white to-purple-300 font-['Outfit']">
              AURA
            </span>
            <span className="hidden sm:inline-block ml-2 text-[10px] uppercase font-mono tracking-widest text-slate-400 border-l border-slate-700 pl-2">
              Neural Companion
            </span>
          </div>
        </div>

        {/* State indicator */}
        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/80 border border-slate-800 text-[10px] font-mono">
          <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
          <span className={badge.color}>{badge.text}</span>
        </div>
      </div>

      {/* Clock Display */}
      <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-slate-400">
        <span>{timeStr}</span>
      </div>

      {/* Controls & Modals */}
      <div className="flex items-center gap-2">
        {/* Voice engine indicator */}
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/60 border border-slate-800 text-[11px] text-slate-300">
          <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
          <span>{settings.voiceEngine === 'gemini_tts' ? `Gemini (${settings.geminiVoice})` : 'Web Voice'}</span>
        </div>

        {/* Mic state */}
        <div
          className={`p-2 rounded-xl border transition-colors ${
            isMicActive
              ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
              : 'bg-slate-900/60 border-slate-800 text-slate-500'
          }`}
          title={isMicActive ? 'Microphone Active' : 'Microphone Inactive'}
        >
          {isMicActive ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
        </div>

        {/* Transcript drawer toggle */}
        <button
          onClick={onOpenTranscript}
          className="relative p-2 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          title="Conversation Transcript"
        >
          <MessageSquare className="w-4 h-4" />
          {messageCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-cyan-500 text-[9px] font-bold text-black flex items-center justify-center">
              {messageCount > 9 ? '9+' : messageCount}
            </span>
          )}
        </button>

        {/* Settings button */}
        <button
          onClick={onOpenSettings}
          className="p-2 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          title="Settings"
        >
          <SettingsIcon className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
