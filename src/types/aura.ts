export type AuraState =
  | 'idle'
  | 'listening'
  | 'thinking'
  | 'searching'
  | 'acting'
  | 'speaking'
  | 'error'
  | 'confirmation';

export type ActionType =
  | 'web_search'
  | 'play_youtube'
  | 'play_spotify'
  | 'send_whatsapp'
  | 'open_website'
  | 'create_reminder'
  | 'remember_preference'
  | 'forget_preference'
  | 'get_system_info'
  | 'switch_language'
  | 'general_chat';

export type SupportedLanguage =
  | 'hi-IN'
  | 'en-US'
  | 'mr-IN'
  | 'hinglish'
  | 'gu-IN'
  | 'bn-IN'
  | 'ta-IN'
  | 'te-IN'
  | 'kn-IN'
  | 'ml-IN'
  | 'pa-IN'
  | 'auto';

export type VoiceGender = 'male' | 'female';

export type VoiceProfileId =
  | 'male-friendly'
  | 'male-deep'
  | 'male-calm'
  | 'female-friendly'
  | 'female-elegant'
  | 'female-energetic';

export type GeminiVoiceName = 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr' | 'Aoede';

export interface VoiceProfile {
  id: VoiceProfileId;
  name: string;
  subtitle: string;
  gender: VoiceGender;
  geminiVoice: GeminiVoiceName;
  pitch: number;
  rateMultiplier: number;
  browserVoiceHints: string[];
}

export interface WebSearchResult {
  title: string;
  url: string;
  snippet?: string;
}

export interface AuraAction {
  id: string;
  type: ActionType;
  title: string;
  description: string;
  payload: {
    title?: string;
    query?: string;
    url?: string;
    targetName?: string;
    recipient?: string;
    phone?: string;
    message?: string;
    reminderTime?: string;
    preferenceKey?: string;
    preferenceValue?: string;
    language?: SupportedLanguage;
  };
  requiresConfirmation?: boolean;
  status: 'pending' | 'confirmed' | 'executed' | 'cancelled';
  executedUrl?: string;
}

export interface MessageItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  spokenText?: string;
  timestamp: number;
  inputMethod?: 'voice' | 'text';
  action?: AuraAction;
  sources?: WebSearchResult[];
  isStreaming?: boolean;
}

export interface ConversationSession {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  language: SupportedLanguage;
  messages: MessageItem[];
}

export type GreetingMode = 'time_aware' | 'sassy_random' | 'custom';

export interface StartupGreetingConfig {
  enabled: boolean;
  mode: GreetingMode;
  customMessage: string;
}

export interface UserPreference {
  key: string;
  value: string;
  updatedAt: number;
}

export interface ReminderItem {
  id: string;
  title: string;
  timeString?: string;
  dueTimestamp?: number;
  completed: boolean;
  createdAt: number;
}

export interface AuraSettings {
  assistantName: string;
  language: SupportedLanguage;
  voiceProfileId: VoiceProfileId;
  preferredGender: VoiceGender;
  lastMaleProfileId: VoiceProfileId;
  lastFemaleProfileId: VoiceProfileId;
  voiceEngine: 'browser' | 'gemini_tts';
  geminiVoice: GeminiVoiceName;
  speechRate: number; // 0.75 to 1.5
  speechPitch: number; // 0.8 to 1.3
  speechVolume: number; // 0 to 1
  autoSpeak: boolean;
  continuousListening: boolean;
  trustedActions: boolean; // skip confirmation for whatsapp/web
  responseStyle: 'concise' | 'balanced' | 'detailed';
  accentTheme: 'cyan' | 'purple' | 'amber' | 'emerald';
}
