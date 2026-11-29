import { ConversationSession } from '../types/aura';

const DB_NAME = 'aura_conversations_db';
const DB_VERSION = 1;
const STORE_NAME = 'conversations';
const LOCAL_FALLBACK_KEY = 'aura_conversations_fallback_v1';

// 48 hours in milliseconds
export const RETENTION_MS = 48 * 60 * 60 * 1000;

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('updatedAt', 'updatedAt', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open IndexedDB'));
  });
}

function readLocalFallback(): ConversationSession[] {
  try {
    const raw = localStorage.getItem(LOCAL_FALLBACK_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocalFallback(sessions: ConversationSession[]): void {
  try {
    localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify(sessions));
  } catch (e) {
    console.warn('Failed to write fallback conversation history:', e);
  }
}

export const conversationStorageService = {
  isExpired(session: ConversationSession, now = Date.now()): boolean {
    const referenceTs = session.updatedAt || session.createdAt;
    return now - referenceTs > RETENTION_MS;
  },

  async getAllConversations(): Promise<ConversationSession[]> {
    const now = Date.now();
    try {
      const db = await openDatabase();
      const sessions: ConversationSession[] = await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });

      const expiredIds = sessions.filter((s) => this.isExpired(s, now)).map((s) => s.id);
      if (expiredIds.length > 0) {
        await this.deleteMany(expiredIds);
      }

      const valid = sessions
        .filter((s) => !this.isExpired(s, now))
        .sort((a, b) => b.updatedAt - a.updatedAt);

      // Sync fallback mirror
      writeLocalFallback(valid);
      return valid;
    } catch {
      const fallback = readLocalFallback();
      const valid = fallback
        .filter((s) => !this.isExpired(s, now))
        .sort((a, b) => b.updatedAt - a.updatedAt);
      if (valid.length !== fallback.length) {
        writeLocalFallback(valid);
      }
      return valid;
    }
  },

  async saveConversation(session: ConversationSession): Promise<void> {
    if (this.isExpired(session)) return;
    try {
      const db = await openDatabase();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.put(session);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch {
      // Fallback handled below
    }

    // Update fallback store as well
    const current = readLocalFallback().filter((s) => s.id !== session.id && !this.isExpired(s));
    writeLocalFallback([session, ...current]);
  },

  async deleteConversation(id: string): Promise<void> {
    try {
      const db = await openDatabase();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.delete(id);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch {
      // ignore
    }

    const updated = readLocalFallback().filter((s) => s.id !== id);
    writeLocalFallback(updated);
  },

  async deleteMany(ids: string[]): Promise<void> {
    if (ids.length === 0) return;
    try {
      const db = await openDatabase();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        for (const id of ids) {
          store.delete(id);
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // ignore
    }
    const idSet = new Set(ids);
    writeLocalFallback(readLocalFallback().filter((s) => !idSet.has(s.id)));
  },

  async clearAllConversations(): Promise<void> {
    try {
      const db = await openDatabase();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.clear();
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch {
      // ignore
    }
    writeLocalFallback([]);
  },
};
