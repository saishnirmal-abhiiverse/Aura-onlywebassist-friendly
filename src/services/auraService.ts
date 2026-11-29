import {
  AuraAction,
  AuraSettings,
  MessageItem,
  SupportedLanguage,
  UserPreference,
  WebSearchResult,
} from '../types/aura';

export interface ProcessQueryResponse {
  spokenResponse: string;
  displayText: string;
  action?: AuraAction;
  sources?: WebSearchResult[];
  switchedLanguage?: SupportedLanguage;
  error?: string;
}

export const auraService = {
  async processQuery(
    message: string,
    history: MessageItem[],
    settings: AuraSettings,
    memory: UserPreference[]
  ): Promise<ProcessQueryResponse> {
    const formattedHistory = history.slice(-14).map((item) => ({
      role: item.role,
      content: item.content,
    }));

    const response = await fetch('/api/aura/process', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        history: formattedHistory,
        language: settings.language,
        voiceProfileId: settings.voiceProfileId,
        preferredGender: settings.preferredGender,
        responseStyle: settings.responseStyle,
        trustedActions: settings.trustedActions,
        memory,
      }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || `Server responded with ${response.status}`);
    }

    return await response.json();
  },

  async requestGeminiTTS(text: string, voiceName: string = 'Kore'): Promise<string> {
    const response = await fetch('/api/aura/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, voiceName }),
    });

    if (!response.ok) {
      throw new Error(`TTS failed with status: ${response.status}`);
    }

    const data = await response.json();
    return data.audioUrl;
  },

  executeSafeAction(action: AuraAction): boolean {
    if (!action.executedUrl) return false;

    try {
      const parsed = new URL(action.executedUrl);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        console.warn('Blocked execution of unsafe protocol:', parsed.protocol);
        return false;
      }
      window.open(action.executedUrl, '_blank', 'noopener,noreferrer');
      return true;
    } catch (e) {
      console.error('Invalid URL execution attempt:', e);
      return false;
    }
  },
};
