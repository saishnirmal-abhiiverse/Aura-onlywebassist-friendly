import React, { useState } from 'react';
import { Check, Play, Square, User } from 'lucide-react';
import { AuraSettings, VoiceProfile, VoiceProfileId } from '../types/aura';
import { VOICE_PROFILES } from '../services/voiceProfileService';
import { speechSynthesisService } from '../services/speechSynthesisService';

interface VoiceProfileSelectorProps {
  settings: AuraSettings;
  onSelectProfile: (profile: VoiceProfile) => void;
}

export const VoiceProfileSelector: React.FC<VoiceProfileSelectorProps> = ({
  settings,
  onSelectProfile,
}) => {
  const [previewingId, setPreviewingId] = useState<VoiceProfileId | null>(null);

  const handlePreview = async (e: React.MouseEvent, profile: VoiceProfile) => {
    e.stopPropagation();

    if (previewingId === profile.id) {
      speechSynthesisService.stop();
      setPreviewingId(null);
      return;
    }

    setPreviewingId(profile.id);
    await speechSynthesisService.previewProfile(profile, settings, {
      onEnd: () => {
        setPreviewingId((curr) => (curr === profile.id ? null : curr));
      },
      onError: () => {
        setPreviewingId((curr) => (curr === profile.id ? null : curr));
      },
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-200">Custom Voice Profiles</h3>
          <p className="text-xs text-slate-400">
            Listen to a preview before selecting. Applied to all spoken responses.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {VOICE_PROFILES.map((profile) => {
          const isSelected = settings.voiceProfileId === profile.id;
          const isPreviewing = previewingId === profile.id;

          return (
            <div
              key={profile.id}
              onClick={() => onSelectProfile(profile)}
              className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2.5 ${
                isSelected
                  ? 'border-cyan-400 bg-cyan-500/12 shadow-[0_0_20px_rgba(34,211,238,0.18)]'
                  : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    profile.gender === 'male'
                      ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                      : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                  }`}
                >
                  <User className="w-4 h-4" />
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-slate-100 truncate">
                      {profile.name}
                    </span>
                    <span
                      className={`text-[9px] uppercase px-1.5 py-0.5 rounded font-medium ${
                        profile.gender === 'male'
                          ? 'bg-blue-500/20 text-blue-300'
                          : 'bg-purple-500/20 text-purple-300'
                      }`}
                    >
                      {profile.gender}
                    </span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">{profile.subtitle}</div>
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => handlePreview(e, profile)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium flex items-center gap-1 transition-all shrink-0 cursor-pointer ${
                  isPreviewing
                    ? 'bg-cyan-500 text-slate-950 shadow-[0_0_12px_rgba(34,211,238,0.5)]'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                }`}
                title={`Preview ${profile.name}`}
              >
                {isPreviewing ? (
                  <>
                    <Square className="w-3 h-3 fill-current" />
                    <span>Stop</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3 fill-current" />
                    <span>Preview</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
