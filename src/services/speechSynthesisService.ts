import { AuraSettings, SupportedLanguage, VoiceProfile } from '../types/aura';
import { voiceProfileService } from './voiceProfileService';
import { languageService } from './languageService';
import { auraService } from './auraService';

export interface SpeechCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
  onLevel?: (level: number) => void;
  onError?: (err: string) => void;
}

class SpeechSynthesisManager {
  private audioElement: HTMLAudioElement | null = null;
  private animFrame: number | null = null;
  private activeUtterance: SpeechSynthesisUtterance | null = null;
  private cachedVoices: SpeechSynthesisVoice[] = [];
  private isSpeakingFlag = false;
  private speakToken = 0;

  constructor() {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      this.refreshVoices();
      window.speechSynthesis.addEventListener?.('voiceschanged', () => {
        this.refreshVoices();
      });
    }
  }

  refreshVoices(): SpeechSynthesisVoice[] {
    if (typeof window === 'undefined' || !window.speechSynthesis) return [];
    this.cachedVoices = window.speechSynthesis.getVoices();
    return this.cachedVoices;
  }

  getVoices(): SpeechSynthesisVoice[] {
    if (this.cachedVoices.length === 0) {
      this.refreshVoices();
    }
    return this.cachedVoices;
  }

  isSpeaking(): boolean {
    return this.isSpeakingFlag;
  }

  cleanSpokenText(text: string): string {
    return text
      .replace(/[*#_~`[\]()<>]/g, '')
      .replace(/https?:\/\/\S+/g, 'link')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private startLevelPulse(onLevel?: (lvl: number) => void) {
    this.stopLevelPulse();
    if (!onLevel) return;
    let t = 0;
    const tick = () => {
      t += 0.22;
      const val = 0.25 + 0.45 * Math.abs(Math.sin(t)) + 0.25 * Math.abs(Math.sin(t * 1.6));
      onLevel(Math.min(1, val));
      this.animFrame = requestAnimationFrame(tick);
    };
    tick();
  }

  private stopLevelPulse(onLevel?: (lvl: number) => void) {
    if (this.animFrame !== null) {
      cancelAnimationFrame(this.animFrame);
      this.animFrame = null;
    }
    onLevel?.(0);
  }

  stop(callbacks?: Pick<SpeechCallbacks, 'onEnd' | 'onLevel'>) {
    this.speakToken += 1;
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    if (this.audioElement) {
      try {
        this.audioElement.pause();
        this.audioElement.src = '';
      } catch {
        // ignore
      }
      this.audioElement = null;
    }
    this.activeUtterance = null;
    const wasSpeaking = this.isSpeakingFlag;
    this.isSpeakingFlag = false;
    this.stopLevelPulse(callbacks?.onLevel);
    if (wasSpeaking) {
      callbacks?.onEnd?.();
    }
  }

  private speakWithBrowser(
    cleanText: string,
    language: SupportedLanguage,
    profile: VoiceProfile,
    speechRate: number,
    speechPitch: number,
    speechVolume: number,
    token: number,
    callbacks?: SpeechCallbacks
  ) {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      this.isSpeakingFlag = false;
      this.stopLevelPulse(callbacks?.onLevel);
      callbacks?.onEnd?.();
      return;
    }

    try {
      const utterance = new SpeechSynthesisUtterance(cleanText);
      this.activeUtterance = utterance;

      const effectiveRate = Math.min(1.8, Math.max(0.65, (speechRate || 1.0) * profile.rateMultiplier));
      const effectivePitch = Math.min(1.5, Math.max(0.65, (speechPitch || 1.0) * profile.pitch));
      const effectiveVolume = Math.min(1, Math.max(0, speechVolume ?? 1.0));

      utterance.rate = effectiveRate;
      utterance.pitch = effectivePitch;
      utterance.volume = effectiveVolume;

      const voices = this.getVoices();
      const chosenVoice = voiceProfileService.getBestBrowserVoice(voices, language, profile);
      if (chosenVoice) {
        utterance.voice = chosenVoice;
        utterance.lang = chosenVoice.lang;
      } else {
        utterance.lang = languageService.getTtsLanguageCode(language);
      }

      utterance.onend = () => {
        if (this.speakToken !== token) return;
        this.isSpeakingFlag = false;
        this.activeUtterance = null;
        this.stopLevelPulse(callbacks?.onLevel);
        callbacks?.onEnd?.();
      };

      utterance.onerror = () => {
        if (this.speakToken !== token) return;
        this.isSpeakingFlag = false;
        this.activeUtterance = null;
        this.stopLevelPulse(callbacks?.onLevel);
        callbacks?.onEnd?.();
      };

      window.speechSynthesis.speak(utterance);
    } catch (e: any) {
      this.isSpeakingFlag = false;
      this.stopLevelPulse(callbacks?.onLevel);
      callbacks?.onError?.(e?.message || 'Speech synthesis unavailable');
      callbacks?.onEnd?.();
    }
  }

  async speak(
    rawText: string,
    settings: AuraSettings,
    callbacks?: SpeechCallbacks,
    overrideLanguage?: SupportedLanguage
  ): Promise<void> {
    if (!settings.autoSpeak) return;
    await this.speakForced(rawText, settings, callbacks, overrideLanguage);
  }

  async speakForced(
    rawText: string,
    settings: AuraSettings,
    callbacks?: SpeechCallbacks,
    overrideLanguage?: SupportedLanguage
  ): Promise<void> {
    const cleanText = this.cleanSpokenText(rawText);
    if (!cleanText) return;

    this.stop();
    const token = ++this.speakToken;

    const profile = voiceProfileService.getProfile(settings.voiceProfileId);
    const activeLang = overrideLanguage || settings.language;

    this.isSpeakingFlag = true;
    this.startLevelPulse(callbacks?.onLevel);
    callbacks?.onStart?.();

    if (settings.voiceEngine === 'gemini_tts') {
      try {
        const audioUrl = await auraService.requestGeminiTTS(cleanText, profile.geminiVoice);
        if (this.speakToken !== token) return;

        const audio = new Audio(audioUrl);
        audio.volume = Math.min(1, Math.max(0, settings.speechVolume ?? 1));
        audio.playbackRate = Math.min(1.5, Math.max(0.75, settings.speechRate || 1.0));
        this.audioElement = audio;

        audio.onended = () => {
          if (this.speakToken !== token) return;
          this.isSpeakingFlag = false;
          this.audioElement = null;
          this.stopLevelPulse(callbacks?.onLevel);
          callbacks?.onEnd?.();
        };

        audio.onerror = () => {
          if (this.speakToken !== token) return;
          this.speakWithBrowser(
            cleanText,
            activeLang,
            profile,
            settings.speechRate,
            settings.speechPitch,
            settings.speechVolume,
            token,
            callbacks
          );
        };

        await audio.play();
        return;
      } catch {
        if (this.speakToken !== token) return;
        // Graceful fallback to Browser Speech Synthesis
      }
    }

    this.speakWithBrowser(
      cleanText,
      activeLang,
      profile,
      settings.speechRate,
      settings.speechPitch,
      settings.speechVolume,
      token,
      callbacks
    );
  }

  async previewProfile(
    profile: VoiceProfile,
    settings: AuraSettings,
    callbacks?: SpeechCallbacks
  ): Promise<void> {
    const sample = voiceProfileService.getSamplePreviewText(profile, settings.language);
    const tempSettings: AuraSettings = {
      ...settings,
      voiceProfileId: profile.id,
      geminiVoice: profile.geminiVoice,
      preferredGender: profile.gender,
      autoSpeak: true,
    };
    await this.speakForced(sample, tempSettings, callbacks);
  }
}

export const speechSynthesisService = new SpeechSynthesisManager();
