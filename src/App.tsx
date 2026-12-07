/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  Loader2,
  Mic,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  AuraAction,
  AuraSettings,
  ConversationSession,
  MessageItem,
  SupportedLanguage,
  UserPreference,
  VoiceGender,
} from './types/aura';
import { useLiveSession, ExecutedToolAction } from './hooks/useLiveSession';
import { storageService } from './services/storageService';
import { voiceProfileService } from './services/voiceProfileService';
import { languageService } from './services/languageService';
import { conversationHistoryService } from './services/conversationHistoryService';
import { auraService } from './services/auraService';
import { speechSynthesisService } from './services/speechSynthesisService';
import { greetingService } from './services/greetingService';
import { CosmicOrbits } from './components/CosmicOrbits';
import { NeonTopBar } from './components/NeonTopBar';
import { NeonAuraCapsule } from './components/NeonAuraCapsule';
import { NeonStatusIndicator } from './components/NeonStatusIndicator';
import { NeonActionToast } from './components/NeonActionToast';
import { GreetingSettingsModal } from './components/GreetingSettingsModal';
import { VoiceSwitchPopup } from './components/VoiceSwitchPopup';
import { ChatHistorySidebar } from './components/ChatHistorySidebar';
import { SettingsModal, SettingsTab } from './components/SettingsModal';
import { TextCommandInput } from './components/TextCommandInput';
import { ActionCard } from './components/ActionCard';
import { ActionConfirmationModal } from './components/ActionConfirmationModal';

export default function App() {
  const [settings, setSettings] = useState<AuraSettings>(() => storageService.getSettings());
  const [memory, setMemory] = useState<UserPreference[]>(() => storageService.getMemory());
  const [isMuted, setIsMuted] = useState(false);

  // Conversation & 48h History state
  const [sessions, setSessions] = useState<ConversationSession[]>([]);
  const [activeSession, setActiveSession] = useState<ConversationSession>(() =>
    conversationHistoryService.createNewConversation(storageService.getSettings().language)
  );
  const activeSessionRef = useRef<ConversationSession>(activeSession);
  const settingsRef = useRef<AuraSettings>(settings);

  useEffect(() => {
    activeSessionRef.current = activeSession;
  }, [activeSession]);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  // UI overlays & modals
  const [isVoicePopupOpen, setIsVoicePopupOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsInitialTab, setSettingsInitialTab] = useState<SettingsTab>('voice');
  const [isGreetingSettingsOpen, setIsGreetingSettingsOpen] = useState(false);

  // Text command & TTS dual-response state
  const [isProcessingText, setIsProcessingText] = useState(false);
  const [textError, setTextError] = useState<string | null>(null);
  const [isTtsSpeaking, setIsTtsSpeaking] = useState(false);
  const [ttsLevel, setTtsLevel] = useState(0);
  const [currentToastAction, setCurrentToastAction] = useState<ExecutedToolAction | null>(null);
  const [pendingConfirmationAction, setPendingConfirmationAction] = useState<AuraAction | null>(
    null
  );

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Load 48-hour conversation history on startup (auto-pruning expired ones)
  useEffect(() => {
    conversationHistoryService.loadHistory().then((loaded) => {
      setSessions(loaded);
    });
  }, []);

  // Re-prune expired conversations whenever history sidebar opens
  useEffect(() => {
    if (isHistoryOpen) {
      conversationHistoryService.loadHistory().then((loaded) => {
        setSessions(loaded);
      });
    }
  }, [isHistoryOpen]);

  // Auto-scroll conversation area
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession.messages.length, isProcessingText]);

  const handleSaveSettings = useCallback((nextSettings: AuraSettings) => {
    setSettings(nextSettings);
    settingsRef.current = nextSettings;
    storageService.saveSettings(nextSettings);
  }, []);

  const handleLanguageSwitch = useCallback(
    (nextLang: SupportedLanguage) => {
      const updated: AuraSettings = {
        ...settingsRef.current,
        language: nextLang,
      };
      handleSaveSettings(updated);
      setActiveSession((prev) => ({
        ...prev,
        language: nextLang,
      }));
    },
    [handleSaveSettings]
  );

  const handleQuickGenderSwitch = useCallback(
    (gender: VoiceGender) => {
      const current = settingsRef.current;
      const targetProfileId =
        gender === 'male' ? current.lastMaleProfileId : current.lastFemaleProfileId;
      const profile =
        voiceProfileService.getProfile(targetProfileId) ||
        voiceProfileService.getDefaultProfileForGender(gender);

      const resolvedProfile =
        profile.gender === gender ? profile : voiceProfileService.getDefaultProfileForGender(gender);

      const updated: AuraSettings = {
        ...current,
        preferredGender: gender,
        voiceProfileId: resolvedProfile.id,
        geminiVoice: resolvedProfile.geminiVoice,
        lastMaleProfileId: gender === 'male' ? resolvedProfile.id : current.lastMaleProfileId,
        lastFemaleProfileId: gender === 'female' ? resolvedProfile.id : current.lastFemaleProfileId,
      };

      handleSaveSettings(updated);
    },
    [handleSaveSettings]
  );

  const appendMessagesToActiveSession = useCallback(
    async (newMessages: MessageItem[], languageOverride?: SupportedLanguage) => {
      const baseSession = activeSessionRef.current;
      const { updatedSession, allSessions } = await conversationHistoryService.appendMessages(
        baseSession,
        newMessages,
        languageOverride || settingsRef.current.language
      );
      activeSessionRef.current = updatedSession;
      setActiveSession(updatedSession);
      setSessions(allSessions);
    },
    []
  );

  const showActionToast = useCallback((action: AuraAction) => {
    const toast: ExecutedToolAction = {
      id: action.id,
      name: action.title,
      description: action.description,
      url: action.executedUrl,
      timestamp: Date.now(),
      auraAction: action,
    };
    setCurrentToastAction(toast);
  }, []);

  // Gemini Live voice-to-voice hook
  const {
    status,
    error: liveError,
    inputLevel,
    outputLevel,
    lastAction,
    liveTranscript,
    userLiveTranscript,
    greetingConfig,
    updateGreetingConfig,
    connect,
    disconnect,
    clearError,
    interruptSpeaking,
    toggleSession,
    sendVoicePrompt,
  } = useLiveSession({
    settings,
    isOutputMuted: isMuted,
    onLanguageSwitch: handleLanguageSwitch,
    onPendingConfirmation: (action) => setPendingConfirmationAction(action),
    onTurnCommitted: ({ userText, assistantText, action }) => {
      const items: MessageItem[] = [];
      const now = Date.now();
      if (userText) {
        items.push({
          id: `msg_u_${now}`,
          role: 'user',
          content: userText,
          timestamp: now,
          inputMethod: 'voice',
        });
      }
      if (assistantText) {
        items.push({
          id: `msg_a_${now + 1}`,
          role: 'assistant',
          content: assistantText,
          spokenText: assistantText,
          timestamp: now + 1,
          inputMethod: 'voice',
          action,
        });
      }
      if (items.length > 0) {
        appendMessagesToActiveSession(items);
      }
    },
  });

  // Display toast when Live executes a tool
  useEffect(() => {
    if (lastAction) {
      setCurrentToastAction(lastAction);
      const timer = setTimeout(() => {
        setCurrentToastAction(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [lastAction]);

  // Speak helper for Dual Response System (Text + Voice)
  const speakResponse = useCallback(
    async (text: string, overrideLang?: SupportedLanguage) => {
      if (isMuted || !settingsRef.current.autoSpeak || !text.trim()) return;
      await speechSynthesisService.speakForced(
        text,
        settingsRef.current,
        {
          onStart: () => setIsTtsSpeaking(true),
          onEnd: () => {
            setIsTtsSpeaking(false);
            setTtsLevel(0);
          },
          onLevel: (lvl) => setTtsLevel(lvl),
          onError: () => {
            setIsTtsSpeaking(false);
            setTtsLevel(0);
          },
        },
        overrideLang
      );
    },
    [isMuted]
  );

  const handleStopSpeaking = useCallback(() => {
    speechSynthesisService.stop({
      onEnd: () => setIsTtsSpeaking(false),
      onLevel: (lvl) => setTtsLevel(lvl),
    });
    setIsTtsSpeaking(false);
    setTtsLevel(0);
    if (status === 'speaking') {
      interruptSpeaking();
    }
  }, [interruptSpeaking, status]);

  // Unified Text Command Handler (uses same intelligence, actions, memory & voice output)
  const handleSendTextCommand = useCallback(
    async (text: string) => {
      setTextError(null);
      setIsProcessingText(true);

      const userMsg: MessageItem = {
        id: `msg_u_${Date.now()}`,
        role: 'user',
        content: text,
        timestamp: Date.now(),
        inputMethod: 'text',
      };

      const prevMessages = activeSessionRef.current.messages;
      await appendMessagesToActiveSession([userMsg]);

      try {
        // Check if text is an explicit language switch locally too for instant responsiveness
        const localSwitch = languageService.detectLanguageSwitchCommand(text);

        const res = await auraService.processQuery(
          text,
          prevMessages,
          settingsRef.current,
          memory
        );

        const nextLang = res.switchedLanguage || localSwitch;
        if (nextLang) {
          handleLanguageSwitch(nextLang);
        }

        // Handle memory / reminder / safe execution actions
        let finalAction = res.action;
        if (finalAction) {
          if (finalAction.type === 'remember_preference') {
            const k = finalAction.payload.preferenceKey;
            const v = finalAction.payload.preferenceValue;
            if (k && v) {
              setMemory(storageService.addPreference(k, v));
            }
          } else if (finalAction.type === 'forget_preference') {
            const k = finalAction.payload.preferenceKey;
            if (k) {
              setMemory(storageService.removePreference(k));
            }
          } else if (finalAction.type === 'create_reminder') {
            const title = finalAction.payload.title || text;
            storageService.addReminder(title, finalAction.payload.reminderTime);
          } else if (finalAction.type === 'send_whatsapp') {
            if (finalAction.requiresConfirmation && !settingsRef.current.trustedActions) {
              setPendingConfirmationAction(finalAction);
            } else {
              auraService.executeSafeAction(finalAction);
            }
          } else if (
            finalAction.type === 'play_youtube' ||
            finalAction.type === 'play_spotify' ||
            finalAction.type === 'open_website'
          ) {
            auraService.executeSafeAction(finalAction);
          }

          showActionToast(finalAction);
        }

        const assistantMsg: MessageItem = {
          id: `msg_a_${Date.now() + 1}`,
          role: 'assistant',
          content: res.displayText,
          spokenText: res.spokenResponse,
          timestamp: Date.now() + 1,
          inputMethod: 'text',
          action: finalAction,
          sources: res.sources,
        };

        await appendMessagesToActiveSession([assistantMsg], nextLang || undefined);

        // Dual Response: Speak response aloud in selected voice profile (unless muted/disabled)
        const speechLang = nextLang || settingsRef.current.language;
        await speakResponse(res.spokenResponse || res.displayText, speechLang);
      } catch (err: any) {
        setTextError(err?.message || 'Could not process your request right now.');
      } finally {
        setIsProcessingText(false);
      }
    },
    [appendMessagesToActiveSession, handleLanguageSwitch, memory, showActionToast, speakResponse]
  );

  // Repeat last assistant response
  const lastAssistantMessage = [...activeSession.messages]
    .reverse()
    .find((m) => m.role === 'assistant');

  const handleRepeatLast = useCallback(() => {
    if (!lastAssistantMessage) return;
    speechSynthesisService.speakForced(
      lastAssistantMessage.spokenText || lastAssistantMessage.content,
      settingsRef.current,
      {
        onStart: () => setIsTtsSpeaking(true),
        onEnd: () => {
          setIsTtsSpeaking(false);
          setTtsLevel(0);
        },
        onLevel: (lvl) => setTtsLevel(lvl),
      }
    );
  }, [lastAssistantMessage]);

  const handleStartNewChat = useCallback(() => {
    handleStopSpeaking();
    const fresh = conversationHistoryService.createNewConversation(settingsRef.current.language);
    activeSessionRef.current = fresh;
    setActiveSession(fresh);
    setTextError(null);
  }, [handleStopSpeaking]);

  const handleSelectHistorySession = useCallback(
    (session: ConversationSession) => {
      handleStopSpeaking();
      activeSessionRef.current = session;
      setActiveSession(session);
      setTextError(null);
    },
    [handleStopSpeaking]
  );

  const handleDeleteHistorySession = useCallback(async (id: string) => {
    const updated = await conversationHistoryService.deleteConversation(id);
    setSessions(updated);
    if (activeSessionRef.current.id === id) {
      const fresh = conversationHistoryService.createNewConversation(settingsRef.current.language);
      activeSessionRef.current = fresh;
      setActiveSession(fresh);
    }
  }, []);

  const handleClearAllHistory = useCallback(async () => {
    const cleared = await conversationHistoryService.clearAll();
    setSessions(cleared);
    const fresh = conversationHistoryService.createNewConversation(settingsRef.current.language);
    activeSessionRef.current = fresh;
    setActiveSession(fresh);
  }, []);

  const handleConfirmWhatsApp = useCallback(
    (confirmedAction: AuraAction) => {
      setActiveSession((prev) => {
        const updatedMsgs = prev.messages.map((m) =>
          m.action?.id === confirmedAction.id ? { ...m, action: confirmedAction } : m
        );
        const updated = { ...prev, messages: updatedMsgs, updatedAt: Date.now() };
        conversationHistoryService.saveOrUpdateConversation(updated).then(setSessions);
        return updated;
      });
      showActionToast(confirmedAction);
    },
    [showActionToast]
  );

  const handleCancelWhatsApp = useCallback((actionToCancel: AuraAction) => {
    const cancelled: AuraAction = { ...actionToCancel, status: 'cancelled' };
    setActiveSession((prev) => {
      const updatedMsgs = prev.messages.map((m) =>
        m.action?.id === cancelled.id ? { ...m, action: cancelled } : m
      );
      const updated = { ...prev, messages: updatedMsgs, updatedAt: Date.now() };
      conversationHistoryService.saveOrUpdateConversation(updated).then(setSessions);
      return updated;
    });
  }, []);

  const activeLevel = isTtsSpeaking
    ? ttsLevel
    : status === 'speaking'
    ? outputLevel
    : inputLevel;

  const visualStatus = isTtsSpeaking ? 'speaking' : status;
  const hasMessages = activeSession.messages.length > 0;
  const combinedError = liveError || textError;

  const starterChips =
    settings.language === 'en-US'
      ? [
          'Who created you?',
          'Play relaxing music on Spotify',
          'Open YouTube',
          'Switch to Hindi',
          'What is the latest tech news?',
        ]
      : settings.language === 'mr-IN'
      ? [
          'तुला कोणी बनवलं?',
          'Spotify वर गाणं लाव',
          'YouTube उघड',
          'Switch to English',
        ]
      : [
          'नमस्ते ऑरा, आज क्या प्लान है?',
          'तुम्हें किसने बनाया है?',
          'Spotify पर सुकून वाला गाना चलाओ',
          'YouTube खोलो',
          'Switch to English',
        ];

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black text-slate-100 flex flex-col justify-between select-none font-['Plus_Jakarta_Sans',sans-serif]">
      {/* 1. Background Cosmic Dotted Orbits */}
      <CosmicOrbits
        activeLevel={activeLevel}
        isLive={status === 'listening' || status === 'speaking' || isTtsSpeaking}
      />

      {/* 2. Top Navigation Bar + Quick Male/Female Voice Switch Popup */}
      <NeonTopBar
        onOpenHistory={() => {
          setIsVoicePopupOpen(false);
          setIsHistoryOpen(true);
        }}
        onToggleVoicePopup={() => setIsVoicePopupOpen((prev) => !prev)}
        onOpenSettings={(tab = 'voice') => {
          setIsVoicePopupOpen(false);
          setSettingsInitialTab(tab);
          setIsSettingsOpen(true);
        }}
        isVoicePopupOpen={isVoicePopupOpen}
        preferredGender={settings.preferredGender}
        language={settings.language}
        isMuted={isMuted || !settings.autoSpeak}
        onToggleMute={() => {
          const nextMuted = !isMuted;
          setIsMuted(nextMuted);
          if (nextMuted) {
            handleStopSpeaking();
          }
        }}
      />

      <VoiceSwitchPopup
        isOpen={isVoicePopupOpen}
        onClose={() => setIsVoicePopupOpen(false)}
        settings={settings}
        onSwitchGender={handleQuickGenderSwitch}
        onOpenVoiceSettings={() => {
          setSettingsInitialTab('voice');
          setIsSettingsOpen(true);
        }}
        onOpenGreetingSettings={() => setIsGreetingSettingsOpen(true)}
      />

      {/* 3. Main Stage */}
      <main className="relative flex-1 min-h-0 flex flex-col items-center justify-center w-full max-w-5xl mx-auto px-4 z-10">
        {/* Error Banner */}
        {combinedError && (
          <aside
            aria-label="Status Alert"
            className="mb-3 px-4 py-2 rounded-xl bg-rose-950/75 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2 shadow-[0_0_15px_rgba(244,63,94,0.3)] backdrop-blur-md animate-in fade-in z-30"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{combinedError}</span>
            {liveError && (
              <button
                type="button"
                onClick={() => void connect()}
                className="ml-2 underline font-semibold hover:text-white cursor-pointer"
              >
                Retry
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setTextError(null);
                if (liveError) clearError();
              }}
              className="ml-2 underline font-semibold hover:text-white cursor-pointer"
            >
              Dismiss
            </button>
          </aside>
        )}

        {/* Central Neon AURA Capsule (Compact seamlessly when conversation feed grows) */}
        <div
          className={`transition-all duration-300 flex flex-col items-center ${
            hasMessages ? 'scale-[0.72] sm:scale-[0.78] -my-3 sm:-my-2' : 'my-2'
          }`}
        >
          <NeonAuraCapsule
            status={visualStatus}
            audioLevel={activeLevel}
            onClick={toggleSession}
          />
        </div>

        {/* Right Floating Status Dot */}
        <NeonStatusIndicator status={visualStatus} />

        {/* Live Audio Subtitles */}
        {(userLiveTranscript || liveTranscript) && (
          <div className="mb-2 flex flex-col items-center gap-1.5 max-w-xl w-full">
            {userLiveTranscript && (
              <div className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-slate-300 text-xs backdrop-blur-md">
                You: "{userLiveTranscript}"
              </div>
            )}
            {liveTranscript && (
              <div className="px-4 py-2 rounded-2xl bg-slate-950/85 border border-blue-400/40 text-blue-200 text-xs sm:text-sm shadow-[0_0_20px_rgba(59,130,246,0.3)] backdrop-blur-md text-center font-medium italic">
                "{liveTranscript}"
              </div>
            )}
          </div>
        )}

        {/* Dual Response Conversation Display Area */}
        {hasMessages ? (
          <section
            aria-label="Conversation Responses"
            className="w-full max-w-2xl flex-1 min-h-0 overflow-y-auto px-1 sm:px-2 py-2 space-y-3 select-text"
          >
            {activeSession.messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] sm:max-w-[82%] rounded-2xl px-4 py-3 backdrop-blur-xl border text-xs sm:text-sm leading-relaxed shadow-lg ${
                      isUser
                        ? 'bg-blue-600/20 border-blue-400/35 text-slate-100 rounded-br-sm'
                        : 'bg-slate-950/80 border-cyan-400/25 text-slate-100 rounded-bl-sm shadow-[0_0_20px_rgba(37,99,235,0.15)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-1">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-cyan-300/90 flex items-center gap-1">
                        {isUser ? (
                          <>
                            {msg.inputMethod === 'voice' && <Mic className="w-2.5 h-2.5" />}
                            <span>You</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-2.5 h-2.5" />
                            <span>AURA</span>
                          </>
                        )}
                      </span>

                      {!isUser && (
                        <button
                          type="button"
                          onClick={() =>
                            speechSynthesisService.speakForced(
                              msg.spokenText || msg.content,
                              settingsRef.current,
                              {
                                onStart: () => setIsTtsSpeaking(true),
                                onEnd: () => {
                                  setIsTtsSpeaking(false);
                                  setTtsLevel(0);
                                },
                                onLevel: (lvl) => setTtsLevel(lvl),
                              }
                            )
                          }
                          className="p-1 rounded-md text-slate-400 hover:text-cyan-300 hover:bg-white/10 transition-colors cursor-pointer"
                          title="Speak this response again"
                        >
                          <Volume2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    <p className="whitespace-pre-wrap">{msg.content}</p>

                    {/* Action Card (YouTube, Spotify, WhatsApp, Website, Reminder, Memory) */}
                    {msg.action && (
                      <ActionCard
                        action={msg.action}
                        onConfirmWhatsApp={(act) => setPendingConfirmationAction(act)}
                        onEditWhatsApp={(act) => setPendingConfirmationAction(act)}
                        onCancelWhatsApp={handleCancelWhatsApp}
                      />
                    )}

                    {/* Web Search Grounding Sources */}
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex flex-wrap gap-1.5">
                        {msg.sources.map((src, idx) => (
                          <a
                            key={`${src.url}_${idx}`}
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-500/15 hover:bg-blue-500/25 border border-blue-400/25 text-[10px] text-blue-200 transition-colors max-w-[200px] truncate"
                          >
                            <span className="truncate">{src.title}</span>
                            <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isProcessingText && (
              <div className="flex items-start">
                <div className="px-4 py-2.5 rounded-2xl rounded-bl-sm bg-slate-950/80 border border-cyan-400/25 text-xs text-cyan-200 flex items-center gap-2 backdrop-blur-xl">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                  <span>AURA is thinking...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </section>
        ) : (
          /* Starter Prompts when fresh session */
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 max-w-xl px-2 animate-in fade-in duration-300">
            {starterChips.map((starter) => (
              <button
                key={starter}
                type="button"
                onClick={() => handleSendTextCommand(starter)}
                className="px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 hover:border-blue-400/40 text-[11px] text-slate-300 hover:text-white transition-all duration-200 cursor-pointer shadow-[0_0_10px_rgba(0,0,0,0.5)] active:scale-95 flex items-center gap-1.5"
              >
                <Sparkles className="w-3 h-3 text-blue-300" />
                <span>{starter}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                const sample = greetingService.generateGreeting(greetingConfig, settings.language);
                if (status === 'listening' || status === 'speaking') {
                  sendVoicePrompt(`Speak this greeting: ${sample}`);
                } else {
                  speakResponse(sample, settings.language);
                }
              }}
              className="px-3.5 py-1.5 rounded-full bg-blue-500/15 hover:bg-blue-500/25 border border-blue-400/30 text-[11px] text-blue-200 hover:text-white transition-all duration-200 cursor-pointer active:scale-95 flex items-center gap-1.5"
            >
              <Volume2 className="w-3 h-3 text-cyan-300" />
              <span>Preview Greeting</span>
            </button>
          </div>
        )}
      </main>

      {/* 4. Bottom Text Command Input + Voice Mic & Playback Controls */}
      <TextCommandInput
        onSendText={handleSendTextCommand}
        isProcessingText={isProcessingText}
        liveStatus={status}
        onToggleVoice={toggleSession}
        isVoiceSpeaking={isTtsSpeaking || status === 'speaking'}
        onStopSpeaking={handleStopSpeaking}
        canRepeat={Boolean(lastAssistantMessage)}
        onRepeatLast={handleRepeatLast}
        isVoiceOutputEnabled={!isMuted && settings.autoSpeak}
        onToggleVoiceOutput={() => {
          if (isMuted) {
            setIsMuted(false);
            if (!settings.autoSpeak) {
              handleSaveSettings({ ...settings, autoSpeak: true });
            }
          } else {
            const nextAuto = !settings.autoSpeak;
            handleSaveSettings({ ...settings, autoSpeak: nextAuto });
            if (!nextAuto) handleStopSpeaking();
          }
        }}
      />

      {/* 5. Tool Action Toast */}
      <NeonActionToast
        action={currentToastAction}
        onDismiss={() => setCurrentToastAction(null)}
      />

      {/* 6. 48-Hour Chat History Sidebar */}
      <ChatHistorySidebar
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        sessions={sessions}
        activeSessionId={activeSession.id}
        onSelectSession={handleSelectHistorySession}
        onNewChat={handleStartNewChat}
        onDeleteSession={handleDeleteHistorySession}
        onClearAll={handleClearAllHistory}
      />

      {/* 7. Unified Settings Modal (Voice Profiles, Language, Speed/Volume, Memory, Integrations) */}
      <SettingsModal
        isOpen={isSettingsOpen}
        initialTab={settingsInitialTab}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSaveSettings={handleSaveSettings}
        memory={memory}
        onAddMemory={(k, v) => setMemory(storageService.addPreference(k, v))}
        onRemoveMemory={(k) => setMemory(storageService.removePreference(k))}
        onClearHistory={handleClearAllHistory}
        onOpenGreetingSettings={() => setIsGreetingSettingsOpen(true)}
      />

      {/* 8. Startup Greeting Settings Modal */}
      <GreetingSettingsModal
        isOpen={isGreetingSettingsOpen}
        onClose={() => setIsGreetingSettingsOpen(false)}
        config={greetingConfig}
        language={settings.language}
        onSaveConfig={updateGreetingConfig}
        onPreviewSpeech={(text) => speakResponse(text, settings.language)}
      />

      {/* 9. WhatsApp Action Confirmation Modal */}
      <ActionConfirmationModal
        action={pendingConfirmationAction}
        isOpen={Boolean(pendingConfirmationAction)}
        onClose={() => setPendingConfirmationAction(null)}
        onConfirmed={handleConfirmWhatsApp}
      />
    </div>
  );
}
