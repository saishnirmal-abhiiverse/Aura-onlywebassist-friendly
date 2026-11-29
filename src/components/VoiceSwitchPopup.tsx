import React, { useEffect, useRef, useState } from 'react';
import { Check, Sliders, Sparkles, User, Volume2 } from 'lucide-react';
import { AuraSettings, VoiceGender } from '../types/aura';
import { voiceProfileService } from '../services/voiceProfileService';

interface VoiceSwitchPopupProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AuraSettings;
  onSwitchGender: (gender: VoiceGender) => void;
  onOpenVoiceSettings: () => void;
  onOpenGreetingSettings: () => void;
}

export const VoiceSwitchPopup: React.FC<VoiceSwitchPopupProps> = ({
  isOpen,
  onClose,
  settings,
  onSwitchGender,
  onOpenVoiceSettings,
  onOpenGreetingSettings,
}) => {
  const popupRef = useRef<HTMLDivElement | null>(null);
  const [confirmMessage, setConfirmMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('[data-voice-switch-trigger="true"]')) return;
      if (popupRef.current && !popupRef.current.contains(target)) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    window.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeProfile = voiceProfileService.getProfile(settings.voiceProfileId);
  const activeGender = settings.preferredGender || activeProfile.gender;

  const handleSelect = (gender: VoiceGender) => {
    if (gender === activeGender) return;
    onSwitchGender(gender);
    setConfirmMessage(
      gender === 'male' ? 'Switched to Male Voice' : 'Switched to Female Voice'
    );
    setTimeout(() => setConfirmMessage(null), 1800);
  };

  return (
    <div
      ref={popupRef}
      role="dialog"
      aria-label="Quick Voice Switch"
      className="absolute right-4 sm:right-10 top-18 sm:top-20 z-50 w-72 rounded-2xl bg-[#050a18]/95 border border-blue-400/35 shadow-[0_0_40px_rgba(37,99,235,0.35)] backdrop-blur-xl p-4 text-slate-100 animate-in fade-in zoom-in-95 duration-150 select-none"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-300">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-semibold tracking-wide text-slate-100 font-['Outfit']">
            Quick Voice Switch
          </span>
        </div>
        <span className="text-[10px] font-mono text-cyan-300/80 uppercase">Instant</span>
      </div>

      {/* Segmented Male / Female Selector */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-900/90 border border-slate-800">
        <button
          type="button"
          onClick={() => handleSelect('male')}
          className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer ${
            activeGender === 'male'
              ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-[0_0_16px_rgba(59,130,246,0.5)]'
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          <span>Male Voice</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelect('female')}
          className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer ${
            activeGender === 'female'
              ? 'bg-gradient-to-r from-blue-600 to-indigo-500 text-white shadow-[0_0_16px_rgba(99,102,241,0.5)]'
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          <span>Female Voice</span>
        </button>
      </div>

      {/* Active Profile Status & Confirmation Animation */}
      <div className="mt-3 px-3 py-2 rounded-xl bg-slate-900/60 border border-blue-500/20 flex items-center justify-between">
        <div className="min-w-0">
          <div className="text-[11px] font-medium text-blue-200 truncate">
            {activeProfile.name}
          </div>
          <div className="text-[10px] text-slate-400 truncate">
            {activeProfile.subtitle}
          </div>
        </div>
        <Volume2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
      </div>

      {confirmMessage && (
        <div className="mt-2.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-medium flex items-center gap-1.5 animate-in fade-in slide-in-from-top-1 duration-200">
          <Check className="w-3.5 h-3.5 shrink-0" />
          <span>{confirmMessage}</span>
        </div>
      )}

      {/* Quick Links */}
      <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenVoiceSettings();
          }}
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] text-slate-300 hover:text-white transition-colors cursor-pointer"
        >
          <Sliders className="w-3 h-3 text-cyan-400" />
          <span>All 6 Voices</span>
        </button>
        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenGreetingSettings();
          }}
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] text-slate-300 hover:text-white transition-colors cursor-pointer"
        >
          <Sparkles className="w-3 h-3 text-blue-400" />
          <span>Greeting</span>
        </button>
      </div>
    </div>
  );
};
