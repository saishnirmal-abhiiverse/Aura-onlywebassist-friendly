import React from 'react';
import { ExecutedToolAction } from '../hooks/useLiveSession';
import { ExternalLink, CheckCircle2 } from 'lucide-react';

interface NeonActionToastProps {
  action: ExecutedToolAction | null;
  onDismiss: () => void;
}

export const NeonActionToast: React.FC<NeonActionToastProps> = ({ action, onDismiss }) => {
  if (!action) return null;

  return (
    <aside
      aria-label="Recent Action Notification"
      className="fixed bottom-24 right-6 sm:right-10 z-40 max-w-sm animate-in fade-in slide-in-from-bottom-3 duration-300"
    >
      <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-950/90 border border-blue-400/50 shadow-[0_0_25px_rgba(59,130,246,0.45)] backdrop-blur-xl text-slate-100">
        <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-300 flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-xs font-semibold text-blue-200 truncate">{action.name}</div>
          <div className="text-[11px] text-slate-400 truncate">{action.description}</div>
        </div>
        {action.url && (
          <a
            href={action.url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 rounded-lg bg-blue-600/30 hover:bg-blue-600/50 text-blue-200 transition-colors shrink-0"
            title="Open link"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    </aside>
  );
};
