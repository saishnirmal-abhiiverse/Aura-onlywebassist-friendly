import { ConversationSession, MessageItem, SupportedLanguage } from '../types/aura';
import { conversationStorageService, RETENTION_MS } from './conversationStorageService';

export interface GroupedConversations {
  today: ConversationSession[];
  yesterday: ConversationSession[];
  previous48Hours: ConversationSession[];
}

function getStartOfDay(timestamp: number): number {
  const d = new Date(timestamp);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export const conversationHistoryService = {
  RETENTION_MS,

  buildTitleFromMessage(text: string): string {
    const cleaned = text.replace(/\s+/g, ' ').trim();
    if (!cleaned) return 'New Conversation';
    return cleaned.length > 48 ? `${cleaned.slice(0, 48).trim()}...` : cleaned;
  },

  createNewConversation(language: SupportedLanguage = 'hi-IN'): ConversationSession {
    const now = Date.now();
    return {
      id: `conv_${now}_${Math.random().toString(36).slice(2, 7)}`,
      title: 'New Conversation',
      createdAt: now,
      updatedAt: now,
      language,
      messages: [],
    };
  },

  async loadHistory(): Promise<ConversationSession[]> {
    return await conversationStorageService.getAllConversations();
  },

  async saveOrUpdateConversation(session: ConversationSession): Promise<ConversationSession[]> {
    if (session.messages.length === 0) {
      return await this.loadHistory();
    }

    const firstUserMsg = session.messages.find((m) => m.role === 'user');
    const title =
      session.title && session.title !== 'New Conversation'
        ? session.title
        : firstUserMsg
        ? this.buildTitleFromMessage(firstUserMsg.content)
        : this.buildTitleFromMessage(session.messages[0]?.content || 'Conversation');

    const normalized: ConversationSession = {
      ...session,
      title,
      updatedAt: Date.now(),
    };

    await conversationStorageService.saveConversation(normalized);
    return await conversationStorageService.getAllConversations();
  },

  async appendMessages(
    session: ConversationSession,
    newMessages: MessageItem[],
    languageOverride?: SupportedLanguage
  ): Promise<{ updatedSession: ConversationSession; allSessions: ConversationSession[] }> {
    const firstUser = [...session.messages, ...newMessages].find((m) => m.role === 'user');
    const title =
      session.title && session.title !== 'New Conversation'
        ? session.title
        : firstUser
        ? this.buildTitleFromMessage(firstUser.content)
        : session.title || 'New Conversation';

    const updatedSession: ConversationSession = {
      ...session,
      title,
      language: languageOverride || session.language,
      updatedAt: Date.now(),
      messages: [...session.messages, ...newMessages],
    };

    const allSessions = await this.saveOrUpdateConversation(updatedSession);
    return { updatedSession, allSessions };
  },

  async deleteConversation(id: string): Promise<ConversationSession[]> {
    await conversationStorageService.deleteConversation(id);
    return await conversationStorageService.getAllConversations();
  },

  async clearAll(): Promise<ConversationSession[]> {
    await conversationStorageService.clearAllConversations();
    return [];
  },

  searchConversations(sessions: ConversationSession[], query: string): ConversationSession[] {
    const q = query.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter((s) => {
      if (s.title.toLowerCase().includes(q)) return true;
      return s.messages.some((m) => m.content.toLowerCase().includes(q));
    });
  },

  groupConversationsByPeriod(sessions: ConversationSession[]): GroupedConversations {
    const now = Date.now();
    const startOfToday = getStartOfDay(now);
    const startOfYesterday = startOfToday - 24 * 60 * 60 * 1000;

    const grouped: GroupedConversations = {
      today: [],
      yesterday: [],
      previous48Hours: [],
    };

    for (const session of sessions) {
      if (conversationStorageService.isExpired(session, now)) continue;
      const ts = session.updatedAt || session.createdAt;
      if (ts >= startOfToday) {
        grouped.today.push(session);
      } else if (ts >= startOfYesterday) {
        grouped.yesterday.push(session);
      } else {
        grouped.previous48Hours.push(session);
      }
    }

    return grouped;
  },

  formatTimestamp(timestamp: number): string {
    const diff = Date.now() - timestamp;
    if (diff < 60 * 1000) return 'Just now';
    if (diff < 60 * 60 * 1000) {
      const mins = Math.floor(diff / (60 * 1000));
      return `${mins}m ago`;
    }
    return new Date(timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  },
};
