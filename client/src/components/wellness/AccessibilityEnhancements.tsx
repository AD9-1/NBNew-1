import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface AccessibilityPreferences {
  fontSize: 'small' | 'medium' | 'large' | 'extra_large';
  highContrast: boolean;
  reduceMotion: boolean;
  screenReader: boolean;
  keyboardNavigation: boolean;
  voiceInput: boolean;
  audioDescriptions: boolean;
  language: string;
  textToSpeech: boolean;
}

interface VoiceCommands {
  [key: string]: () => void;
}

declare global {
  interface Window {
    speechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export function AccessibilityVoiceOver() {
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null);
  const [speechSynthesis, setSpeechSynthesis] = useState<SpeechSynthesis | null>(null);
  const [lastSpokenText, setLastSpokenText] = useState<string>('');
  
  const { data: preferences } = useQuery<AccessibilityPreferences>({
    queryKey: ['/api/accessibility/preferences'],
  });

  useEffect(() => {
    // Initialize Speech Recognition
    if ('speechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = window.speechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      recognitionInstance.continuous = true;
      recognitionInstance.interimResults = false;
      recognitionInstance.lang = preferences?.language || 'en-US';
      
      recognitionInstance.onresult = (event) => {
        const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase().trim();
        handleVoiceCommand(transcript);
      };
      
      recognitionInstance.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };
      
      setRecognition(recognitionInstance);
    }

    // Initialize Speech Synthesis
    if ('speechSynthesis' in window) {
      setSpeechSynthesis(window.speechSynthesis);
    }
  }, [preferences]);

  const voiceCommands: VoiceCommands = {
    'navigate home': () => {
      window.location.href = '/';
      speak('Navigating to home page');
    },
    'open chat': () => {
      window.location.href = '/chat';
      speak('Opening chat interface');
    },
    'start meditation': () => {
      window.location.href = '/meditation';
      speak('Starting meditation session');
    },
    'track stress': () => {
      window.location.href = '/stress-tracking';
      speak('Opening stress tracking');
    },
    'crisis help': () => {
      window.location.href = '/crisis-resources';
      speak('Opening crisis resources');
    },
    'increase font size': () => {
      changeFontSize('increase');
      speak('Font size increased');
    },
    'decrease font size': () => {
      changeFontSize('decrease');
      speak('Font size decreased');
    },
    'toggle high contrast': () => {
      toggleHighContrast();
      speak('High contrast mode toggled');
    },
    'help': () => {
      speakHelp();
    },
    'what can you do': () => {
      speakHelp();
    },
    'read this page': () => {
      readPageContent();
    },
    'focus next': () => {
      focusNextElement();
      speak('Moving to next element');
    },
    'focus previous': () => {
      focusPreviousElement();
      speak('Moving to previous element');
    },
    'click': () => {
      clickFocusedElement();
    },
    'scroll up': () => {
      window.scrollBy(0, -200);
      speak('Scrolled up');
    },
    'scroll down': () => {
      window.scrollBy(0, 200);
      speak('Scrolled down');
    }
  };

  const handleVoiceCommand = (transcript: string) => {
    console.log('Voice command received:', transcript);
    
    // Find matching command
    const command = Object.keys(voiceCommands).find(cmd => 
      transcript.includes(cmd) || cmd.includes(transcript)
    );
    
    if (command) {
      voiceCommands[command]();
    } else {
      speak('Sorry, I did not understand that command. Say "help" for available commands.');
    }
  };

  const speak = (text: string) => {
    if (speechSynthesis && preferences?.textToSpeech) {
      speechSynthesis.cancel(); // Cancel any ongoing speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 0.8;
      speechSynthesis.speak(utterance);
      setLastSpokenText(text);
    }
  };

  const speakHelp = () => {
    const helpText = `Available voice commands: 
    Navigation - say "navigate home", "open chat", "start meditation", "track stress", or "crisis help".
    Accessibility - say "increase font size", "decrease font size", or "toggle high contrast".
    Reading - say "read this page" to have the content read aloud.
    Navigation - say "focus next", "focus previous", "click", "scroll up", or "scroll down".`;
    speak(helpText);
  };

  const readPageContent = () => {
    const content = document.querySelector('main, [role="main"], .main-content');
    if (content) {
      const textContent = content.textContent || '';
      const cleanText = textContent.replace(/\s+/g, ' ').trim().substring(0, 500) + '...';
      speak(`Reading page content: ${cleanText}`);
    } else {
      speak('No main content found to read');
    }
  };

  const changeFontSize = (direction: 'increase' | 'decrease') => {
    const root = document.documentElement;
    const currentSize = parseFloat(getComputedStyle(root).fontSize);
    const newSize = direction === 'increase' ? currentSize + 2 : currentSize - 2;
    root.style.fontSize = `${Math.max(12, Math.min(24, newSize))}px`;
  };

  const toggleHighContrast = () => {
    document.documentElement.classList.toggle('high-contrast');
  };

  const focusNextElement = () => {
    const focusableElements = document.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const currentIndex = Array.from(focusableElements).findIndex(el => el === document.activeElement);
    const nextIndex = (currentIndex + 1) % focusableElements.length;
    (focusableElements[nextIndex] as HTMLElement)?.focus();
  };

  const focusPreviousElement = () => {
    const focusableElements = document.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const currentIndex = Array.from(focusableElements).findIndex(el => el === document.activeElement);
    const prevIndex = currentIndex <= 0 ? focusableElements.length - 1 : currentIndex - 1;
    (focusableElements[prevIndex] as HTMLElement)?.focus();
  };

  const clickFocusedElement = () => {
    const activeElement = document.activeElement as HTMLElement;
    if (activeElement && (activeElement.tagName === 'BUTTON' || activeElement.tagName === 'A')) {
      activeElement.click();
      speak('Clicked');
    } else {
      speak('No clickable element focused');
    }
  };

  const toggleListening = () => {
    if (isListening) {
      recognition?.stop();
      setIsListening(false);
      speak('Voice commands stopped');
    } else {
      recognition?.start();
      setIsListening(true);
      speak('Voice commands started. Say "help" for available commands.');
    }
  };

  return (
    <div className="accessibility-voice-over" data-testid="accessibility-voice-over">
      {/* Voice Control Panel */}
      <div className="fixed top-4 right-4 z-50">
        <Card className="w-64 shadow-lg border-2 border-blue-200">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm">Voice Assistant</h3>
              <Badge variant={isListening ? "default" : "secondary"} data-testid="badge-voice-status">
                {isListening ? 'Listening' : 'Off'}
              </Badge>
            </div>
            
            <Button
              onClick={toggleListening}
              className={`w-full ${isListening ? 'bg-red-500 hover:bg-red-600' : 'bg-blue-500 hover:bg-blue-600'}`}
              data-testid="button-toggle-voice"
              aria-label={isListening ? 'Stop voice commands' : 'Start voice commands'}
            >
              <span className="mr-2" role="img" aria-label={isListening ? 'Microphone on' : 'Microphone off'}>
                {isListening ? '🎤' : '🔇'}
              </span>
              {isListening ? 'Stop' : 'Start'} Voice
            </Button>

            <div className="space-y-2">
              <Button
                onClick={speakHelp}
                variant="outline"
                size="sm"
                className="w-full text-xs"
                data-testid="button-voice-help"
              >
                <span className="mr-1" role="img" aria-label="Help">❓</span>
                Voice Help
              </Button>
              
              <Button
                onClick={readPageContent}
                variant="outline"
                size="sm"
                className="w-full text-xs"
                data-testid="button-read-page"
              >
                <span className="mr-1" role="img" aria-label="Read">📖</span>
                Read Page
              </Button>
            </div>

            {lastSpokenText && (
              <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
                <strong>Last spoken:</strong> {lastSpokenText.substring(0, 50)}...
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Screen Reader Live Region */}
      <div 
        id="sr-live-region" 
        aria-live="polite" 
        aria-atomic="true" 
        className="sr-only"
        data-testid="screen-reader-live-region"
      >
        {/* Dynamic announcements will be inserted here */}
      </div>

      {/* Skip Navigation Links */}
      <div className="skip-links">
        <a 
          href="#main-content" 
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-blue-600 focus:text-white focus:px-4 focus:py-2 focus:rounded"
          data-testid="skip-to-main"
        >
          Skip to main content
        </a>
        <a 
          href="#navigation" 
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-32 focus:z-50 focus:bg-blue-600 focus:text-white focus:px-4 focus:py-2 focus:rounded"
          data-testid="skip-to-nav"
        >
          Skip to navigation
        </a>
      </div>
    </div>
  );
}

// Enhanced screen reader announcements
export function useScreenReaderAnnouncements() {
  const announceToScreenReader = (message: string, priority: 'polite' | 'assertive' = 'polite') => {
    const liveRegion = document.getElementById('sr-live-region');
    if (liveRegion) {
      liveRegion.setAttribute('aria-live', priority);
      liveRegion.textContent = message;
      
      // Clear after a delay to prevent accumulation
      setTimeout(() => {
        liveRegion.textContent = '';
      }, 1000);
    }
  };

  return { announceToScreenReader };
}

// Enhanced focus management
export function useFocusManagement() {
  const focusTrapRef = useRef<HTMLDivElement>(null);
  const [trapFocus, setTrapFocus] = useState(false);

  useEffect(() => {
    if (!trapFocus || !focusTrapRef.current) return;

    const focusTrap = focusTrapRef.current;
    const focusableElements = focusTrap.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };

    document.addEventListener('keydown', handleTabKey);
    firstElement?.focus();

    return () => {
      document.removeEventListener('keydown', handleTabKey);
    };
  }, [trapFocus]);

  return {
    focusTrapRef,
    setTrapFocus,
    restoreFocus: (element?: HTMLElement) => {
      if (element) {
        element.focus();
      }
    }
  };
}

// Keyboard navigation enhancement
export function useKeyboardNavigation() {
  useEffect(() => {
    const handleKeyboard = (e: KeyboardEvent) => {
      // Global keyboard shortcuts
      if (e.altKey) {
        switch (e.key) {
          case 'h':
            e.preventDefault();
            window.location.href = '/';
            break;
          case 'c':
            e.preventDefault();
            window.location.href = '/chat';
            break;
          case 'm':
            e.preventDefault();
            window.location.href = '/meditation';
            break;
          case 's':
            e.preventDefault();
            window.location.href = '/stress-tracking';
            break;
        }
      }

      // Enhanced tab navigation
      if (e.key === 'Tab') {
        // Add visual focus indicators
        document.body.classList.add('using-keyboard');
      }
    };

    const handleMouse = () => {
      document.body.classList.remove('using-keyboard');
    };

    document.addEventListener('keydown', handleKeyboard);
    document.addEventListener('mousedown', handleMouse);

    return () => {
      document.removeEventListener('keydown', handleKeyboard);
      document.removeEventListener('mousedown', handleMouse);
    };
  }, []);
}

// Color contrast checker
export function useContrastChecker() {
  const checkContrast = (foreground: string, background: string): number => {
    const getLuminance = (color: string): number => {
      // Convert hex to RGB
      const rgb = color.replace('#', '').match(/.{2}/g);
      if (!rgb) return 0;
      
      const [r, g, b] = rgb.map(x => {
        const val = parseInt(x, 16) / 255;
        return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
      });
      
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };

    const l1 = getLuminance(foreground);
    const l2 = getLuminance(background);
    
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };

  const meetsWCAG = (ratio: number, level: 'AA' | 'AAA' = 'AA'): boolean => {
    return level === 'AA' ? ratio >= 4.5 : ratio >= 7;
  };

  return { checkContrast, meetsWCAG };
}

export { AccessibilityVoiceOver };