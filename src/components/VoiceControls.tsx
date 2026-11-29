import React, { useState } from 'react';
import { AuraState } from '../types/aura';
import { Mic, MicOff, Square, Send, Keyboard, X } from 'lucide-react';

interface VoiceControlsProps {
  auraState: AuraState;
  isListening: boolean;
  isSpeaking: boolean;
  onToggleMic: () => void;
  onStopSpeaking: () => void;
  onSubmitText: (text: string) => void;
  disabled?: boolean;
}

export const VoiceControls: React.FC<VoiceControlsProps> = ({
  auraState,
  isListening,
  isSpeaking,
  onToggleMic,
  onStopSpeaking,
  onSubmitText,
  disabled,
}) => {
  const [showTextInput, setShowTextInput] = useState(false);
  const [inputText, setInputText] = useState('');

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSubmitText(inputText.trim());
    setInputText('');
  };

  return (
    <div className="w-full max-w-xl mx-auto px-4 pb-6 pt-2 flex flex-col items-center gap-3 z-20">
      {/* Optional text input drawer */}
      {showTextInput ? (
        <form
          onSubmit={handleTextSubmit}
          className="w-full flex items-center gap-2 p-1.5 bg-slate-900/90 border border-slate-700/80 rounded-2xl shadow-2xl backdrop-blur-xl animate-in slide-in-from-bottom-2 duration-200"
        >
          <input
            type="text"
            autoFocus
            placeholder="Type a voice command or question for AURA..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 px-4 py-2 bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || disabled}
            className="p-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setShowTextInput(false)}
            className="p-2.5 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </form>
      ) : null}

      {/* Main Microphone Interaction Strip */}
      <div className="flex items-center justify-center gap-5">
        {/* Toggle Text Input Button */}
        <button
          onClick={() => setShowTextInput(!showTextInput)}
          className={`p-3 rounded-2xl border transition-all cursor-pointer ${
            showTextInput
              ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300'
              : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/80'
          }`}
          title="Type command instead"
        >
          <Keyboard className="w-5 h-5" />
        </button>

        {/* Central Glowing Mic Button */}
        <div className="relative flex items-center justify-center">
          {/* Pulsing ring when active */}
          {isListening && (
            <div className="absolute inset-0 -m-3 rounded-full bg-emerald-500/20 animate-ping pointer-events-none" />
          )}

          <button
            onClick={onToggleMic}
            disabled={disabled}
            aria-label={isListening ? 'Stop listening' : 'Start listening to voice'}
            className={`relative w-18 h-18 sm:w-20 sm:h-20 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 cursor-pointer active:scale-95 ${
              isListening
                ? 'bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 ring-4 ring-emerald-500/30 shadow-emerald-500/40'
                : 'bg-gradient-to-tr from-cyan-600 via-sky-600 to-purple-600 text-white hover:shadow-cyan-500/30 hover:scale-105 ring-2 ring-white/10'
            }`}
          >
            {isListening ? (
              <Mic className="w-8 h-8 animate-pulse stroke-[2.2]" />
            ) : (
              <Mic className="w-8 h-8 stroke-[2.2]" />
            )}
          </button>
        </div>

        {/* Stop Speaking / Mute Button */}
        {isSpeaking ? (
          <button
            onClick={onStopSpeaking}
            className="p-3 rounded-2xl bg-red-950/40 border border-red-500/30 text-red-400 hover:bg-red-900/40 hover:text-red-300 transition-all cursor-pointer animate-in fade-in"
            title="Stop speaking"
          >
            <Square className="w-5 h-5 fill-current" />
          </button>
        ) : (
          <div className="w-11 h-11" /> // spacer to balance layout
        )}
      </div>

      <div className="text-[11px] text-slate-500 font-medium">
        {isListening
          ? 'Listening to you... Speak naturally'
          : isSpeaking
          ? 'AURA is speaking... Click square to interrupt'
          : 'Tap microphone to speak with AURA'}
      </div>
    </div>
  );
};
