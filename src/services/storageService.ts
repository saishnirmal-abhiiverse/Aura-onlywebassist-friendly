import { AuraSettings, MessageItem, ReminderItem, UserPreference } from '../types/aura';

const SETTINGS_KEY = 'aura_settings_v2';
const LEGACY_SETTINGS_KEY = 'aura_settings_v1';
const MEMORY_KEY = 'aura_memory_v1';
const HISTORY_KEY = 'aura_history_v1';
const REMINDERS_KEY = 'aura_reminders_v1';

export const DEFAULT_SETTINGS: AuraSettings = {
  assistantName: 'AURA',
  language: 'hi-IN', // Hindi is default for first-time users
  voiceProfileId: 'female-friendly',
  preferredGender: 'female',
  lastMaleProfileId: 'male-friendly',
  lastFemaleProfileId: 'female-friendly',
  voiceEngine: 'browser',
  geminiVoice: 'Aoede',
  speechRate: 1.0,
  speechPitch: 1.0,
  speechVolume: 1.0,
  autoSpeak: true,
  continuousListening: false,
  trustedActions: false,
  responseStyle: 'concise',
  accentTheme: 'cyan',
};

export const DEFAULT_PREFERENCES: UserPreference[] = [
  { key: 'Preferred Music Service', value: 'Spotify', updatedAt: Date.now() },
  { key: 'Communication Tone', value: 'Warm, friendly, conversational', updatedAt: Date.now() },
  { key: 'Favorite Search Engine', value: 'Google Search', updatedAt: Date.now() },
];

export const storageService = {
  getSettings(): AuraSettings {
    try {
      const data = localStorage.getItem(SETTINGS_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        return {
          ...DEFAULT_SETTINGS,
          ...parsed,
          language: parsed.language || DEFAULT_SETTINGS.language,
        };
      }
      // Migrate legacy settings while enforcing Hindi default if user had old 'auto'
      const legacy = localStorage.getItem(LEGACY_SETTINGS_KEY);
      if (legacy) {
        const parsed = JSON.parse(legacy);
        const migrated: AuraSettings = {
          ...DEFAULT_SETTINGS,
          ...parsed,
          language: parsed.language && parsed.language !== 'auto' ? parsed.language : 'hi-IN',
        };
        this.saveSettings(migrated);
        return migrated;
      }
      return DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  },

  saveSettings(settings: AuraSettings) {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {
      console.warn('Failed to save settings to localStorage', e);
    }
  },

  getMemory(): UserPreference[] {
    try {
      const data = localStorage.getItem(MEMORY_KEY);
      return data ? JSON.parse(data) : DEFAULT_PREFERENCES;
    } catch {
      return DEFAULT_PREFERENCES;
    }
  },

  saveMemory(memory: UserPreference[]) {
    try {
      localStorage.setItem(MEMORY_KEY, JSON.stringify(memory));
    } catch (e) {
      console.warn('Failed to save memory to localStorage', e);
    }
  },

  addPreference(key: string, value: string): UserPreference[] {
    const list = this.getMemory().filter((item) => item.key.toLowerCase() !== key.toLowerCase());
    const updated = [{ key, value, updatedAt: Date.now() }, ...list];
    this.saveMemory(updated);
    return updated;
  },

  removePreference(key: string): UserPreference[] {
    const list = this.getMemory().filter((item) => item.key.toLowerCase() !== key.toLowerCase());
    this.saveMemory(list);
    return list;
  },

  getHistory(): MessageItem[] {
    try {
      const data = localStorage.getItem(HISTORY_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveHistory(history: MessageItem[]) {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(-50)));
    } catch (e) {
      console.warn('Failed to save history to localStorage', e);
    }
  },

  clearHistory() {
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch (e) {
      console.warn('Failed to clear history', e);
    }
  },

  getReminders(): ReminderItem[] {
    try {
      const data = localStorage.getItem(REMINDERS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveReminders(reminders: ReminderItem[]) {
    try {
      localStorage.setItem(REMINDERS_KEY, JSON.stringify(reminders));
    } catch (e) {
      console.warn('Failed to save reminders to localStorage', e);
    }
  },

  addReminder(title: string, timeString?: string): ReminderItem[] {
    const reminders = this.getReminders();
    const item: ReminderItem = {
      id: `rem_${Date.now()}`,
      title,
      timeString,
      completed: false,
      createdAt: Date.now(),
    };
    const updated = [item, ...reminders];
    this.saveReminders(updated);
    return updated;
  },

  toggleReminder(id: string): ReminderItem[] {
    const reminders = this.getReminders().map((r) =>
      r.id === id ? { ...r, completed: !r.completed } : r
    );
    this.saveReminders(reminders);
    return reminders;
  },

  deleteReminder(id: string): ReminderItem[] {
    const reminders = this.getReminders().filter((r) => r.id !== id);
    this.saveReminders(reminders);
    return reminders;
  },
};
