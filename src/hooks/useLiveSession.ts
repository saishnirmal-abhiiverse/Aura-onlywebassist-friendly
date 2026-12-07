import { useState, useEffect, useRef, useCallback } from 'react';
import { AudioStreamer } from '../services/audioStreamer';
import { AuraAction, AuraSettings, StartupGreetingConfig, SupportedLanguage } from '../types/aura';
import { greetingService } from '../services/greetingService';
import { voiceProfileService } from '../services/voiceProfileService';
import { languageService } from '../services/languageService';

export type LiveSessionStatus = 'disconnected' | 'connecting' | 'listening' | 'speaking' | 'error';

export interface ExecutedToolAction {
  id: string;
  name: string;
  description: string;
  url?: string;
  timestamp: number;
  auraAction?: AuraAction;
}

export interface UseLiveSessionOptions {
  settings?: AuraSettings;
  isOutputMuted?: boolean;
  onLanguageSwitch?: (lang: SupportedLanguage) => void;
  onTurnCommitted?: (payload: {
    userText: string;
    assistantText: string;
    action?: AuraAction;
  }) => void;
  onPendingConfirmation?: (action: AuraAction) => void;
}

export function useLiveSession(options: UseLiveSessionOptions = {}) {
  const {
    settings,
    isOutputMuted = false,
    onLanguageSwitch,
    onTurnCommitted,
    onPendingConfirmation,
  } = options;

  const [status, setStatus] = useState<LiveSessionStatus>('disconnected');
  const [error, setError] = useState<string | null>(null);
  const [inputLevel, setInputLevel] = useState<number>(0);
  const [outputLevel, setOutputLevel] = useState<number>(0);
  const [lastAction, setLastAction] = useState<ExecutedToolAction | null>(null);
  const [liveTranscript, setLiveTranscript] = useState<string>('');
  const [userLiveTranscript, setUserLiveTranscript] = useState<string>('');
  const [greetingConfig, setGreetingConfig] = useState<StartupGreetingConfig>(() =>
    greetingService.getConfig()
  );

  const wsRef = useRef<WebSocket | null>(null);
  const streamerRef = useRef<AudioStreamer | null>(null);
  const isIntentionalDisconnect = useRef(false);
  const transcriptTimeoutRef = useRef<any>(null);
  const greetingConfigRef = useRef<StartupGreetingConfig>(greetingConfig);
  const settingsRef = useRef<AuraSettings | undefined>(settings);
  const onLanguageSwitchRef = useRef(onLanguageSwitch);
  const onTurnCommittedRef = useRef(onTurnCommitted);
  const onPendingConfirmationRef = useRef(onPendingConfirmation);

  const pendingUserTranscriptRef = useRef<string>('');
  const pendingAssistantTranscriptRef = useRef<string>('');
  const pendingActionRef = useRef<AuraAction | undefined>(undefined);

  useEffect(() => {
    greetingConfigRef.current = greetingConfig;
  }, [greetingConfig]);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    onLanguageSwitchRef.current = onLanguageSwitch;
  }, [onLanguageSwitch]);

  useEffect(() => {
    onTurnCommittedRef.current = onTurnCommitted;
  }, [onTurnCommitted]);

  useEffect(() => {
    onPendingConfirmationRef.current = onPendingConfirmation;
  }, [onPendingConfirmation]);

  // Sync live audio volume with settings and mute state
  useEffect(() => {
    if (!streamerRef.current) return;
    const muted = isOutputMuted || settings?.autoSpeak === false;
    streamerRef.current.setVolume(muted ? 0 : settings?.speechVolume ?? 1.0);
  }, [isOutputMuted, settings?.autoSpeak, settings?.speechVolume]);

  // Sync active language updates to open Live WebSocket session
  useEffect(() => {
    if (
      settings?.language &&
      wsRef.current &&
      wsRef.current.readyState === WebSocket.OPEN &&
      isReadyRef.current
    ) {
      wsRef.current.send(
        JSON.stringify({
          type: 'set_language',
          language: settings.language,
        })
      );
    }
  }, [settings?.language]);

  // Initialize AudioStreamer
  useEffect(() => {
    const streamer = new AudioStreamer();
    streamerRef.current = streamer;

    const muted = isOutputMuted || settingsRef.current?.autoSpeak === false;
    streamer.setVolume(muted ? 0 : settingsRef.current?.speechVolume ?? 1.0);

    streamer.onInputLevel = (lvl) => setInputLevel(lvl);
    streamer.onOutputLevel = (lvl) => setOutputLevel(lvl);

    streamer.onPlaybackStateChange = (isPlaying) => {
      setStatus((current) => {
        if (current === 'disconnected' || current === 'connecting' || current === 'error') {
          return current;
        }
        return isPlaying ? 'speaking' : 'listening';
      });
      if (!isPlaying) {
        if (transcriptTimeoutRef.current) clearTimeout(transcriptTimeoutRef.current);
        transcriptTimeoutRef.current = setTimeout(() => {
          setLiveTranscript('');
        }, 7000);
      }
    };

    return () => {
      streamer.destroy();
    };
  }, []);

  const commitTurnIfReady = useCallback(() => {
    const userText = pendingUserTranscriptRef.current.trim();
    const assistantText = pendingAssistantTranscriptRef.current.trim();
    const action = pendingActionRef.current;

    if (userText || assistantText) {
      onTurnCommittedRef.current?.({
        userText,
        assistantText,
        action,
      });
    }

    pendingUserTranscriptRef.current = '';
    pendingAssistantTranscriptRef.current = '';
    pendingActionRef.current = undefined;
    setUserLiveTranscript('');
  }, []);

  // Execute browser tools requested by Gemini Live
  const handleToolCalls = useCallback((functionCalls: any[]) => {
    const responses: any[] = [];

    for (const call of functionCalls) {
      const { name, args, id } = call;
      let resultMsg = 'Action completed';
      let executedUrl = '';
      let auraAction: AuraAction | undefined;

      try {
        if (name === 'switch_language') {
          const targetLang = (args?.language || 'hi-IN') as SupportedLanguage;
          onLanguageSwitchRef.current?.(targetLang);
          resultMsg = `Language switched to ${targetLang}. Continue responding in ${targetLang}.`;

          auraAction = {
            id: `act_${Date.now()}`,
            type: 'switch_language',
            title: 'Language Switched',
            description: `Switched language to ${languageService.getLanguageOption(targetLang).name}`,
            payload: { language: targetLang },
            status: 'executed',
          };

          setLastAction({
            id: auraAction.id,
            name: 'Language Updated',
            description: `Now speaking ${languageService.getLanguageOption(targetLang).name}`,
            timestamp: Date.now(),
            auraAction,
          });
        } else if (name === 'open_website') {
          const siteName = args?.siteName || 'website';
          let url = args?.url || '';
          if (!url) {
            const clean = siteName.toLowerCase().trim();
            const map: Record<string, string> = {
              google: 'https://www.google.com',
              youtube: 'https://www.youtube.com',
              spotify: 'https://open.spotify.com',
              instagram: 'https://www.instagram.com',
              github: 'https://github.com',
              gmail: 'https://mail.google.com',
              chatgpt: 'https://chatgpt.com',
              reddit: 'https://www.reddit.com',
            };
            url =
              map[clean] ||
              (clean.includes('.')
                ? `https://${clean}`
                : `https://www.google.com/search?q=${encodeURIComponent(siteName)}`);
          }
          executedUrl = url;
          window.open(url, '_blank', 'noopener,noreferrer');
          resultMsg = `Successfully opened ${siteName}`;

          auraAction = {
            id: `act_${Date.now()}`,
            type: 'open_website',
            title: `Open ${siteName}`,
            description: url,
            payload: { targetName: siteName, url },
            status: 'executed',
            executedUrl: url,
          };

          setLastAction({
            id: auraAction.id,
            name: `Opened ${siteName}`,
            description: url,
            url,
            timestamp: Date.now(),
            auraAction,
          });
        } else if (name === 'play_music') {
          const query = args?.query || '';
          const platform = (args?.platform || 'spotify').toLowerCase();
          const isYoutube = platform === 'youtube';
          const targetUrl = isYoutube
            ? `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`
            : `https://open.spotify.com/search/${encodeURIComponent(query)}`;

          executedUrl = targetUrl;
          window.open(targetUrl, '_blank', 'noopener,noreferrer');
          resultMsg = `Playing ${query} on ${platform}`;

          auraAction = {
            id: `act_${Date.now()}`,
            type: isYoutube ? 'play_youtube' : 'play_spotify',
            title: isYoutube ? 'YouTube' : 'Spotify',
            description: query,
            payload: { query, url: targetUrl },
            status: 'executed',
            executedUrl: targetUrl,
          };

          setLastAction({
            id: auraAction.id,
            name: `Playing on ${platform.toUpperCase()}`,
            description: `"${query}"`,
            url: targetUrl,
            timestamp: Date.now(),
            auraAction,
          });
        } else if (name === 'search_web') {
          const query = args?.query || '';
          const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
          executedUrl = searchUrl;
          window.open(searchUrl, '_blank', 'noopener,noreferrer');
          resultMsg = `Searched Google for "${query}"`;

          auraAction = {
            id: `act_${Date.now()}`,
            type: 'web_search',
            title: 'Web Search',
            description: query,
            payload: { query, url: searchUrl },
            status: 'executed',
            executedUrl: searchUrl,
          };

          setLastAction({
            id: auraAction.id,
            name: 'Web Search',
            description: `"${query}"`,
            url: searchUrl,
            timestamp: Date.now(),
            auraAction,
          });
        } else if (name === 'send_whatsapp') {
          const recipient = args?.recipient || 'contact';
          const msg = args?.message || '';
          const waUrl = `https://web.whatsapp.com/send?text=${encodeURIComponent(`To ${recipient}: ${msg}`)}`;
          executedUrl = waUrl;
          const trusted = Boolean(settingsRef.current?.trustedActions);

          auraAction = {
            id: `act_${Date.now()}`,
            type: 'send_whatsapp',
            title: `WhatsApp to ${recipient}`,
            description: msg,
            payload: { recipient, message: msg, url: waUrl },
            requiresConfirmation: !trusted,
            status: trusted ? 'executed' : 'pending',
            executedUrl: waUrl,
          };

          if (trusted || !onPendingConfirmationRef.current) {
            window.open(waUrl, '_blank', 'noopener,noreferrer');
            resultMsg = `WhatsApp draft opened for ${recipient}`;
          } else {
            onPendingConfirmationRef.current(auraAction);
            resultMsg = `Prepared WhatsApp draft for ${recipient}. Waiting for user confirmation.`;
          }

          setLastAction({
            id: auraAction.id,
            name: `WhatsApp to ${recipient}`,
            description: `"${msg}"`,
            url: waUrl,
            timestamp: Date.now(),
            auraAction,
          });
        }

        if (auraAction) {
          pendingActionRef.current = auraAction;
        }
      } catch (err: any) {
        resultMsg = `Failed to perform action: ${err?.message || 'unknown error'}`;
      }

      responses.push({
        id,
        name,
        response: { result: resultMsg, url: executedUrl },
      });
    }

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: 'tool_response',
          functionResponses: responses,
        })
      );
    }
  }, []);

  // Connect to Gemini Live session
  const isReadyRef = useRef(false);

  const connect = useCallback(
    async (connectOptions?: { allowWithoutMic?: boolean; skipGreeting?: boolean }): Promise<boolean> => {
      if (status === 'connecting' || status === 'listening' || status === 'speaking') return true;

      setError(null);
      setStatus('connecting');
      isIntentionalDisconnect.current = false;
      isReadyRef.current = false;

      try {
        const streamer = streamerRef.current;
        if (!streamer) {
          setError('Audio system is still initializing. Please try again.');
          setStatus('disconnected');
          return false;
        }

        const micResult = await streamer.startCapture();
        if (!micResult.granted && !connectOptions?.allowWithoutMic) {
          setError(
            micResult.message ||
              'Microphone permission was denied. Please enable mic access in your browser, or use text chat below.'
          );
          setStatus('disconnected');
          return false;
        }

        const activeSettings = settingsRef.current;
        const profile = voiceProfileService.getProfile(activeSettings?.voiceProfileId);
        const voiceName = activeSettings?.geminiVoice || profile.geminiVoice || 'Aoede';
        const lang = activeSettings?.language || 'hi-IN';
        const gender = activeSettings?.preferredGender || profile.gender || 'female';

        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${protocol}//${window.location.host}/live?voiceName=${encodeURIComponent(
          voiceName
        )}&lang=${encodeURIComponent(lang)}&gender=${encodeURIComponent(gender)}`;

        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        streamer.onAudioData = (base64) => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(
              JSON.stringify({
                type: 'audio',
                data: base64,
              })
            );
          }
        };

        ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data);

            if (msg.type === 'ready') {
              isReadyRef.current = true;
              setStatus('listening');
              if (!connectOptions?.skipGreeting && greetingConfigRef.current.enabled) {
                const activeLang = settingsRef.current?.language || 'hi-IN';
                const startupGreeting = greetingService.generateGreeting(
                  greetingConfigRef.current,
                  activeLang
                );
                if (startupGreeting) {
                  ws.send(
                    JSON.stringify({
                      type: 'text',
                      text: `Speak this exact welcome greeting aloud right now: ${startupGreeting}`,
                    })
                  );
                }
              }
            } else if (msg.type === 'input_transcript' && msg.text) {
              pendingUserTranscriptRef.current = pendingUserTranscriptRef.current
                ? `${pendingUserTranscriptRef.current} ${msg.text}`.trim()
                : msg.text.trim();
              setUserLiveTranscript(pendingUserTranscriptRef.current);

              const detectedSwitch = languageService.detectLanguageSwitchCommand(
                pendingUserTranscriptRef.current
              );
              if (detectedSwitch) {
                onLanguageSwitchRef.current?.(detectedSwitch);
              }
            } else if (msg.type === 'transcript' && msg.text) {
              pendingAssistantTranscriptRef.current = pendingAssistantTranscriptRef.current
                ? `${pendingAssistantTranscriptRef.current} ${msg.text}`.trim()
                : msg.text.trim();
              setLiveTranscript(pendingAssistantTranscriptRef.current);
            } else if (msg.type === 'turn_complete') {
              commitTurnIfReady();
            } else if (msg.type === 'audio' && msg.audio) {
              streamer.queueAudioChunk(msg.audio);
            } else if (msg.type === 'interrupted') {
              streamer.interruptPlayback();
              commitTurnIfReady();
              setStatus('listening');
              setLiveTranscript('');
            } else if (msg.type === 'tool_call' && msg.functionCalls) {
              handleToolCalls(msg.functionCalls);
            } else if (msg.type === 'error') {
              setError(msg.error || 'Live session error');
              setStatus('error');
            } else if (msg.type === 'session_closed') {
              isReadyRef.current = false;
              commitTurnIfReady();
              if (!isIntentionalDisconnect.current) {
                setStatus('disconnected');
              }
            }
          } catch {
            // Ignore malformed WS frames
          }
        };

        ws.onerror = () => {
          isReadyRef.current = false;
          setError('Connection to AURA Live failed');
          setStatus('error');
        };

        ws.onclose = () => {
          isReadyRef.current = false;
          commitTurnIfReady();
          streamer.stopCapture();
          streamer.interruptPlayback();
          if (!isIntentionalDisconnect.current) {
            setStatus('disconnected');
          }
        };

        return true;
      } catch (err: any) {
        setError(err?.message || 'Could not start live voice session.');
        setStatus('disconnected');
        streamerRef.current?.stopCapture();
        return false;
      }
    },
    [commitTurnIfReady, handleToolCalls, status]
  );

  const disconnect = useCallback(() => {
    isIntentionalDisconnect.current = true;
    isReadyRef.current = false;
    commitTurnIfReady();
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    if (streamerRef.current) {
      streamerRef.current.stopCapture();
      streamerRef.current.interruptPlayback();
    }
    setStatus('disconnected');
    setError(null);
  }, [commitTurnIfReady]);

  const clearError = useCallback(() => {
    setError(null);
    setStatus((prev) => (prev === 'error' ? 'disconnected' : prev));
  }, []);

  const interruptSpeaking = useCallback(() => {
    streamerRef.current?.interruptPlayback();
    setLiveTranscript('');
    setStatus((prev) => (prev === 'speaking' ? 'listening' : prev));
  }, []);

  const toggleSession = useCallback(() => {
    if (status === 'disconnected' || status === 'error') {
      void connect();
    } else {
      disconnect();
    }
  }, [connect, disconnect, status]);

  const sendVoicePrompt = useCallback(
    async (promptText: string) => {
      if (!promptText.trim()) return;

      if (status === 'disconnected' || status === 'error') {
        const ok = await connect({ allowWithoutMic: true, skipGreeting: true });
        if (!ok) return;
      }

      setLiveTranscript('');
      pendingAssistantTranscriptRef.current = '';
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN && isReadyRef.current) {
        wsRef.current.send(
          JSON.stringify({
            type: 'text',
            text: promptText,
          })
        );
      } else {
        const checkInterval = setInterval(() => {
          if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN && isReadyRef.current) {
            clearInterval(checkInterval);
            wsRef.current.send(
              JSON.stringify({
                type: 'text',
                text: promptText,
              })
            );
          }
        }, 100);
        setTimeout(() => clearInterval(checkInterval), 4000);
      }
    },
    [connect, status]
  );

  const updateGreetingConfig = useCallback((newConfig: StartupGreetingConfig) => {
    setGreetingConfig(newConfig);
    greetingConfigRef.current = newConfig;
    greetingService.saveConfig(newConfig);
  }, []);

  const speakGreeting = useCallback(
    (text?: string) => {
      const activeLang = settingsRef.current?.language || 'hi-IN';
      const toSpeak =
        text || greetingService.generateGreeting(greetingConfigRef.current, activeLang);
      if (!toSpeak) return;
      void sendVoicePrompt(`Speak this exact welcome greeting aloud right now: ${toSpeak}`);
    },
    [sendVoicePrompt]
  );

  return {
    status,
    error,
    inputLevel,
    outputLevel,
    lastAction,
    liveTranscript,
    userLiveTranscript,
    greetingConfig,
    updateGreetingConfig,
    speakGreeting,
    connect,
    disconnect,
    clearError,
    interruptSpeaking,
    toggleSession,
    sendVoicePrompt,
  };
}
