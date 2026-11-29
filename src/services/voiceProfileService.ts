import { SupportedLanguage, VoiceGender, VoiceProfile, VoiceProfileId } from '../types/aura';
import { languageService } from './languageService';

export const VOICE_PROFILES: VoiceProfile[] = [
  {
    id: 'male-friendly',
    name: 'Male Voice 1',
    subtitle: 'Natural and Friendly',
    gender: 'male',
    geminiVoice: 'Puck',
    pitch: 0.98,
    rateMultiplier: 1.0,
    browserVoiceHints: ['hemant', 'prabhat', 'madhur', 'ravi', 'daniel', 'alex', 'david', 'mark', 'guy', 'male', 'google हिन्दी'],
  },
  {
    id: 'male-deep',
    name: 'Male Voice 2',
    subtitle: 'Deep and Professional',
    gender: 'male',
    geminiVoice: 'Fenrir',
    pitch: 0.86,
    rateMultiplier: 0.95,
    browserVoiceHints: ['fenrir', 'george', 'arthur', 'christopher', 'rishi', 'prabhat', 'male', 'deep'],
  },
  {
    id: 'male-calm',
    name: 'Male Voice 3',
    subtitle: 'Calm and Soft',
    gender: 'male',
    geminiVoice: 'Charon',
    pitch: 0.92,
    rateMultiplier: 0.92,
    browserVoiceHints: ['ryan', 'liam', 'thomas', 'oliver', 'aaron', 'hemant', 'male'],
  },
  {
    id: 'female-friendly',
    name: 'Female Voice 1',
    subtitle: 'Natural and Friendly',
    gender: 'female',
    geminiVoice: 'Aoede',
    pitch: 1.04,
    rateMultiplier: 1.02,
    browserVoiceHints: ['swara', 'kalpana', 'lekha', 'heera', 'priya', 'samantha', 'victoria', 'jenny', 'aria', 'google हिन्दी', 'female'],
  },
  {
    id: 'female-elegant',
    name: 'Female Voice 2',
    subtitle: 'Soft and Elegant',
    gender: 'female',
    geminiVoice: 'Kore',
    pitch: 1.0,
    rateMultiplier: 0.95,
    browserVoiceHints: ['kore', 'neerja', 'veena', 'aditi', 'serena', 'karen', 'ava', 'female'],
  },
  {
    id: 'female-energetic',
    name: 'Female Voice 3',
    subtitle: 'Energetic and Expressive',
    gender: 'female',
    geminiVoice: 'Zephyr',
    pitch: 1.1,
    rateMultiplier: 1.08,
    browserVoiceHints: ['zephyr', 'ananya', 'zoya', 'sonia', 'tessa', 'emma', 'natasha', 'female'],
  },
];

const MALE_NAME_MARKERS = ['male', 'david', 'mark', 'daniel', 'alex', 'rishi', 'hemant', 'prabhat', 'madhur', 'ravi', 'guy', 'ryan', 'george', 'andrew', 'brian', 'aaron', 'thomas'];
const FEMALE_NAME_MARKERS = ['female', 'swara', 'kalpana', 'lekha', 'heera', 'neerja', 'veena', 'aditi', 'samantha', 'victoria', 'jenny', 'aria', 'sara', 'karen', 'emma', 'zira', 'hazel', 'sonia', 'susan', 'monica'];

function inferVoiceGender(voice: SpeechSynthesisVoice): VoiceGender | 'unknown' {
  const lower = voice.name.toLowerCase();
  if (FEMALE_NAME_MARKERS.some((m) => lower.includes(m))) return 'female';
  if (MALE_NAME_MARKERS.some((m) => lower.includes(m))) return 'male';
  return 'unknown';
}

export const voiceProfileService = {
  getAllProfiles(): VoiceProfile[] {
    return VOICE_PROFILES;
  },

  getProfilesByGender(gender: VoiceGender): VoiceProfile[] {
    return VOICE_PROFILES.filter((p) => p.gender === gender);
  },

  getProfile(id: VoiceProfileId | string | undefined): VoiceProfile {
    return VOICE_PROFILES.find((p) => p.id === id) || VOICE_PROFILES[3]; // default Female Voice 1
  },

  getDefaultProfileForGender(gender: VoiceGender): VoiceProfile {
    return gender === 'male' ? VOICE_PROFILES[0] : VOICE_PROFILES[3];
  },

  /**
   * Finds the closest matching browser SpeechSynthesisVoice for the given language and VoiceProfile.
   * Gracefully falls back when specific OS voices are unavailable.
   */
  getBestBrowserVoice(
    voices: SpeechSynthesisVoice[],
    language: SupportedLanguage,
    profile: VoiceProfile
  ): SpeechSynthesisVoice | null {
    if (!voices || voices.length === 0) return null;

    const targetBcp47 = languageService.getTtsLanguageCode(language).toLowerCase();
    const langPrefix = targetBcp47.split('-')[0];

    // Score each available voice by language match, gender match, quality, and hint match
    let bestVoice: SpeechSynthesisVoice | null = null;
    let bestScore = -1;

    for (const v of voices) {
      let score = 0;
      const vLang = v.lang.toLowerCase();
      const vName = v.name.toLowerCase();

      // 1. Language scoring
      if (vLang === targetBcp47) {
        score += 100;
      } else if (vLang.startsWith(langPrefix)) {
        score += 75;
      } else if (vLang.includes('in') && ['hi', 'mr', 'gu', 'bn', 'ta', 'te', 'kn', 'ml', 'pa'].includes(langPrefix)) {
        score += 25;
      } else if (vLang.startsWith('en')) {
        score += 10;
      }

      // 2. Gender scoring
      const inferredGender = inferVoiceGender(v);
      if (inferredGender === profile.gender) {
        score += 45;
      } else if (inferredGender === 'unknown') {
        score += 15;
      }

      // 3. Profile hint scoring
      if (profile.browserVoiceHints.some((hint) => vName.includes(hint))) {
        score += 20;
      }

      // 4. Natural / Google / Microsoft Online voice quality boost
      if (vName.includes('natural') || vName.includes('online') || vName.includes('google') || vName.includes('neural')) {
        score += 18;
      }

      if (score > bestScore) {
        bestScore = score;
        bestVoice = v;
      }
    }

    return bestVoice || voices[0] || null;
  },

  getSamplePreviewText(profile: VoiceProfile, language: SupportedLanguage): string {
    const langOpt = languageService.getLanguageOption(language);
    if (language === 'hi-IN') {
      return profile.gender === 'male'
        ? `नमस्ते! मैं ऑरा हूँ, और आप ${profile.name} — ${profile.subtitle} सुन रहे हैं। बताइए, आज क्या करना है?`
        : `नमस्ते! मैं ऑरा हूँ, और आप ${profile.name} — ${profile.subtitle} सुन रहे हैं। बताइए, मैं आपकी क्या मदद करूँ?`;
    }
    if (language === 'mr-IN') {
      return `नमस्कार! मी ऑरा आहे. तुम्ही ${profile.name} ऐकत आहात.`;
    }
    if (language === 'en-US' || language === 'hinglish') {
      return `Hey there! I'm AURA speaking with ${profile.name}, ${profile.subtitle}. How does this sound?`;
    }
    return langOpt.sampleGreeting;
  },
};
