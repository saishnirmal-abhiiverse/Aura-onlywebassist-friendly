import { useState, useEffect, useRef, useCallback } from 'react';

interface UseWakeWordProps {
  enabled: boolean;
  isSessionActive: boolean;
  onWakeWord: (trailingQuery?: string) => void;
}

// Synthesize a futuristic wake chime without external assets
export function playWakeChime() {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(587.33, now); // D5
    osc1.frequency.exponentialRampToValueAtTime(880, now + 0.12); // A5

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(880, now + 0.08); // A5
    osc2.frequency.exponentialRampToValueAtTime(1174.66, now + 0.22); // D6

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now + 0.08);
    osc1.stop(now + 0.25);
    osc2.stop(now + 0.35);

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 500);
  } catch (e) {
    // Ignore audio chime errors
  }
}

export function useWakeWord({
  enabled,
  isSessionActive,
  onWakeWord,
}: UseWakeWordProps) {
  const [isListeningForWakeWord, setIsListeningForWakeWord] = useState<boolean>(false);
  const [wakeWordDetected, setWakeWordDetected] = useState<boolean>(false);
  const [lastTranscript, setLastTranscript] = useState<string>('');
  const [isSupported, setIsSupported] = useState<boolean>(true);

  const recognitionRef = useRef<any>(null);
  const restartTimeoutRef = useRef<any>(null);
  const isManuallyStoppedRef = useRef<boolean>(false);
  const onWakeWordRef = useRef(onWakeWord);

  useEffect(() => {
    onWakeWordRef.current = onWakeWord;
  }, [onWakeWord]);

  // Check Web Speech API support
  useEffect(() => {
    const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionClass) {
      setIsSupported(false);
    }
  }, []);

  // Regex to match "Hey Aura" and common speech variations
  const detectWakeWord = useCallback((transcript: string): { matched: boolean; query: string } => {
    const clean = transcript.trim().toLowerCase();
    // Match "hey aura", "hi aura", "ok aura", "hello aura", or just "aura"
    const regex = /\b(hey|hay|hi|hello|ok|okay)?\s*(aura|ora|aurora|ara|aora)\b/i;
    const match = clean.match(regex);

    if (match) {
      const matchIndex = match.index || 0;
      const matchLength = match[0].length;
      // Extract anything the user said after the wake word
      const trailing = clean.slice(matchIndex + matchLength).replace(/^[,\s.!?-]+/, '').trim();
      return { matched: true, query: trailing };
    }

    return { matched: false, query: '' };
  }, []);

  const stopWakeWordListener = useCallback(() => {
    isManuallyStoppedRef.current = true;
    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current);
      restartTimeoutRef.current = null;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch (e) {}
      recognitionRef.current = null;
    }

    setIsListeningForWakeWord(false);
  }, []);

  const startWakeWordListener = useCallback(() => {
    if (!enabled || isSessionActive) return;

    const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionClass) {
      setIsSupported(false);
      return;
    }

    // Abort any existing instance
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch (e) {}
      recognitionRef.current = null;
    }

    try {
      isManuallyStoppedRef.current = false;
      const recognition = new SpeechRecognitionClass();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListeningForWakeWord(true);
      };

      recognition.onresult = (event: any) => {
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          setLastTranscript(transcript);

          const { matched, query } = detectWakeWord(transcript);
          if (matched) {
            console.log('⚡ Wake word "Hey AURA" detected!', { query });
            setWakeWordDetected(true);
            playWakeChime();

            // Stop recognition immediately so mic is freed for Gemini Live
            stopWakeWordListener();

            setTimeout(() => {
              setWakeWordDetected(false);
            }, 2500);

            // Trigger callback to connect session
            onWakeWordRef.current(query);
            return;
          }
        }
      };

      recognition.onerror = (event: any) => {
        // 'no-speech' or 'aborted' are normal in continuous standby mode
        if (event.error !== 'no-speech' && event.error !== 'aborted') {
          console.warn('Wake word listener notice:', event.error);
        }
      };

      recognition.onend = () => {
        setIsListeningForWakeWord(false);
        recognitionRef.current = null;

        // Auto-restart standby listener if still enabled and not session active
        if (!isManuallyStoppedRef.current && enabled && !isSessionActive) {
          restartTimeoutRef.current = setTimeout(() => {
            if (!isSessionActive && enabled) {
              startWakeWordListener();
            }
          }, 350);
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.warn('Could not start wake word recognition:', err);
      setIsListeningForWakeWord(false);
    }
  }, [detectWakeWord, enabled, isSessionActive, stopWakeWordListener]);

  // Main lifecycle effect
  useEffect(() => {
    if (enabled && !isSessionActive) {
      // Small delay before starting standby listening to let mic release
      const timer = setTimeout(() => {
        startWakeWordListener();
      }, 400);
      return () => {
        clearTimeout(timer);
        stopWakeWordListener();
      };
    } else {
      stopWakeWordListener();
    }
  }, [enabled, isSessionActive, startWakeWordListener, stopWakeWordListener]);

  return {
    isListeningForWakeWord,
    wakeWordDetected,
    lastTranscript,
    isSupported,
    startWakeWordListener,
    stopWakeWordListener,
  };
}
