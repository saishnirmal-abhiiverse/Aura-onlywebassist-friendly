import React, { useRef, useState } from 'react';
import { Mic, MicOff, RotateCcw, Send, Sparkles, Square, Volume2, VolumeX, X } from 'lucide-react';
import { LiveSessionStatus } from '../hooks/useLiveSession';
import { textInputService } from '../services/textInputService';

interface TextCommandInputProps {
  onSendText: (text: string) => void;
  isProcessingText: boolean;
  liveStatus: LiveSessionStatus;
  onToggleVoice: () => void;
  isVoiceSpeaking: boolean;
  onStopSpeaking: () => void;
  canRepeat: boolean;
  onRepeatLast: () => void;
  isVoiceOutputEnabled: boolean;
  onToggleVoiceOutput: () => void;
  placeholder?: string;
}

export const TextCommandInput: React.FC<TextCommandInputProps> = ({
  onSendText,
  isProcessingText,
  liveStatus,
  onToggleVoice,
  isVoiceSpeaking,
  onStopSpeaking,
  canRepeat,
  onRepeatLast,
  isVoiceOutputEnabled,
  onToggleVoiceOutput,
  placeholder = 'Message AURA or type a command...',
}) => {
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const isLive =
    liveStatus === 'listening' || liveStatus === 'speaking' || liveStatus === 'connecting';

  const adjustHeight = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 110)}px`;
  };

  const handleSubmit = () => {
    const { isValid, cleaned } = textInputService.validate(value);
    if (!isValid || isProcessingText) return;
    onSendText(cleaned);
    setValue('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (textInputService.shouldSubmitOnKeyDown(e)) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleClear = () => {
    setValue('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.focus();
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-4 pb-5 pt-2 z-20 select-none">
      {/* Compact Voice Playback & Output Controls */}
      <div className="flex items-center justify-center gap-2 mb-2.5 flex-wrap">
        {isVoiceSpeaking && (
          <button
            type="button"
            onClick={onStopSpeaking}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 text-rose-200 text-[11px] font-medium transition-all cursor-pointer animate-in fade-in"
          >
            <Square className="w-3 h-3 fill-current" />
            <span>Stop Speaking</span>
          </button>
        )}

        {canRepeat && !isVoiceSpeaking && (
          <button
            type="button"
            onClick={onRepeatLast}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300 hover:text-white text-[11px] font-medium transition-all cursor-pointer"
            title="Repeat AURA's last response"
          >
            <RotateCcw className="w-3 h-3 text-cyan-300" />
            <span>Repeat</span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleVoiceOutput}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-medium transition-all cursor-pointer ${
            isVoiceOutputEnabled
              ? 'bg-blue-500/15 border-blue-400/35 text-blue-200 hover:bg-blue-500/25'
              : 'bg-slate-900/80 border-slate-700 text-slate-400 hover:text-slate-200'
          }`}
          title={isVoiceOutputEnabled ? 'Voice output enabled' : 'Voice output muted (text only)'}
        >
          {isVoiceOutputEnabled ? (
            <Volume2 className="w-3 h-3 text-cyan-300" />
          ) : (
            <VolumeX className="w-3 h-3 text-rose-400" />
          )}
          <span>{isVoiceOutputEnabled ? 'Voice On' : 'Text Only'}</span>
        </button>

        <span className="text-[10px] text-slate-500 hidden sm:inline">
          {liveStatus === 'speaking'
            ? 'AURA is speaking · Speak to interrupt'
            : liveStatus === 'listening'
            ? 'Live mic active'
            : 'Enter to send · Shift+Enter new line'}
        </span>
      </div>

      {/* Main Glassmorphic Input Pill */}
      <div className="relative flex items-end gap-2 p-2 pl-4 rounded-2xl border border-blue-400/35 bg-slate-950/85 backdrop-blur-xl shadow-[0_0_28px_rgba(37,99,235,0.25)] focus-within:border-cyan-400/70 focus-within:shadow-[0_0_32px_rgba(56,189,248,0.35)] transition-all">
        <Sparkles className="w-4 h-4 text-blue-300/80 mb-2.5 shrink-0" />

        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            adjustHeight();
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={isProcessingText}
          className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-400/80 resize-none focus:outline-none py-2 max-h-28 leading-relaxed select-text"
        />

        {/* Clear button */}
        {value.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear input"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-white/10 transition-colors mb-0.5 cursor-pointer"
            title="Clear input"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Microphone Toggle Button */}
        <button
          type="button"
          onClick={onToggleVoice}
          aria-label={isLive ? 'Stop voice conversation' : 'Start voice conversation'}
          className={`p-2.5 rounded-xl transition-all mb-0.5 cursor-pointer shrink-0 ${
            isLive
              ? 'bg-cyan-500 text-slate-950 shadow-[0_0_18px_rgba(34,211,238,0.65)] animate-pulse'
              : 'bg-white/5 hover:bg-white/15 text-blue-200 border border-blue-400/25'
          }`}
          title={isLive ? 'End Live Voice' : 'Speak with AURA'}
        >
          {isLive ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>

        {/* Send Button */}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!value.trim() || isProcessingText}
          aria-label="Send message"
          className={`p-2.5 rounded-xl transition-all mb-0.5 cursor-pointer shrink-0 ${
            value.trim() && !isProcessingText
              ? 'bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white shadow-[0_0_16px_rgba(59,130,246,0.5)] active:scale-95'
              : 'bg-slate-900 text-slate-600 cursor-not-allowed'
          }`}
          title="Send message"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
