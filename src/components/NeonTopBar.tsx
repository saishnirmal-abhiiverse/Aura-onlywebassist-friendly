import React from 'react';
import { History, Settings, Volume2, VolumeX } from 'lucide-react';
import { SupportedLanguage, VoiceGender } from '../types/aura';
import { languageService } from '../services/languageService';

interface NeonTopBarProps {
  onOpenHistory: () => void;
  onToggleVoicePopup: () => void;
  onOpenSettings: (tab?: 'voice' | 'language') => void;
  isVoicePopupOpen: boolean;
  preferredGender: VoiceGender;
  language: SupportedLanguage;
  isMuted: boolean;
  onToggleMute: () => void;
}

export const NeonTopBar: React.FC<NeonTopBarProps> = ({
  onOpenHistory,
  onToggleVoicePopup,
  onOpenSettings,
  isVoicePopupOpen,
  preferredGender,
  language,
  isMuted,
  onToggleMute,
}) => {
  const langOption = languageService.getLanguageOption(language);

  return (
    <header className="relative w-full px-5 sm:px-10 pt-5 pb-2 flex items-center justify-between z-30 select-none">
      {/* Brand: Glowing circular icon + Tracked text "A U R A" + Active Language Pill */}
      <div className="flex items-center gap-3 sm:gap-3.5">
        <div className="relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-blue-400/80 bg-slate-950/80 shadow-[0_0_15px_rgba(96,165,250,0.65)]">
          <span className="text-white text-base sm:text-lg font-light tracking-tighter leading-none mb-0.5 font-sans drop-shadow-[0_0_8px_rgba(255,255,255,0.9)]">
            ∧
          </span>
        </div>

        <span
          className="text-white text-sm sm:text-base font-medium tracking-[0.45em] font-['Outfit',sans-serif]"
          style={{
            textShadow: '0 0 10px rgba(147, 197, 253, 0.75)',
          }}
        >
          A U R A
        </span>

        <button
          type="button"
          onClick={() => onOpenSettings('language')}
          title={`Active language: ${langOption.name} (Click to change)`}
          className="hidden xs:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-500/15 hover:bg-blue-500/25 border border-blue-400/30 text-[10px] font-mono text-blue-200 transition-colors cursor-pointer"
        >
          <span>{langOption.shortCode}</span>
        </button>
      </div>

      {/* Top Right Action Icons */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* ✨ Quick Male / Female Voice Switch Trigger */}
        <button
          type="button"
          data-voice-switch-trigger="true"
          onClick={onToggleVoicePopup}
          aria-label="Quick Male or Female Voice Switch"
          aria-expanded={isVoicePopupOpen}
          className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border transition-all duration-200 cursor-pointer shadow-[0_0_10px_rgba(0,0,0,0.5)] active:scale-95 ${
            isVoicePopupOpen
              ? 'border-cyan-400 bg-cyan-500/20 text-white shadow-[0_0_18px_rgba(34,211,238,0.45)]'
              : 'border-white/20 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white'
          }`}
          title="Quick Male / Female Voice Switch"
        >
          <span className="text-xs">✨</span>
          <span
            className={`absolute -bottom-0.5 -right-0.5 px-1 rounded-full text-[8px] font-bold uppercase leading-tight border ${
              preferredGender === 'male'
                ? 'bg-blue-600 text-white border-blue-300/60'
                : 'bg-indigo-600 text-white border-indigo-300/60'
            }`}
          >
            {preferredGender === 'male' ? 'M' : 'F'}
          </span>
        </button>

        {/* Chat History Icon Button */}
        <button
          type="button"
          onClick={onOpenHistory}
          aria-label="Open Chat History"
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border border-white/20 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all duration-200 cursor-pointer shadow-[0_0_10px_rgba(0,0,0,0.5)] active:scale-95"
          title="Chat History (48h)"
        >
          <History className="w-4 h-4 stroke-[1.8]" />
        </button>

        {/* Settings Icon Button */}
        <button
          type="button"
          onClick={() => onOpenSettings('voice')}
          aria-label="Open AURA Settings"
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border border-white/20 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all duration-200 cursor-pointer shadow-[0_0_10px_rgba(0,0,0,0.5)] active:scale-95"
          title="Voice, Language & Assistant Settings"
        >
          <Settings className="w-4 h-4 stroke-[1.8]" />
        </button>

        {/* Volume / Speaker Mute Toggle */}
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? 'Unmute Voice Output' : 'Mute Voice Output'}
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border border-white/20 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all duration-200 cursor-pointer shadow-[0_0_10px_rgba(0,0,0,0.5)] active:scale-95"
          title={isMuted ? 'Unmute Voice' : 'Mute Voice'}
        >
          {isMuted ? (
            <VolumeX className="w-4 h-4 stroke-[1.8] text-rose-400" />
          ) : (
            <Volume2 className="w-4 h-4 stroke-[1.8]" />
          )}
        </button>
      </div>
    </header>
  );
};
