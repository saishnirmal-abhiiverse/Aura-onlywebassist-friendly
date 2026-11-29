import { useState, useEffect, useRef, useCallback } from 'react';
import { AuraSettings } from '../types/aura';
import { auraService } from '../services/auraService';

interface UseTextToSpeechProps {
  settings: AuraSettings;
  onSpeechStart?: () => void;
  onSpeechEnd?: () => void;
}

export function useTextToSpeech({
  settings,
  onSpeechStart,
  onSpeechEnd,
}: UseTextToSpeechProps) {
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [speakingLevel, setSpeakingLevel] = useState<number>(0);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);

  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Load browser voices
  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    const updateVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      setAvailableVoices(voices);
    };

    updateVoices();
    window.speechSynthesis.onvoiceschanged = updateVoices;
  }, []);

  // Animate speaking energy pulse
  const startSpeakingPulse = useCallback(() => {
    let t = 0;
    const pulse = () => {
      t += 0.2;
      // Multi-frequency organic speech curve
      const val = 0.3 + 0.4 * Math.abs(Math.sin(t)) + 0.3 * Math.abs(Math.sin(t * 1.7));
      setSpeakingLevel(Math.min(1, val));
      animFrameRef.current = requestAnimationFrame(pulse);
    };
    pulse();
  }, []);

  const stopSpeakingPulse = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    setSpeakingLevel(0);
  }, []);

  // Stop any active speech
  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (audioElementRef.current) {
      audioElementRef.current.pause();
      audioElementRef.current.src = '';
      audioElementRef.current = null;
    }
    currentUtteranceRef.current = null;
    setIsSpeaking(false);
    stopSpeakingPulse();
    onSpeechEnd?.();
  }, [onSpeechEnd, stopSpeakingPulse]);

  // Clean text from symbols
  const cleanSpokenText = (text: string): string => {
    return text
      .replace(/[*#_~`[\]()<>]/g, '')
      .replace(/https?:\/\/\S+/g, 'link')
      .trim();
  };

  // Find best matching voice for settings
  const selectBrowserVoice = useCallback((lang: string): SpeechSynthesisVoice | null => {
    if (availableVoices.length === 0) return null;

    // Filter by language target
    let targetLang = 'en';
    if (lang === 'hi-IN') targetLang = 'hi';
    else if (lang === 'mr-IN') targetLang = 'mr';

    const matchingVoices = availableVoices.filter(v => v.lang.toLowerCase().startsWith(targetLang));
    
    // Prefer Google, Natural, or Siri-like voices
    const naturalVoice = matchingVoices.find(v => 
      v.name.includes('Natural') || 
      v.name.includes('Google') || 
      v.name.includes('Siri') ||
      v.name.includes('Samantha') ||
      v.name.includes('Victoria')
    );

    return naturalVoice || matchingVoices[0] || availableVoices[0] || null;
  }, [availableVoices]);

  // Main speak function
  const speak = useCallback(async (rawText: string) => {
    if (!settings.autoSpeak) return;

    const textToSpeak = cleanSpokenText(rawText);
    if (!textToSpeak) return;

    // Stop any ongoing playback
    stopSpeaking();

    setIsSpeaking(true);
    startSpeakingPulse();
    onSpeechStart?.();

    // 1. If Gemini AI TTS engine is selected:
    if (settings.voiceEngine === 'gemini_tts') {
      try {
        const audioUrl = await auraService.requestGeminiTTS(textToSpeak, settings.geminiVoice);
        const audio = new Audio(audioUrl);
        audioElementRef.current = audio;

        audio.onended = () => {
          setIsSpeaking(false);
          stopSpeakingPulse();
          onSpeechEnd?.();
        };

        audio.onerror = () => {
          console.warn('Gemini TTS audio failed to play, falling back to Web Speech API');
          fallbackToBrowserSpeech(textToSpeak);
        };

        await audio.play();
        return;
      } catch (err) {
        console.warn('Gemini TTS request failed, using instant browser Web Speech API fallback', err);
        fallbackToBrowserSpeech(textToSpeak);
        return;
      }
    }

    // 2. Default: Ultra-responsive Web Speech API
    fallbackToBrowserSpeech(textToSpeak);
  }, [onSpeechEnd, onSpeechStart, settings, startSpeakingPulse, stopSpeaking]);

  const fallbackToBrowserSpeech = useCallback((cleanText: string) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      setIsSpeaking(false);
      stopSpeakingPulse();
      onSpeechEnd?.();
      return;
    }

    try {
      const utterance = new SpeechSynthesisUtterance(cleanText);
      currentUtteranceRef.current = utterance;

      utterance.rate = settings.speechRate || 1.0;
      utterance.pitch = settings.speechPitch || 1.0;
      utterance.volume = settings.speechVolume || 1.0;

      const chosenVoice = selectBrowserVoice(settings.language);
      if (chosenVoice) {
        utterance.voice = chosenVoice;
        utterance.lang = chosenVoice.lang;
      }

      utterance.onend = () => {
        setIsSpeaking(false);
        stopSpeakingPulse();
        currentUtteranceRef.current = null;
        onSpeechEnd?.();
      };

      utterance.onerror = (e) => {
        console.warn('SpeechSynthesis error:', e);
        setIsSpeaking(false);
        stopSpeakingPulse();
        currentUtteranceRef.current = null;
        onSpeechEnd?.();
      };

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.error('Error invoking browser speech synthesis:', e);
      setIsSpeaking(false);
      stopSpeakingPulse();
      onSpeechEnd?.();
    }
  }, [onSpeechEnd, selectBrowserVoice, settings, stopSpeakingPulse]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, [stopSpeaking]);

  return {
    isSpeaking,
    speakingLevel,
    speak,
    stopSpeaking,
    availableVoices,
  };
}
