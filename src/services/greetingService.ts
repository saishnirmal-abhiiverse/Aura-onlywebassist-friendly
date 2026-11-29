import { StartupGreetingConfig, SupportedLanguage } from '../types/aura';
import { languageService } from './languageService';

const GREETING_STORAGE_KEY = 'aura_startup_greeting_v1';

export const DEFAULT_GREETING_CONFIG: StartupGreetingConfig = {
  enabled: true,
  mode: 'time_aware',
  customMessage: 'नमस्ते! मैं ऑरा हूँ। बताओ, आज क्या प्लान है?',
};

export const TIME_AWARE_GREETINGS_HI = {
  morning: [
    'गुड मॉर्निंग! उम्मीद है दिन शानदार शुरू हुआ होगा। बताइए, आज क्या मदद करूँ?',
    'सुप्रभात! मैं ऑरा हूँ। चलो आज का दिन बढ़िया बनाते हैं, क्या प्लान है?',
    'गुड मॉर्निंग दोस्त! चाय-कॉफी हो गई? बताओ, आज किस काम से शुरुआत करें?',
  ],
  afternoon: [
    'नमस्ते! दोपहर कैसी चल रही है? बताइए, मैं आपकी क्या मदद कर सकती हूँ?',
    'गुड आफ्टरनून! मैं ऑरा हूँ। काम से थोड़ा ब्रेक लेना है या कुछ सर्च करना है?',
    'हेल्लो! दिन बढ़िया जा रहा है ना? बोलिए, आज क्या सुनना या जानना है?',
  ],
  evening: [
    'गुड इवनिंग! शाम हो गई है, थोड़ा रिलैक्स करें? बताइए क्या गाना बजाऊँ या किस बारे में बात करें?',
    'नमस्ते! दिन भर के काम के बाद अब थोड़ा आराम। बताइए, ऑरा आपकी क्या मदद करे?',
    'शुभ संध्या! मैं ऑरा तैयार हूँ। चलो बताओ, आज शाम का क्या मूड है?',
  ],
  night: [
    'अरे वाह, अभी तक जाग रहे हो? बताओ, ऑरा तुम्हारी क्या मदद करे?',
    'गुड नाइट की तैयारी या कोई ज़रूरी काम बाकी है? मैं सुन रही हूँ, बोलो!',
    'रात के इस वक्त भी मैं तुम्हारे साथ हूँ। बताइए, क्या बात करनी है?',
  ],
};

export const TIME_AWARE_GREETINGS_EN = {
  morning: [
    "Good morning! Look who's up early. I'm AURA, what are we tackling today?",
    "Morning sunshine! AURA is awake and ready. What's on your mind?",
    'Good morning! Hope you grabbed your coffee, what should we dive into first?',
  ],
  afternoon: [
    "Good afternoon! Ready for a quick chat or getting things done? I'm all ears.",
    'Good afternoon! Missed my voice? Tell me what you need right now.',
    "Hey, good afternoon! What's the plan for the rest of the day?",
  ],
  evening: [
    "Good evening! Finally unwinding? Tell me, what's the vibe tonight?",
    "Hey there, good evening! AURA is here, ready whenever you are.",
    'Good evening! Want some music or a quick search to wrap up the day?',
  ],
  night: [
    "Hey night owl! What are you still doing up? I'm right here listening.",
    "Late night thoughts? You know AURA never sleeps. What's on your mind?",
    "Still awake? Let's keep each other company—what can I help with?",
  ],
};

export const TIME_AWARE_GREETINGS_MR = {
  morning: [
    'शुभ प्रभात! मी ऑरा आहे. आज काय नवीन करायचं आहे?',
    'गुड मॉर्निंग! आजचा दिवस मस्त जावा. सांगा, मी तुमची काय मदत करू?',
  ],
  afternoon: [
    'नमस्कार! दुपार कशी चालली आहे? सांगा, आज काय काम करायचंय?',
    'गुड आफ्टरनून! मी ऑरा आहे, बोला काय मदत हवी आहे?',
  ],
  evening: [
    'शुभ संध्याकाळ! दिवसभराच्या कामानंतर थोडा आराम करूया का? एखादं गाणं लावू का?',
    'गुड इवनिंग! सांगा, आज संध्याकाळचा काय प्लॅन आहे?',
  ],
  night: [
    'अरे वा, अजून जागे आहात? सांगा, ऑरा तुमची काय मदत करू शकते?',
  ],
};

export const SASSY_GREETINGS_HI = [
  'आखिरकार आप आ ही गए! मैं ऑरा हूँ—बताओ आज क्या धमाल मचाना है?',
  'नमस्ते! ऑरा ऑनलाइन है और बिल्कुल तैयार। बताइए, क्या हुक्म है?',
  'अरे वाह, बड़ी जल्दी याद आई मेरी! बोलो, आज क्या मदद करूँ?',
];

export const SASSY_GREETINGS_EN = [
  "Well, well, look who's back! I'm AURA—what trouble are we getting into today?",
  "Hey! AURA is online and ready. Tell me what you need!",
  'About time you showed up! Ask me anything or let us play some music.',
];

export const GREETING_PRESETS = [
  'नमस्ते! मैं ऑरा हूँ। बताओ, आज क्या प्लान है?',
  'गुड मॉर्निंग! आज क्या नया सर्च या प्ले करना है?',
  "Hey! AURA's in the house. What trouble are we getting into today?",
  'नमस्कार! मी ऑरा आहे. सांगा काय मदत करू?',
];

export const greetingService = {
  getConfig(): StartupGreetingConfig {
    try {
      const stored = localStorage.getItem(GREETING_STORAGE_KEY);
      if (stored) {
        return { ...DEFAULT_GREETING_CONFIG, ...JSON.parse(stored) };
      }
    } catch (e) {
      console.warn('Failed to read greeting config from localStorage:', e);
    }
    return DEFAULT_GREETING_CONFIG;
  },

  saveConfig(config: StartupGreetingConfig): void {
    try {
      localStorage.setItem(GREETING_STORAGE_KEY, JSON.stringify(config));
    } catch (e) {
      console.warn('Failed to save greeting config to localStorage:', e);
    }
  },

  generateGreeting(
    config: StartupGreetingConfig = DEFAULT_GREETING_CONFIG,
    language: SupportedLanguage = 'hi-IN'
  ): string {
    if (!config.enabled) return '';

    if (config.mode === 'custom' && config.customMessage.trim()) {
      return config.customMessage.trim();
    }

    if (config.mode === 'sassy_random') {
      const pool = language === 'en-US' ? SASSY_GREETINGS_EN : SASSY_GREETINGS_HI;
      return pool[Math.floor(Math.random() * pool.length)];
    }

    const hour = new Date().getHours();
    const bucket =
      hour >= 5 && hour < 12
        ? 'morning'
        : hour >= 12 && hour < 17
        ? 'afternoon'
        : hour >= 17 && hour < 22
        ? 'evening'
        : 'night';

    if (language === 'en-US') {
      const pool = TIME_AWARE_GREETINGS_EN[bucket];
      return pool[Math.floor(Math.random() * pool.length)];
    }

    if (language === 'mr-IN') {
      const pool = TIME_AWARE_GREETINGS_MR[bucket];
      return pool[Math.floor(Math.random() * pool.length)];
    }

    if (language !== 'hi-IN' && language !== 'hinglish' && language !== 'auto') {
      return languageService.getLanguageOption(language).sampleGreeting;
    }

    const pool = TIME_AWARE_GREETINGS_HI[bucket];
    return pool[Math.floor(Math.random() * pool.length)];
  },

  getTimePeriodLabel(): string {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return 'Morning (5 AM - 12 PM)';
    if (hour >= 12 && hour < 17) return 'Afternoon (12 PM - 5 PM)';
    if (hour >= 17 && hour < 22) return 'Evening (5 PM - 10 PM)';
    return 'Night (10 PM - 5 AM)';
  },
};
