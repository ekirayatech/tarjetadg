import { TTSEngine, VoiceTone } from '../types';

// In-memory audio client cache (Data URIs for instant playback)
const clientAudioCache = new Map<string, string>();

class TTSService {
  private currentAudio: HTMLAudioElement | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private isSpeaking = false;
  private onStateChangeCallback: ((speaking: boolean, loading: boolean) => void) | null = null;
  private cachedVoices: SpeechSynthesisVoice[] = [];

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.loadVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        this.loadVoices();
      };
    }
  }

  private loadVoices() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.cachedVoices = window.speechSynthesis.getVoices();
    }
  }

  public getAvailableLatinVoices(): SpeechSynthesisVoice[] {
    this.loadVoices();
    // Prioritize Latin American voices
    return this.cachedVoices.filter(v => {
      const lang = v.lang.toLowerCase();
      return (
        lang.includes('es-mx') ||
        lang.includes('es-co') ||
        lang.includes('es-us') ||
        lang.includes('es-419') ||
        lang.includes('es-ar') ||
        lang.includes('es-cl') ||
        lang.includes('es')
      );
    });
  }

  public getBestLatinVoice(preferredVoiceName?: string): SpeechSynthesisVoice | null {
    const latinVoices = this.getAvailableLatinVoices();
    if (latinVoices.length === 0) return null;

    if (preferredVoiceName) {
      const exact = latinVoices.find(v => v.name.toLowerCase() === preferredVoiceName.toLowerCase());
      if (exact) return exact;
    }

    // High quality Latin American priority list
    const priorityKeywords = ['sabina', 'paulina', 'dalia', 'mia', 'mexico', 'colombia', 'jorge', 'raul', 'google español'];
    for (const kw of priorityKeywords) {
      const match = latinVoices.find(v => v.name.toLowerCase().includes(kw) || v.lang.toLowerCase().includes(kw));
      if (match) return match;
    }

    // Prefer es-MX or es-CO if available
    const esMx = latinVoices.find(v => v.lang.toLowerCase().includes('es-mx') || v.lang.toLowerCase().includes('es-co'));
    if (esMx) return esMx;

    return latinVoices[0] || null;
  }

  public registerStateListener(cb: (speaking: boolean, loading: boolean) => void) {
    this.onStateChangeCallback = cb;
  }

  private notify(speaking: boolean, loading = false) {
    this.isSpeaking = speaking;
    if (this.onStateChangeCallback) {
      this.onStateChangeCallback(speaking, loading);
    }
  }

  public stop() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      this.currentUtterance = null;
    }
    this.notify(false, false);
  }

  // Pre-fetch audio to ensure 0ms latency when student clicks speak
  public async prefetch(text: string, voice = 'Kore', tone: VoiceTone = 'warm_educator') {
    const cleanText = text.replace(/<[^>]*>/g, '').trim();
    if (!cleanText) return;
    const cacheKey = `${voice}_${tone}_${cleanText}`;
    if (clientAudioCache.has(cacheKey)) return;

    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleanText, voice, tone }),
      });
      const data = await res.json();
      if (data.success && data.audioBase64) {
        const audioUri = `data:audio/wav;base64,${data.audioBase64}`;
        clientAudioCache.set(cacheKey, audioUri);
      }
    } catch {
      // Background prefetch error can be silently ignored
    }
  }

  public async speak({
    text,
    engine = 'gemini',
    voiceName = 'Kore',
    tone = 'warm_educator',
    speed = 1.0,
    pitch = 1.05,
    onEnd,
  }: {
    text: string;
    engine?: TTSEngine;
    voiceName?: string;
    tone?: VoiceTone;
    speed?: number;
    pitch?: number;
    onEnd?: () => void;
  }) {
    // If already speaking, stop first
    this.stop();

    const cleanText = text.replace(/<[^>]*>/g, '').trim();
    if (!cleanText) return;

    if (engine === 'gemini') {
      await this.speakWithGemini({ text: cleanText, voiceName, tone, speed, onEnd });
    } else {
      this.speakWithBrowser({ text: cleanText, voiceName, speed, pitch, onEnd });
    }
  }

  private async speakWithGemini({
    text,
    voiceName,
    tone,
    speed,
    onEnd,
  }: {
    text: string;
    voiceName: string;
    tone: VoiceTone;
    speed: number;
    onEnd?: () => void;
  }) {
    this.notify(false, true); // Loading state

    const cacheKey = `${voiceName}_${tone}_${text}`;
    let audioSrc: string | null = null;

    if (clientAudioCache.has(cacheKey)) {
      audioSrc = clientAudioCache.get(cacheKey)!;
    } else {
      try {
        const response = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, voice: voiceName, tone }),
        });

        const data = await response.json();
        if (data.success && data.audioBase64) {
          audioSrc = `data:audio/wav;base64,${data.audioBase64}`;
          clientAudioCache.set(cacheKey, audioSrc);
        } else if (data.fallbackToBrowser) {
          // Fallback seamlessly to enhanced Latin browser synthesis
          this.notify(false, false);
          this.speakWithBrowser({ text, voiceName, speed, pitch: 1.05, onEnd });
          return;
        }
      } catch (err) {
        console.warn('Gemini TTS failed, falling back to instant browser voice:', err);
        this.notify(false, false);
        this.speakWithBrowser({ text, voiceName, speed, pitch: 1.05, onEnd });
        return;
      }
    }

    if (!audioSrc) {
      this.speakWithBrowser({ text, voiceName, speed, pitch: 1.05, onEnd });
      return;
    }

    try {
      const audio = new Audio(audioSrc);
      audio.playbackRate = Math.max(0.75, Math.min(1.5, speed));
      this.currentAudio = audio;

      audio.onplay = () => {
        this.notify(true, false);
      };

      audio.onended = () => {
        this.notify(false, false);
        this.currentAudio = null;
        if (onEnd) onEnd();
      };

      audio.onerror = (e) => {
        console.error('Audio playback error:', e);
        this.notify(false, false);
        this.currentAudio = null;
        // Fallback to browser
        this.speakWithBrowser({ text, voiceName, speed, pitch: 1.05, onEnd });
      };

      await audio.play();
    } catch (playErr) {
      console.warn('Playback play() was rejected:', playErr);
      this.notify(false, false);
      this.speakWithBrowser({ text, voiceName, speed, pitch: 1.05, onEnd });
    }
  }

  private speakWithBrowser({
    text,
    voiceName,
    speed,
    pitch,
    onEnd,
  }: {
    text: string;
    voiceName?: string;
    speed: number;
    pitch: number;
    onEnd?: () => void;
  }) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.notify(false, false);
      return;
    }

    // Cancel any previous utterance to avoid queue lag
    window.speechSynthesis.cancel();

    // Prepare text for natural speech: add natural pauses after bullets and numbers
    const naturalPacedText = text.replace(/([0-9]+)\.\s+/g, '$1, ');

    const utterance = new SpeechSynthesisUtterance(naturalPacedText);
    const latinVoice = this.getBestLatinVoice(voiceName);

    if (latinVoice) {
      utterance.voice = latinVoice;
      utterance.lang = latinVoice.lang;
    } else {
      utterance.lang = 'es-MX';
    }

    // Calibrated natural tone and pedagogical pace
    utterance.rate = Math.max(0.8, Math.min(1.35, speed));
    utterance.pitch = Math.max(0.9, Math.min(1.25, pitch));

    utterance.onstart = () => {
      this.notify(true, false);
    };

    utterance.onend = () => {
      this.notify(false, false);
      this.currentUtterance = null;
      if (onEnd) onEnd();
    };

    utterance.onerror = (e) => {
      // If cancelled intentionally, don't treat as error
      if (e.error !== 'canceled') {
        console.warn('Speech synthesis notice:', e.error);
      }
      this.notify(false, false);
      this.currentUtterance = null;
    };

    this.currentUtterance = utterance;

    // Small delay prevents Chrome/Safari synthesis race conditions
    setTimeout(() => {
      window.speechSynthesis.speak(utterance);
    }, 10);
  }
}

export const ttsService = new TTSService();
