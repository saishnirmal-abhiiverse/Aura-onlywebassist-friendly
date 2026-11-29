import React from 'react';
import { MessageSquare, Trash2 } from 'lucide-react';
import { ConversationSession } from '../types/aura';
import { conversationHistoryService } from '../services/conversationHistoryService';
import { languageService } from '../services/languageService';

interface ConversationHistoryItemProps {
  session: ConversationSession;
  isActive: boolean;
  onSelect: (session: ConversationSession) => void;
  onDelete: (id: string) => void;
}

export const ConversationHistoryItem: React.FC<ConversationHistoryItemProps> = ({
  session,
  isActive,
  onSelect,
  onDelete,
}) => {
  const lastMsg = session.messages[session.messages.length - 1];
  const snippet = lastMsg?.content
    ? lastMsg.content.length > 72
      ? `${lastMsg.content.slice(0, 72)}...`
      : lastMsg.content
    : 'Empty conversation';

  const langOpt = languageService.getLanguageOption(session.language);

  return (
    <div
      onClick={() => onSelect(session)}
      className={`group p-3 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-2 ${
        isActive
          ? 'border-cyan-400/60 bg-cyan-500/10 shadow-[0_0_16px_rgba(34,211,238,0.15)]'
          : 'border-slate-800/80 bg-slate-900/60 hover:border-blue-500/40 hover:bg-slate-900'
      }`}
    >
      <div className="flex items-start gap-2.5 min-w-0 flex-1">
        <div
          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
            isActive ? 'bg-cyan-500/20 text-cyan-300' : 'bg-blue-500/15 text-blue-300'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-semibold text-slate-100 truncate">{session.title}</h4>
          </div>
          <p className="text-[11px] text-slate-400 truncate mt-0.5">{snippet}</p>
          <div className="flex items-center gap-2 mt-1.5 text-[10px] text-slate-500 font-mono">
            <span>{conversationHistoryService.formatTimestamp(session.updatedAt)}</span>
            <span>·</span>
            <span>{session.messages.length} msgs</span>
            <span>·</span>
            <span className="text-blue-400/80">{langOpt.shortCode}</span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onDelete(session.id);
        }}
        aria-label={`Delete conversation ${session.title}`}
        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 opacity-70 group-hover:opacity-100 transition-all shrink-0 cursor-pointer"
        title="Delete conversation"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
