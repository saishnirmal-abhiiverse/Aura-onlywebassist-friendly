import React, { useEffect, useState } from 'react';
import {
  X,
  Sparkles,
  Clock,
  MessageSquare,
  Volume2,
  Check,
  RotateCcw,
} from 'lucide-react';
import { StartupGreetingConfig, SupportedLanguage } from '../types/aura';
import { greetingService, GREETING_PRESETS } from '../services/greetingService';

interface GreetingSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: StartupGreetingConfig;
  language?: SupportedLanguage;
  onSaveConfig: (newConfig: StartupGreetingConfig) => void;
  onPreviewSpeech?: (text: string) => void;
}

export const GreetingSettingsModal: React.FC<GreetingSettingsModalProps> = ({
  isOpen,
  onClose,
  config,
  language = 'hi-IN',
  onSaveConfig,
  onPreviewSpeech,
}) => {
  const [current, setCurrent] = useState<StartupGreetingConfig>({ ...config });
  const [previewSample, setPreviewSample] = useState<string>(() =>
    greetingService.generateGreeting(config, language)
  );

  useEffect(() => {
    setCurrent({ ...config });
    setPreviewSample(greetingService.generateGreeting(config, language));
  }, [config, language, isOpen]);

  if (!isOpen) return null;

  const handleUpdate = <K extends keyof StartupGreetingConfig>(
    key: K,
    val: StartupGreetingConfig[K]
  ) => {
    const updated = { ...current, [key]: val };
    setCurrent(updated);
    setPreviewSample(greetingService.generateGreeting(updated, language));
  };

  const handleSave = () => {
    onSaveConfig(current);
    onClose();
  };

  const handleRefreshPreview = () => {
    setPreviewSample(greetingService.generateGreeting(current, language));
  };

  const handleTestPreviewAudio = () => {
    if (onPreviewSpeech && previewSample) {
      onPreviewSpeech(previewSample);
    }
  };

  const timePeriodLabel = greetingService.getTimePeriodLabel();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200 select-none">
      <div className="w-full max-w-lg bg-[#040817] border border-blue-500/30 rounded-2xl shadow-[0_0_50px_rgba(37,99,235,0.25)] flex flex-col max-h-[90vh] overflow-hidden text-slate-100 font-['Plus_Jakarta_Sans',sans-serif]">
        {/* Header */}
        <div className="p-5 border-b border-blue-900/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-500/20 border border-blue-400/40 text-blue-300 flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.3)]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-100 text-base font-['Outfit']">Startup Voice Greeting</h2>
              <p className="text-xs text-slate-400">Configure what AURA speaks when your voice session begins</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Main Toggle */}
          <div className="p-4 rounded-xl bg-slate-900/60 border border-blue-500/20 flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-slate-200">Enable Voice Startup Greeting</div>
              <div className="text-xs text-slate-400 mt-0.5">
                AURA will speak aloud immediately upon session start
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={current.enabled}
                onChange={(e) => handleUpdate('enabled', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 shadow-[0_0_10px_rgba(59,130,246,0.3)]"></div>
            </label>
          </div>

          {current.enabled && (
            <>
              {/* Greeting Mode Selection */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-2.5">
                  Greeting Style & Mode
                </label>
                <div className="grid grid-cols-1 gap-2.5">
                  {/* Option 1: Time-Aware */}
                  <div
                    onClick={() => handleUpdate('mode', 'time_aware')}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      current.mode === 'time_aware'
                        ? 'border-blue-400 bg-blue-950/40 shadow-[0_0_20px_rgba(59,130,246,0.25)]'
                        : 'border-slate-800/80 bg-slate-900/40 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-blue-500/20 text-blue-300 flex items-center justify-center">
                          <Clock className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-medium text-slate-100">
                          Time-Aware Greeting (Good morning / afternoon / evening)
                        </span>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30">
                        {timePeriodLabel}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-2 ml-9">
                      Dynamically chooses a random, sassy time-specific greeting based on your current hour.
                    </p>
                  </div>

                  {/* Option 2: Sassy Random */}
                  <div
                    onClick={() => handleUpdate('mode', 'sassy_random')}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      current.mode === 'sassy_random'
                        ? 'border-blue-400 bg-blue-950/40 shadow-[0_0_20px_rgba(59,130,246,0.25)]'
                        : 'border-slate-800/80 bg-slate-900/40 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-purple-500/20 text-purple-300 flex items-center justify-center">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <span className="text-sm font-medium text-slate-100">
                        Sassy & Flirty Surprise
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-2 ml-9">
                      Random bold, playful one-liners every time AURA joins the conversation.
                    </p>
                  </div>

                  {/* Option 3: Custom Message */}
                  <div
                    onClick={() => handleUpdate('mode', 'custom')}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      current.mode === 'custom'
                        ? 'border-blue-400 bg-blue-950/40 shadow-[0_0_20px_rgba(59,130,246,0.25)]'
                        : 'border-slate-800/80 bg-slate-900/40 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center">
                        <MessageSquare className="w-4 h-4" />
                      </div>
                      <span className="text-sm font-medium text-slate-100">
                        Custom Welcome Message
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-2 ml-9">
                      Type your own personal greeting for AURA to speak in her voice on startup.
                    </p>
                  </div>
                </div>
              </div>

              {/* Custom Input Field (if Custom mode selected) */}
              {current.mode === 'custom' && (
                <div className="space-y-2.5 animate-in fade-in duration-200">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
                    Custom Welcome Text
                  </label>
                  <textarea
                    rows={3}
                    value={current.customMessage}
                    onChange={(e) => handleUpdate('customMessage', e.target.value)}
                    placeholder="Enter what AURA should say when starting up..."
                    className="w-full p-3 bg-slate-950 border border-blue-500/30 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
                  />
                  {/* Preset Pills */}
                  <div>
                    <span className="text-[11px] text-slate-400 block mb-1.5">Quick Presets:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {GREETING_PRESETS.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleUpdate('customMessage', preset)}
                          className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700/80 hover:border-blue-400/50 text-[11px] text-slate-300 hover:text-white transition-all cursor-pointer truncate max-w-xs text-left"
                        >
                          "{preset}"
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Live Preview Box */}
              <div className="p-3.5 rounded-xl bg-blue-950/20 border border-blue-500/20">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold text-blue-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Sample Startup Greeting Preview:
                  </span>
                  <button
                    type="button"
                    onClick={handleRefreshPreview}
                    className="p-1 rounded-md text-slate-400 hover:text-blue-300 hover:bg-white/5 transition-colors cursor-pointer flex items-center gap-1 text-[11px]"
                    title="Generate another sample"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Shuffle</span>
                  </button>
                </div>
                <div className="text-xs sm:text-sm text-slate-200 italic font-mono bg-black/40 p-3 rounded-lg border border-blue-500/10">
                  "{previewSample}"
                </div>

                {onPreviewSpeech && (
                  <div className="mt-2.5 flex justify-end">
                    <button
                      type="button"
                      onClick={handleTestPreviewAudio}
                      className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-600/30 hover:bg-blue-600/50 border border-blue-400/40 text-blue-200 text-xs font-medium transition-all cursor-pointer shadow-[0_0_10px_rgba(59,130,246,0.2)]"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Hear In Voice</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-blue-900/40 flex items-center justify-end gap-3 bg-[#030612]">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-slate-100 rounded-xl hover:bg-white/5 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-5 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition-all shadow-[0_0_20px_rgba(59,130,246,0.4)] cursor-pointer active:scale-95"
          >
            <Check className="w-4 h-4" />
            <span>Save Greeting</span>
          </button>
        </div>
      </div>
    </div>
  );
};
