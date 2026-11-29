import React from 'react';
import { Check, Globe, Sparkles } from 'lucide-react';
import { SupportedLanguage } from '../types/aura';
import { SUPPORTED_LANGUAGES } from '../services/languageService';

interface LanguageSelectorProps {
  selectedLanguage: SupportedLanguage;
  onSelectLanguage: (lang: SupportedLanguage) => void;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  selectedLanguage,
  onSelectLanguage,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <label className="text-sm font-semibold text-slate-200 block">
            Conversation & Voice Language
          </label>
          <p className="text-xs text-slate-400">
            Hindi is default for new sessions. AURA can also switch languages by voice or text command.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
        {SUPPORTED_LANGUAGES.map((lang) => {
          const isSelected = selectedLanguage === lang.id;
          return (
            <button
              key={lang.id}
              type="button"
              onClick={() => onSelectLanguage(lang.id)}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start justify-between gap-2 ${
                isSelected
                  ? 'border-cyan-400 bg-cyan-500/12 shadow-[0_0_16px_rgba(34,211,238,0.16)]'
                  : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-slate-100">{lang.name}</span>
                  {lang.id === 'hi-IN' && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 font-medium">
                      Default
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5 truncate">{lang.nativeName}</div>
              </div>
              {isSelected ? (
                <Check className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              ) : (
                <Globe className="w-3.5 h-3.5 text-slate-600 shrink-0 mt-0.5" />
              )}
            </button>
          );
        })}
      </div>

      <div className="p-3 bg-cyan-950/25 border border-cyan-500/25 rounded-xl text-xs text-cyan-200 flex items-start gap-2">
        <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
        <div>
          Voice or text commands supported anytime: <span className="font-medium">"अब मुझसे हिंदी में बात करो"</span>,{' '}
          <span className="font-medium">"Switch to English"</span>,{' '}
          <span className="font-medium">"आता माझ्याशी मराठीत बोल"</span>, or{' '}
          <span className="font-medium">"Talk to me in Hinglish"</span>.
        </div>
      </div>
    </div>
  );
};
