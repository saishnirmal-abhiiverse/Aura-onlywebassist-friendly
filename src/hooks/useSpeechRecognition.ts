import { useState, useEffect, useRef, useCallback } from 'react';
import { languageService } from '../services/languageService';
import { SupportedLanguage } from '../types/aura';

// Type definitions for Web Speech API
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message?: string;
}

declare global {
  interface Window {
    SpeechRecognition?: any;
    webkitSpeechRecognition?: any;
  }
}

interface UseSpeechRecognitionProps {
  onFinalTranscript: (text: string) => void;
  language?: SupportedLanguage | string;
  continuous?: boolean;
}

export function useSpeechRecognition({
  onFinalTranscript,
  language = 'hi-IN',
  continuous = false,
}: UseSpeechRecognitionProps) {
  const [isListening, setIsListening] = useState<boolean>(false);
  const [interimTranscript, setInterimTranscript] = useState<string>('');
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState<boolean>(true);

  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const silenceTimerRef = useRef<any>(null);
  const currentInterimRef = useRef<string>('');

  // Check speech recognition support
  useEffect(() => {
    const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionClass) {
      setIsSupported(false);
    }
  }, []);

  // Map settings language to BCP 47 tag
  const getRecognitionLang = useCallback((lang: string) => {
    return languageService.getSpeechRecognitionCode(lang as SupportedLanguage);
  }, []);

  // Cleanup audio analyzer
  const stopAudioAnalysis = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach(track => track.stop());
      micStreamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setAudioLevel(0);
  }, []);

  // Start real microphone analysis for reactive visualizer
  const startAudioAnalysis = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      micStreamRef.current = stream;

      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = audioCtx;

      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.6;
      analyserRef.current = analyser;

      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const updateLevel = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);

        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const average = sum / bufferLength;
        const normalized = Math.min(1, Math.max(0, average / 128));
        setAudioLevel(normalized);

        animFrameRef.current = requestAnimationFrame(updateLevel);
      };

      updateLevel();
    } catch (e) {
      console.warn('Microphone stream for audio visualizer unavailable', e);
      // Fallback pulse generator
      let t = 0;
      const fallbackPulse = () => {
        t += 0.15;
        setAudioLevel(0.2 + 0.3 * Math.abs(Math.sin(t)));
        animFrameRef.current = requestAnimationFrame(fallbackPulse);
      };
      fallbackPulse();
    }
  }, []);

  // Start speech recognition
  const startListening = useCallback(() => {
    setError(null);
    setInterimTranscript('');
    currentInterimRef.current = '';

    const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionClass) {
      setError('Speech recognition is not supported in this browser. Please use Google Chrome or Microsoft Edge.');
      return;
    }

    try {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }

      const recognition = new SpeechRecognitionClass();
      recognition.continuous = continuous;
      recognition.interimResults = true;
      recognition.lang = getRecognitionLang(language);
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        startAudioAnalysis();
      };

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        let finalChunk = '';
        let interimChunk = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalChunk += transcript;
          } else {
            interimChunk += transcript;
          }
        }

        const currentText = (finalChunk || interimChunk).trim();
        setInterimTranscript(currentText);
        currentInterimRef.current = currentText;

        // Reset silence timer whenever user speaks
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);

        if (finalChunk.trim()) {
          // Found final text
          recognition.stop();
          onFinalTranscript(finalChunk.trim());
          setInterimTranscript('');
        } else if (interimChunk.trim()) {
          // If silence lasts 1.4s, finalize the interim text automatically
          silenceTimerRef.current = setTimeout(() => {
            if (currentInterimRef.current.trim()) {
              recognition.stop();
              onFinalTranscript(currentInterimRef.current.trim());
              setInterimTranscript('');
            }
          }, 1400);
        }
      };

      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        console.warn('Speech recognition error event:', event.error);
        if (event.error === 'not-allowed') {
          setError('Microphone permission was denied. Please allow microphone access in your browser settings.');
        } else if (event.error === 'no-speech') {
          // Normal timeout if user was quiet
        } else if (event.error === 'network') {
          setError('Network issue with speech recognition. Check your connection or type your command.');
        } else {
          setError(`Speech recognition: ${event.error}`);
        }
        stopListening();
      };

      recognition.onend = () => {
        setIsListening(false);
        stopAudioAnalysis();
        // If there was uncommitted interim transcript on end, flush it
        if (currentInterimRef.current.trim()) {
          const textToCommit = currentInterimRef.current.trim();
          currentInterimRef.current = '';
          setInterimTranscript('');
          onFinalTranscript(textToCommit);
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      console.error('Failed to start speech recognition:', err);
      setError(err?.message || 'Could not start speech recognition');
      setIsListening(false);
      stopAudioAnalysis();
    }
  }, [continuous, getRecognitionLang, language, onFinalTranscript, startAudioAnalysis, stopAudioAnalysis]);

  // Stop listening
  const stopListening = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // Ignore if already stopped
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
    stopAudioAnalysis();
  }, [stopAudioAnalysis]);

  // Toggle listening
  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopListening();
      stopAudioAnalysis();
    };
  }, [stopListening, stopAudioAnalysis]);

  return {
    isListening,
    interimTranscript,
    audioLevel,
    error,
    isSupported,
    startListening,
    stopListening,
    toggleListening,
  };
}
