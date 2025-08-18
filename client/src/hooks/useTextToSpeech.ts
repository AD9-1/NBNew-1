import { useState, useCallback, useRef } from 'react';
import { useTranslation } from '@/lib/i18n';

interface SpeechOptions {
  rate?: number;
  pitch?: number;
  volume?: number;
  voice?: SpeechSynthesisVoice;
}

export function useTextToSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const { currentLanguage } = useTranslation();
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Map language codes to speech synthesis language codes
  const speechLangMap: { [key: string]: string } = {
    'en': 'en-US',
    'fr': 'fr-FR',
    'iu': 'en-US', // Fallback to English for Inuktitut
    'es': 'es-ES',
    'pt': 'pt-PT',
    'hi': 'hi-IN',
    'pa': 'pa-IN',
    'zh': 'zh-CN',
    'yue': 'zh-HK',
    'de': 'de-DE',
    'bn': 'bn-IN',
    'ar': 'ar-SA'
  };

  // Load available voices
  const loadVoices = useCallback(() => {
    const availableVoices = window.speechSynthesis.getVoices();
    setVoices(availableVoices);
  }, []);

  // Get the best voice for current language
  const getBestVoice = useCallback((langCode: string): SpeechSynthesisVoice | null => {
    const targetLang = speechLangMap[langCode] || 'en-US';
    
    // Find exact match first
    let voice = voices.find(v => v.lang === targetLang);
    if (voice) return voice;
    
    // Find language match (ignoring region)
    const langOnly = targetLang.split('-')[0];
    voice = voices.find(v => v.lang.startsWith(langOnly));
    if (voice) return voice;
    
    // Fallback to default
    return voices.find(v => v.default) || voices[0] || null;
  }, [voices]);

  const speak = useCallback((
    text: string, 
    langCode?: string, 
    options: SpeechOptions = {}
  ) => {
    if (!('speechSynthesis' in window)) {
      console.warn('Speech Synthesis not supported');
      return;
    }

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    const lang = langCode || currentLanguage;
    
    utterance.lang = speechLangMap[lang] || 'en-US';
    utterance.rate = options.rate || 0.9;
    utterance.pitch = options.pitch || 1;
    utterance.volume = options.volume || 0.8;
    
    // Set the best voice for the language
    const bestVoice = getBestVoice(lang);
    if (bestVoice) {
      utterance.voice = bestVoice;
    }
    
    utterance.onstart = () => {
      setIsSpeaking(true);
      setIsPaused(false);
    };
    
    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
      utteranceRef.current = null;
    };
    
    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event);
      setIsSpeaking(false);
      setIsPaused(false);
      utteranceRef.current = null;
    };
    
    utterance.onpause = () => setIsPaused(true);
    utterance.onresume = () => setIsPaused(false);
    
    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [currentLanguage, getBestVoice]);

  const pause = useCallback(() => {
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  }, []);

  const resume = useCallback(() => {
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    }
  }, []);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
    utteranceRef.current = null;
  }, []);

  // Initialize voices when available
  useState(() => {
    if ('speechSynthesis' in window) {
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  });

  // Clean up speech when component unmounts
  useState(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  });

  return {
    speak,
    pause,
    resume,
    stop,
    isSpeaking,
    isPaused,
    voices,
    isSupported: 'speechSynthesis' in window
  };
}