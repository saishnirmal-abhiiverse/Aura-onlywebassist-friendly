import { SupportedLanguage } from '../types/aura';

export interface LanguageOption {
  id: SupportedLanguage;
  name: string;
  nativeName: string;
  bcp47: string;
  shortCode: string;
  sampleGreeting: string;
  voiceSwitchConfirmation: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  {
    id: 'hi-IN',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    bcp47: 'hi-IN',
    shortCode: 'HI',
    sampleGreeting: 'नमस्ते! मैं ऑरा हूँ। बताइए, आज मैं आपकी क्या मदद कर सकती हूँ?',
    voiceSwitchConfirmation: 'ठीक है! अब से मैं आपसे हिंदी में बात करूँगी।',
  },
  {
    id: 'en-US',
    name: 'English',
    nativeName: 'English',
    bcp47: 'en-US',
    shortCode: 'EN',
    sampleGreeting: "Hey there! I'm AURA. Tell me, what are we getting into today?",
    voiceSwitchConfirmation: "Sure! I'll speak in English from now on.",
  },
  {
    id: 'mr-IN',
    name: 'Marathi',
    nativeName: 'मराठी',
    bcp47: 'mr-IN',
    shortCode: 'MR',
    sampleGreeting: 'नमस्कार! मी ऑरा आहे. सांगा, आज मी तुमची काय मदत करू?',
    voiceSwitchConfirmation: 'नक्कीच! आतापासून मी तुमच्याशी मराठीत बोलेन.',
  },
  {
    id: 'hinglish',
    name: 'Hinglish',
    nativeName: 'Hinglish',
    bcp47: 'hi-IN',
    shortCode: 'HI-EN',
    sampleGreeting: "Hey! Main AURA hoon. Batao, aaj kya plan hai?",
    voiceSwitchConfirmation: 'Done! Ab se hum casual Hinglish mein baat karenge.',
  },
  {
    id: 'gu-IN',
    name: 'Gujarati',
    nativeName: 'ગુજરાતી',
    bcp47: 'gu-IN',
    shortCode: 'GU',
    sampleGreeting: 'નમસ્તે! હું ઓરા છું. કહો, આજે હું તમારી શું મદદ કરી શકું?',
    voiceSwitchConfirmation: 'ચોક્કસ! હવેથી હું તમારી સાથે ગુજરાતીમાં વાત કરીશ.',
  },
  {
    id: 'bn-IN',
    name: 'Bengali',
    nativeName: 'বাংলা',
    bcp47: 'bn-IN',
    shortCode: 'BN',
    sampleGreeting: 'নমস্কার! আমি অরা। বলুন, আজ আপনাকে কীভাবে সাহায্য করতে পারি?',
    voiceSwitchConfirmation: 'নিশ্চয়ই! এখন থেকে আমি আপনার সাথে বাংলায় কথা বলব।',
  },
  {
    id: 'ta-IN',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    bcp47: 'ta-IN',
    shortCode: 'TA',
    sampleGreeting: 'வணக்கம்! நான் ஆரா. இன்று நான் உங்களுக்கு என்ன உதவி செய்யட்டும்?',
    voiceSwitchConfirmation: 'சரி! இனி நான் உங்களுடன் தமிழில் பேசுவேன்.',
  },
  {
    id: 'te-IN',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    bcp47: 'te-IN',
    shortCode: 'TE',
    sampleGreeting: 'నమస్కారం! నేను ఆరా. ఈరోజు నేను మీకు ఎలా సహాయం చేయగలను?',
    voiceSwitchConfirmation: 'సరే! ఇప్పటి నుండి నేను మీతో తెలుగులో మాట్లాడతాను.',
  },
  {
    id: 'kn-IN',
    name: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    bcp47: 'kn-IN',
    shortCode: 'KN',
    sampleGreeting: 'ನಮಸ್ಕಾರ! ನಾನು ಆರ. ಇಂದು ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?',
    voiceSwitchConfirmation: 'ಖಂಡಿತ! ಇಂದಿನಿಂದ ನಾನು ನಿಮ್ಮೊಂದಿಗೆ ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡುತ್ತೇನೆ.',
  },
  {
    id: 'ml-IN',
    name: 'Malayalam',
    nativeName: 'മലയാളം',
    bcp47: 'ml-IN',
    shortCode: 'ML',
    sampleGreeting: 'നമസ്കാരം! ഞാൻ ഓറ. ഇന്ന് ഞാൻ നിങ്ങളെ എങ്ങനെ സഹായിക്കണം?',
    voiceSwitchConfirmation: 'തീർച്ചയായും! ഇനി മുതൽ ഞാൻ മലയാളത്തിൽ സംസാരിക്കാം.',
  },
  {
    id: 'pa-IN',
    name: 'Punjabi',
    nativeName: 'ਪੰਜਾਬੀ',
    bcp47: 'pa-IN',
    shortCode: 'PA',
    sampleGreeting: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਔਰਾ ਹਾਂ। ਦੱਸੋ, ਅੱਜ ਮੈਂ ਤੁਹਾਡੀ ਕੀ ਮਦਦ ਕਰ ਸਕਦੀ ਹਾਂ?',
    voiceSwitchConfirmation: 'ਬਿਲਕੁਲ! ਹੁਣ ਤੋਂ ਮੈਂ ਤੁਹਾਡੇ ਨਾਲ ਪੰਜਾਬੀ ਵਿੱਚ ਗੱਲ ਕਰਾਂਗੀ।',
  },
  {
    id: 'auto',
    name: 'Auto-Detect',
    nativeName: 'Auto',
    bcp47: 'hi-IN',
    shortCode: 'AUTO',
    sampleGreeting: 'नमस्ते! मैं ऑरा हूँ। आप किसी भी भाषा में बात कर सकते हैं।',
    voiceSwitchConfirmation: 'Got it! Auto-detect is enabled—I will match whichever language you speak.',
  },
];

const LANGUAGE_ALIASES: Array<{ lang: SupportedLanguage; patterns: RegExp[] }> = [
  {
    lang: 'hinglish',
    patterns: [
      /\bhinglish\b/i,
      /हिंग्लिश/i,
    ],
  },
  {
    lang: 'hi-IN',
    patterns: [
      /\bhindi\b/i,
      /हिंदी|हिन्दी/i,
      /hindi\s+me(?:in)?\s+baat/i,
    ],
  },
  {
    lang: 'mr-IN',
    patterns: [
      /\bmarathi\b/i,
      /मराठी|मराठीत|मराठीमध्ये/i,
    ],
  },
  {
    lang: 'en-US',
    patterns: [
      /\benglish\b/i,
      /इंग्लिश|अंग्रेजी|अंग्रेज़ी/i,
    ],
  },
  {
    lang: 'gu-IN',
    patterns: [/\bgujarati\b/i, /ગુજરાતી|गुजराती/i],
  },
  {
    lang: 'bn-IN',
    patterns: [/\bbengali\b|\bbangla\b/i, /বাংলা|बंगाली/i],
  },
  {
    lang: 'ta-IN',
    patterns: [/\btamil\b/i, /தமிழ்|तमिल/i],
  },
  {
    lang: 'te-IN',
    patterns: [/\btelugu\b/i, /తెలుగు|तेलुगु/i],
  },
  {
    lang: 'kn-IN',
    patterns: [/\bkannada\b/i, /ಕನ್ನಡ|कन्नड़/i],
  },
  {
    lang: 'ml-IN',
    patterns: [/\bmalayalam\b/i, /മലയാളം|मलयालम/i],
  },
  {
    lang: 'pa-IN',
    patterns: [/\bpunjabi\b/i, /ਪੰਜਾਬੀ|पंजाबी/i],
  },
];

const SWITCH_INTENT_PATTERN =
  /(switch|change|speak|talk|reply|respond|communicate|bol|bolo|baat\s*kar|बोल|बोलो|बात\s*कर|सांग|बोला|मदत|from\s*now\s*on|in\s+[a-z]+|में\s+बात|मध्ये\s+बोल)/i;

export const languageService = {
  getLanguageOption(lang: SupportedLanguage): LanguageOption {
    return SUPPORTED_LANGUAGES.find((l) => l.id === lang) || SUPPORTED_LANGUAGES[0];
  },

  getSpeechRecognitionCode(lang: SupportedLanguage): string {
    if (lang === 'auto') return 'hi-IN';
    return this.getLanguageOption(lang).bcp47;
  },

  getTtsLanguageCode(lang: SupportedLanguage): string {
    if (lang === 'auto' || lang === 'hinglish') return 'hi-IN';
    return this.getLanguageOption(lang).bcp47;
  },

  /**
   * Detects explicit voice/text language switching requests such as:
   * - "अब मुझसे हिंदी में बात करो।"
   * - "Switch to English."
   * - "आता माझ्याशी मराठीत बोल."
   * - "Talk to me in Hinglish."
   * - "From now on, speak in Marathi."
   */
  detectLanguageSwitchCommand(text: string): SupportedLanguage | null {
    const trimmed = text.trim();
    if (!trimmed) return null;

    const hasSwitchIntent =
      SWITCH_INTENT_PATTERN.test(trimmed) ||
      /^(hindi|english|marathi|hinglish|gujarati|bengali|tamil|telugu|kannada|malayalam|punjabi)$/i.test(trimmed);

    if (!hasSwitchIntent) return null;

    for (const entry of LANGUAGE_ALIASES) {
      if (entry.patterns.some((re) => re.test(trimmed))) {
        return entry.lang;
      }
    }

    return null;
  },

  /**
   * Lightweight script/language heuristic for auto-detection
   */
  detectTextLanguageHint(text: string): SupportedLanguage | null {
    if (/[\u0A80-\u0AFF]/.test(text)) return 'gu-IN';
    if (/[\u0980-\u09FF]/.test(text)) return 'bn-IN';
    if (/[\u0B80-\u0BFF]/.test(text)) return 'ta-IN';
    if (/[\u0C00-\u0C7F]/.test(text)) return 'te-IN';
    if (/[\u0C80-\u0CFF]/.test(text)) return 'kn-IN';
    if (/[\u0D00-\u0D7F]/.test(text)) return 'ml-IN';
    if (/[\u0A00-\u0A7F]/.test(text)) return 'pa-IN';
    if (/[\u0900-\u097F]/.test(text)) {
      // Distinguish Marathi vs Hindi keywords in Devanagari
      if (/(माझ्याशी|तुझं|तुला|मी|काय|आहे|करा|मराठी|नाही|सांग|बनवलं)/.test(text)) {
        return 'mr-IN';
      }
      return 'hi-IN';
    }
    return null;
  },
};
