import React, { useEffect, useState } from 'react';
import { AuraSettings, UserPreference, VoiceProfile } from '../types/aura';
import {
  X,
  Volume2,
  Globe,
  Sliders,
  Database,
  Trash2,
  Plus,
  ShieldCheck,
  Layers,
  Sparkles,
} from 'lucide-react';
import { VoiceProfileSelector } from './VoiceProfileSelector';
import { LanguageSelector } from './LanguageSelector';

export type SettingsTab = 'voice' | 'language' | 'assistant' | 'memory' | 'integrations';

interface SettingsModalProps {
  isOpen: boolean;
  initialTab?: SettingsTab;
  onClose: () => void;
  settings: AuraSettings;
  onSaveSettings: (newSettings: AuraSettings) => void;
  memory: UserPreference[];
  onAddMemory: (key: string, value: string) => void;
  onRemoveMemory: (key: string) => void;
  onClearHistory: () => void;
  onOpenGreetingSettings?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  initialTab = 'voice',
  onClose,
  settings,
  onSaveSettings,
  memory,
  onAddMemory,
  onRemoveMemory,
  onClearHistory,
  onOpenGreetingSettings,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>(initialTab);
  const [current, setCurrent] = useState<AuraSettings>({ ...settings });
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');

  useEffect(() => {
    setCurrent({ ...settings });
  }, [settings, isOpen]);

  useEffect(() => {
    if (isOpen && initialTab) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const handleUpdate = <K extends keyof AuraSettings>(key: K, val: AuraSettings[K]) => {
    const updated = { ...current, [key]: val };
    setCurrent(updated);
    onSaveSettings(updated);
  };

  const handleSelectProfile = (profile: VoiceProfile) => {
    const updated: AuraSettings = {
      ...current,
      voiceProfileId: profile.id,
      preferredGender: profile.gender,
      geminiVoice: profile.geminiVoice,
      lastMaleProfileId: profile.gender === 'male' ? profile.id : current.lastMaleProfileId,
      lastFemaleProfileId: profile.gender === 'female' ? profile.id : current.lastFemaleProfileId,
    };
    setCurrent(updated);
    onSaveSettings(updated);
  };

  const handleAddPreference = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKey.trim() || !newValue.trim()) return;
    onAddMemory(newKey.trim(), newValue.trim());
    setNewKey('');
    setNewValue('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-[#040817] border border-blue-500/30 rounded-2xl shadow-[0_0_50px_rgba(37,99,235,0.2)] flex flex-col max-h-[90vh] overflow-hidden text-slate-100">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-100 text-base font-['Outfit']">
                AURA Settings
              </h2>
              <p className="text-xs text-slate-400">
                Customize voice profiles, language, speech controls, and memory
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-900 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 bg-slate-900/50 px-3 overflow-x-auto no-scrollbar">
          {[
            { id: 'voice', label: 'Voice & Audio', icon: Volume2 },
            { id: 'language', label: 'Language', icon: Globe },
            { id: 'assistant', label: 'Assistant', icon: Sliders },
            { id: 'memory', label: 'Memory', icon: Database },
            { id: 'integrations', label: 'Integrations', icon: Layers },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as SettingsTab)}
                className={`flex items-center gap-2 px-4 py-3 text-xs font-medium border-b-2 transition-all whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border-cyan-400 text-cyan-300 bg-cyan-500/5'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* 1. VOICE TAB */}
          {activeTab === 'voice' && (
            <div className="space-y-6">
              {/* 6 Custom Voice Profiles with Preview */}
              <VoiceProfileSelector settings={current} onSelectProfile={handleSelectProfile} />

              {/* Voice Engine */}
              <div className="pt-2 border-t border-slate-800/80">
                <label className="text-sm font-semibold text-slate-200 block mb-2">
                  Speech Output Engine
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div
                    onClick={() => handleUpdate('voiceEngine', 'browser')}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      current.voiceEngine === 'browser'
                        ? 'border-cyan-500 bg-cyan-500/10'
                        : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-sm text-slate-200">Browser Speech API</span>
                      <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300">
                        Instant
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Zero-latency native device speech synthesis with multilingual voice matching.
                    </p>
                  </div>

                  <div
                    onClick={() => handleUpdate('voiceEngine', 'gemini_tts')}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      current.voiceEngine === 'gemini_tts'
                        ? 'border-cyan-500 bg-cyan-500/10'
                        : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-sm text-slate-200">Gemini AI Voice</span>
                      <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300">
                        Ultra-Natural
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Natural studio speech synthesis with automatic browser fallback.
                    </p>
                  </div>
                </div>
              </div>

              {/* Speed, Pitch & Volume Sliders */}
              <div className="space-y-4 pt-2 border-t border-slate-800/80">
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-300 mb-1.5">
                    <span>Speaking Speed</span>
                    <span className="font-mono text-cyan-400">{current.speechRate.toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.75"
                    max="1.5"
                    step="0.05"
                    value={current.speechRate}
                    onChange={(e) => handleUpdate('speechRate', parseFloat(e.target.value))}
                    className="w-full accent-cyan-400 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-300 mb-1.5">
                    <span>Voice Volume</span>
                    <span className="font-mono text-cyan-400">
                      {Math.round((current.speechVolume ?? 1) * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={current.speechVolume ?? 1}
                    onChange={(e) => handleUpdate('speechVolume', parseFloat(e.target.value))}
                    className="w-full accent-cyan-400 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-300 mb-1.5">
                    <span>Tone Pitch Fine-Tune</span>
                    <span className="font-mono text-cyan-400">{current.speechPitch.toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.8"
                    max="1.2"
                    step="0.05"
                    value={current.speechPitch}
                    onChange={(e) => handleUpdate('speechPitch', parseFloat(e.target.value))}
                    className="w-full accent-cyan-400 cursor-pointer"
                  />
                </div>
              </div>

              {/* Auto-Speak & Startup Greeting */}
              <div className="pt-3 border-t border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-slate-200">
                      Auto-Speak All Responses
                    </div>
                    <div className="text-xs text-slate-400">
                      Speak typed and voice command answers aloud automatically
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={current.autoSpeak}
                    onChange={(e) => handleUpdate('autoSpeak', e.target.checked)}
                    className="w-4 h-4 accent-cyan-400 rounded cursor-pointer"
                  />
                </div>

                {onOpenGreetingSettings && (
                  <div className="flex items-center justify-between pt-2">
                    <div>
                      <div className="text-sm font-medium text-slate-200">Startup Voice Greeting</div>
                      <div className="text-xs text-slate-400">
                        Configure AURA's opening greeting when a voice session begins
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenGreetingSettings();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-blue-600/25 hover:bg-blue-600/40 border border-blue-400/35 text-xs text-blue-200 font-medium flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Configure</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. LANGUAGE TAB */}
          {activeTab === 'language' && (
            <LanguageSelector
              selectedLanguage={current.language}
              onSelectLanguage={(lang) => handleUpdate('language', lang)}
            />
          )}

          {/* 3. ASSISTANT TAB */}
          {activeTab === 'assistant' && (
            <div className="space-y-5">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Assistant Name
                </label>
                <input
                  type="text"
                  value={current.assistantName}
                  onChange={(e) => handleUpdate('assistantName', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-2">
                  Response Style
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'concise', label: 'Concise (1-3 sentences)' },
                    { id: 'balanced', label: 'Balanced' },
                    { id: 'detailed', label: 'Detailed Explanation' },
                  ].map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => handleUpdate('responseStyle', st.id as any)}
                      className={`p-2 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                        current.responseStyle === st.id
                          ? 'border-cyan-500 bg-cyan-500/20 text-cyan-200'
                          : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-slate-200">
                      Continuous Listening Mode
                    </div>
                    <div className="text-xs text-slate-400">
                      Keep listening automatically after speaking
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={current.continuousListening}
                    onChange={(e) => handleUpdate('continuousListening', e.target.checked)}
                    className="w-4 h-4 accent-cyan-400 rounded cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 text-sm font-medium text-slate-200">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span>Trusted Actions (Auto-Execute)</span>
                    </div>
                    <div className="text-xs text-slate-400">
                      Skip confirmation prompt and immediately open WhatsApp drafts
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={current.trustedActions}
                    onChange={(e) => handleUpdate('trustedActions', e.target.checked)}
                    className="w-4 h-4 accent-emerald-400 rounded cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 4. MEMORY TAB */}
          {activeTab === 'memory' && (
            <div className="space-y-5">
              <div>
                <h3 className="text-sm font-semibold text-slate-200">AURA Long-Term Memory</h3>
                <p className="text-xs text-slate-400">
                  Facts and preferences AURA remembers about you across sessions.
                </p>
              </div>

              <form onSubmit={handleAddPreference} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Key (e.g. Favorite Band)"
                  value={newKey}
                  onChange={(e) => setNewKey(e.target.value)}
                  className="flex-1 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
                <input
                  type="text"
                  placeholder="Value (e.g. Arijit Singh)"
                  value={newValue}
                  onChange={(e) => setNewValue(e.target.value)}
                  className="flex-1 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </form>

              <div className="space-y-2 max-h-60 overflow-y-auto">
                {memory.length === 0 ? (
                  <div className="text-center py-6 text-xs text-slate-500">
                    No preferences stored in memory yet.
                  </div>
                ) : (
                  memory.map((item) => (
                    <div
                      key={item.key}
                      className="p-3 bg-slate-900/70 border border-slate-800 rounded-xl flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-cyan-400">{item.key}:</span>{' '}
                        <span className="text-slate-200">{item.value}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveMemory(item.key)}
                        className="p-1 text-slate-500 hover:text-red-400 transition-colors cursor-pointer"
                        title="Forget preference"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end">
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="px-3 py-1.5 text-xs text-red-400 hover:text-red-300 hover:bg-red-950/30 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear 48-Hour Chat History</span>
                </button>
              </div>
            </div>
          )}

          {/* 5. INTEGRATIONS TAB */}
          {activeTab === 'integrations' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-200">Active Integrations</h3>
                <p className="text-xs text-slate-400">
                  Both voice and typed commands use the same unified action router.
                </p>
              </div>

              <div className="space-y-2.5">
                {[
                  {
                    name: 'Google Web Search',
                    status: 'Active (Live Grounding)',
                    desc: 'Real-time search, news, weather, and source links',
                  },
                  {
                    name: 'YouTube Audio & Video',
                    status: 'Connected',
                    desc: 'Direct query resolution and YouTube playback launch',
                  },
                  {
                    name: 'Spotify Music Engine',
                    status: 'Connected',
                    desc: 'Song, playlist, and artist discovery links',
                  },
                  {
                    name: 'WhatsApp Web Messaging',
                    status: 'Secure Web Intent',
                    desc: 'Pre-filled dispatch via WhatsApp Web or desktop',
                  },
                  {
                    name: 'Browser Navigation Hub',
                    status: 'Verified Protocol',
                    desc: 'Safe HTTPS website launcher with domain resolution',
                  },
                ].map((integ, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-200">{integ.name}</div>
                      <div className="text-[11px] text-slate-400">{integ.desc}</div>
                    </div>
                    <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
                      {integ.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 flex items-center justify-end bg-slate-900/40">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl transition-colors shadow-lg shadow-cyan-600/20 cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
