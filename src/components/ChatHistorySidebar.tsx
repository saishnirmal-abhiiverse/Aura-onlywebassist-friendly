import React, { useMemo, useState } from 'react';
import { Clock, History, Plus, Search, Trash2, X } from 'lucide-react';
import { ConversationSession } from '../types/aura';
import { conversationHistoryService } from '../services/conversationHistoryService';
import { ConversationHistoryItem } from './ConversationHistoryItem';

interface ChatHistorySidebarProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: ConversationSession[];
  activeSessionId: string;
  onSelectSession: (session: ConversationSession) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string) => void;
  onClearAll: () => void;
}

export const ChatHistorySidebar: React.FC<ChatHistorySidebarProps> = ({
  isOpen,
  onClose,
  sessions,
  activeSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  onClearAll,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const grouped = useMemo(() => {
    const filtered = conversationHistoryService.searchConversations(sessions, searchQuery);
    return conversationHistoryService.groupConversationsByPeriod(filtered);
  }, [sessions, searchQuery]);

  if (!isOpen) return null;

  const totalShown =
    grouped.today.length + grouped.yesterday.length + grouped.previous48Hours.length;

  const renderSection = (label: string, items: ConversationSession[]) => {
    if (items.length === 0) return null;
    return (
      <div className="space-y-2">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 px-1">
          {label} ({items.length})
        </div>
        <div className="space-y-2">
          {items.map((s) => (
            <ConversationHistoryItem
              key={s.id}
              session={s}
              isActive={s.id === activeSessionId}
              onSelect={(selected) => {
                onSelectSession(selected);
                onClose();
              }}
              onDelete={onDeleteSession}
            />
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-sm h-full bg-[#040816] border-l border-blue-500/25 p-5 flex flex-col shadow-[0_0_50px_rgba(0,0,0,0.85)] overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-blue-900/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-300">
              <History className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-100 font-['Outfit']">Chat History</h2>
              <span className="text-[10px] text-cyan-400/90">Recent 48-hour sessions</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Chat History"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 48-Hour Retention Notice */}
        <div className="mt-3 px-3 py-2 rounded-xl bg-blue-950/30 border border-blue-500/20 flex items-center gap-2 text-[11px] text-blue-200">
          <Clock className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span>History automatically clears after 48 hours.</span>
        </div>

        {/* New Chat + Search */}
        <div className="mt-3 space-y-2.5">
          <button
            type="button"
            onClick={() => {
              onNewChat();
              onClose();
            }}
            className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-blue-600/80 to-cyan-600/80 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-[0_0_16px_rgba(59,130,246,0.3)] transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Conversation</span>
          </button>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full pl-8 pr-8 py-2 bg-slate-900/80 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500/60"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto mt-4 space-y-4 pr-1">
          {totalShown === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500 px-4">
              {searchQuery
                ? 'No matching conversations found in the last 48 hours.'
                : 'No conversations yet. Type or speak to AURA to start a chat!'}
            </div>
          ) : (
            <>
              {renderSection('Today', grouped.today)}
              {renderSection('Yesterday', grouped.yesterday)}
              {renderSection('Previous 48 Hours', grouped.previous48Hours)}
            </>
          )}
        </div>

        {/* Footer Clear All */}
        <div className="pt-3 mt-2 border-t border-blue-900/40 flex items-center justify-between">
          {sessions.length > 0 ? (
            confirmClearAll ? (
              <div className="w-full flex items-center justify-between gap-2">
                <span className="text-[11px] text-rose-300">Clear all history?</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(false)}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 text-[11px] text-slate-300 hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClearAll();
                      setConfirmClearAll(false);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-[11px] font-semibold text-white cursor-pointer"
                  >
                    Confirm
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="w-full py-2 rounded-xl bg-rose-950/30 hover:bg-rose-950/50 border border-rose-500/25 text-rose-300 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear All History</span>
              </button>
            )
          ) : (
            <span className="text-[10px] text-slate-500 mx-auto">
              48-hour local encrypted retention
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
