import React from 'react';
import { AuraAction } from '../types/aura';
import { ExternalLink, Play, Music, MessageSquare, Globe, Clock, Bookmark, CheckCircle2 } from 'lucide-react';
import { auraService } from '../services/auraService';

interface ActionCardProps {
  action: AuraAction;
  onConfirmWhatsApp?: (action: AuraAction) => void;
  onEditWhatsApp?: (action: AuraAction) => void;
  onCancelWhatsApp?: (action: AuraAction) => void;
}

export const ActionCard: React.FC<ActionCardProps> = ({
  action,
  onConfirmWhatsApp,
  onEditWhatsApp,
  onCancelWhatsApp,
}) => {
  const handleLaunch = () => {
    auraService.executeSafeAction(action);
  };

  switch (action.type) {
    case 'play_youtube':
      return (
        <div className="mt-3 p-3.5 bg-red-950/30 border border-red-500/20 rounded-xl flex items-center justify-between gap-3 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-red-600/20 text-red-400 flex items-center justify-center shrink-0">
              <Play className="w-5 h-5 fill-current" />
            </div>
            <div>
              <div className="text-xs font-medium text-red-400 uppercase tracking-wider">YouTube Search</div>
              <div className="text-sm font-semibold text-slate-100 truncate max-w-xs">{action.payload.query}</div>
            </div>
          </div>
          <button
            onClick={handleLaunch}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-red-600 hover:bg-red-500 text-white rounded-lg transition-colors shrink-0 shadow-lg shadow-red-600/20"
          >
            <span>Watch</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      );

    case 'play_spotify':
      return (
        <div className="mt-3 p-3.5 bg-emerald-950/30 border border-emerald-500/20 rounded-xl flex items-center justify-between gap-3 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <Music className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-medium text-emerald-400 uppercase tracking-wider">Spotify Music</div>
              <div className="text-sm font-semibold text-slate-100 truncate max-w-xs">{action.payload.query}</div>
            </div>
          </div>
          <button
            onClick={handleLaunch}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors shrink-0 shadow-lg shadow-emerald-600/20"
          >
            <span>Play</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      );

    case 'send_whatsapp':
      return (
        <div className="mt-3 p-4 bg-emerald-950/20 border border-emerald-500/30 rounded-xl backdrop-blur-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase tracking-wider">
              <MessageSquare className="w-4 h-4" />
              <span>WhatsApp Message Draft</span>
            </div>
            {action.status === 'executed' ? (
              <span className="flex items-center gap-1 text-xs text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" /> Sent
              </span>
            ) : (
              <span className="text-xs text-amber-400 font-medium">Confirmation Needed</span>
            )}
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-3 my-2">
            <div className="text-xs text-slate-400 mb-1">
              To: <span className="font-semibold text-slate-200">{action.payload.recipient}</span>
              {action.payload.phone && <span className="text-slate-400 ml-1">({action.payload.phone})</span>}
            </div>
            <div className="text-sm text-slate-200 italic font-mono bg-black/40 p-2 rounded border border-white/5">
              "{action.payload.message}"
            </div>
          </div>

          {action.status === 'pending' && (
            <div className="flex items-center justify-end gap-2 mt-3 pt-2 border-t border-emerald-500/10">
              {onCancelWhatsApp && (
                <button
                  onClick={() => onCancelWhatsApp(action)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
              )}
              {onEditWhatsApp && (
                <button
                  onClick={() => onEditWhatsApp(action)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors"
                >
                  Edit
                </button>
              )}
              <button
                onClick={() => onConfirmWhatsApp ? onConfirmWhatsApp(action) : handleLaunch()}
                className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors shadow-lg shadow-emerald-600/20"
              >
                <span>Send WhatsApp</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      );

    case 'open_website':
      return (
        <div className="mt-3 p-3.5 bg-sky-950/30 border border-sky-500/20 rounded-xl flex items-center justify-between gap-3 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-medium text-sky-400 uppercase tracking-wider">Website Navigation</div>
              <div className="text-sm font-semibold text-slate-100">{action.payload.targetName}</div>
              <div className="text-xs text-slate-400 truncate max-w-xs">{action.payload.url}</div>
            </div>
          </div>
          <button
            onClick={handleLaunch}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-sky-600 hover:bg-sky-500 text-white rounded-lg transition-colors shrink-0 shadow-lg shadow-sky-600/20"
          >
            <span>Open</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      );

    case 'web_search':
      return (
        <div className="mt-3 p-3.5 bg-indigo-950/30 border border-indigo-500/20 rounded-xl flex items-center justify-between gap-3 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-medium text-indigo-400 uppercase tracking-wider">Live Web Search</div>
              <div className="text-sm font-semibold text-slate-100 truncate max-w-xs">{action.payload.query}</div>
            </div>
          </div>
          <button
            onClick={handleLaunch}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors shrink-0"
          >
            <span>Results</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      );

    case 'create_reminder':
      return (
        <div className="mt-3 p-3 bg-purple-950/30 border border-purple-500/20 rounded-xl flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-medium text-purple-400">Reminder Scheduled</div>
            <div className="text-sm font-semibold text-slate-200">{action.payload.title}</div>
            <div className="text-xs text-slate-400">{action.payload.reminderTime}</div>
          </div>
        </div>
      );

    case 'remember_preference':
      return (
        <div className="mt-3 p-3 bg-cyan-950/30 border border-cyan-500/20 rounded-xl flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0">
            <Bookmark className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-medium text-cyan-400">Remembered to Memory</div>
            <div className="text-sm text-slate-200">
              <span className="font-semibold">{action.payload.preferenceKey}:</span> {action.payload.preferenceValue}
            </div>
          </div>
        </div>
      );

    default:
      return null;
  }
};
