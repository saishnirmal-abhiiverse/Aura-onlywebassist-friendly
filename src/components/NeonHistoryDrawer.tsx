import React from 'react';
import { X, Sparkles, ExternalLink, Activity, Radio, MessageSquare, Clock } from 'lucide-react';
import { ExecutedToolAction, LiveSessionStatus } from '../hooks/useLiveSession';
import { StartupGreetingConfig } from '../types/aura';

interface NeonHistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  actions: ExecutedToolAction[];
  status: LiveSessionStatus;
  greetingConfig?: StartupGreetingConfig;
  onOpenGreetingSettings?: () => void;
}

export const NeonHistoryDrawer: React.FC<NeonHistoryDrawerProps> = ({
  isOpen,
  onClose,
  actions,
  status,
  greetingConfig,
  onOpenGreetingSettings,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-sm h-full bg-[#030611] border-l border-blue-500/20 p-6 flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-blue-900/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-300">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-100 font-['Outfit']">AURA Live Dashboard</h2>
              <span className="text-[10px] text-blue-400 font-mono tracking-wider uppercase">
                Status: {status}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Persona Card */}
        <div className="my-3 p-3.5 rounded-xl bg-blue-950/20 border border-blue-500/20 text-xs leading-relaxed text-slate-300">
          <div className="flex items-center gap-1.5 text-blue-300 font-semibold mb-1">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            <span>Personality Profile</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Young, confident, witty, and sassy female companion. Playful, slightly teasing banter with real-time audio-to-audio streaming via Gemini Live.
          </p>
        </div>

        {/* Startup Greeting Status Card */}
        {greetingConfig && onOpenGreetingSettings && (
          <div className="mb-4 p-3.5 rounded-xl bg-slate-900/60 border border-blue-500/20 text-xs">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5 text-slate-200 font-semibold">
                <Clock className="w-3.5 h-3.5 text-blue-400" />
                <span>Voice Startup Greeting</span>
              </div>
              <span
                className={`text-[9px] px-2 py-0.5 rounded-full font-mono font-medium ${
                  greetingConfig.enabled
                    ? 'bg-blue-500/20 text-blue-300 border border-blue-400/30'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {greetingConfig.enabled ? 'ACTIVE' : 'MUTED'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mb-2">
              Mode: <span className="text-slate-200 capitalize">{greetingConfig.mode.replace('_', ' ')}</span>
              {greetingConfig.mode === 'time_aware' && ' (Good morning / afternoon / evening)'}
            </p>
            <button
              onClick={() => {
                onClose();
                onOpenGreetingSettings();
              }}
              className="w-full py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-[11px] text-blue-300 font-medium transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              <span>Customize Greeting</span>
            </button>
          </div>
        )}

        {/* Executed Actions List */}
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-blue-400" />
            <span>Executed Actions ({actions.length})</span>
          </div>

          {actions.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500">
              No actions executed yet. Talk to AURA to open Spotify, YouTube, search the web, or message on WhatsApp!
            </div>
          ) : (
            actions.map((act) => (
              <div
                key={act.id}
                className="p-3 rounded-xl bg-slate-900/60 border border-blue-500/20 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-xs font-medium text-blue-200 truncate">{act.name}</div>
                  <div className="text-[10px] text-slate-400 truncate">{act.description}</div>
                  <div className="text-[9px] text-slate-500 font-mono mt-0.5">
                    {new Date(act.timestamp).toLocaleTimeString()}
                  </div>
                </div>
                {act.url && (
                  <a
                    href={act.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg bg-blue-500/20 hover:bg-blue-500/40 text-blue-300 transition-colors shrink-0"
                    title="Visit link"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-blue-900/40 text-center">
          <span className="text-[10px] text-slate-500">
            Powered by Gemini Live API · Real-time PCM Audio
          </span>
        </div>
      </div>
    </div>
  );
};
