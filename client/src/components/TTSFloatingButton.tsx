import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';
import { useTranslation } from '@/lib/i18n';

export default function TTSFloatingButton() {
  const { speak, isSpeaking, isPaused, pause, resume, stop, isSupported } = useTextToSpeech();
  const { t, currentLanguage } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);
  const [pageContent, setPageContent] = useState('');

  // Extract readable content from the page
  const extractPageContent = () => {
    const contentSelectors = [
      'main',
      '[role="main"]',
      '.content',
      'article',
      'section',
      'h1, h2, h3, h4, h5, h6',
      'p',
      'li'
    ];

    let content = '';
    
    // Try to get main content first
    const mainContent = document.querySelector('main') || document.querySelector('[role="main"]');
    if (mainContent) {
      content = mainContent.textContent || '';
    } else {
      // Fallback to collecting text from various elements
      contentSelectors.forEach(selector => {
        const elements = document.querySelectorAll(selector);
        elements.forEach(el => {
          const text = el.textContent?.trim();
          if (text && text.length > 10) {
            content += text + '. ';
          }
        });
      });
    }

    // Clean up the content
    content = content
      .replace(/\s+/g, ' ')
      .replace(/\n+/g, '. ')
      .replace(/\.\s*\./g, '.')
      .trim();

    return content;
  };

  const handleReadPage = () => {
    const content = extractPageContent();
    if (content) {
      setPageContent(content);
      speak(content, currentLanguage);
    }
  };

  // Update content when page changes
  useEffect(() => {
    const updateContent = () => {
      const content = extractPageContent();
      setPageContent(content);
    };

    // Initial load
    updateContent();

    // Listen for page changes
    const observer = new MutationObserver(updateContent);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });

    return () => observer.disconnect();
  }, []);

  if (!isSupported) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.8 }}
            className="mb-4 bg-white rounded-lg shadow-lg border border-gray-200 p-4 w-64"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-gray-900">
                {t('tts.pageReader')}
              </h3>
              <button
                onClick={() => setIsExpanded(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
                data-testid="button-tts-collapse"
              >
                <i className="fas fa-times text-xs" />
              </button>
            </div>

            <div className="space-y-2">
              <motion.button
                onClick={handleReadPage}
                disabled={isSpeaking && !isPaused}
                className="w-full flex items-center justify-center space-x-2 bg-primary text-white rounded-lg py-2 px-3 hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                data-testid="button-read-page"
              >
                <i className="fas fa-book-open text-sm" />
                <span className="text-sm font-medium">
                  {t('tts.readPage')}
                </span>
              </motion.button>

              {isSpeaking && (
                <div className="flex space-x-2">
                  <motion.button
                    onClick={isPaused ? resume : pause}
                    className="flex-1 flex items-center justify-center space-x-1 bg-gray-100 text-gray-700 rounded-lg py-1.5 px-2 hover:bg-gray-200 transition-colors"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    data-testid="button-tts-pause-resume-floating"
                  >
                    <i className={`fas ${isPaused ? 'fa-play' : 'fa-pause'} text-xs`} />
                    <span className="text-xs">
                      {isPaused ? t('tts.resume') : t('tts.pause')}
                    </span>
                  </motion.button>

                  <motion.button
                    onClick={stop}
                    className="flex-1 flex items-center justify-center space-x-1 bg-red-100 text-red-600 rounded-lg py-1.5 px-2 hover:bg-red-200 transition-colors"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    data-testid="button-tts-stop-floating"
                  >
                    <i className="fas fa-stop text-xs" />
                    <span className="text-xs">{t('tts.stop')}</span>
                  </motion.button>
                </div>
              )}

              {isSpeaking && (
                <div className="flex items-center space-x-2 text-xs text-gray-500">
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="w-2 h-2 bg-primary rounded-full"
                  />
                  <span>
                    {isPaused ? t('tts.paused') : t('tts.speaking')}
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main floating button */}
      <motion.button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-14 h-14 bg-primary text-white rounded-full shadow-lg hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition-all duration-200"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        animate={isSpeaking ? { 
          boxShadow: [
            '0 4px 14px 0 rgba(9, 108, 96, 0.3)',
            '0 4px 20px 0 rgba(9, 108, 96, 0.5)',
            '0 4px 14px 0 rgba(9, 108, 96, 0.3)'
          ]
        } : {}}
        transition={isSpeaking ? { duration: 1.5, repeat: Infinity } : {}}
        data-testid="button-tts-floating-main"
      >
        <motion.i 
          className={`fas ${isSpeaking ? 'fa-volume-up' : 'fa-headphones'} text-lg`}
          animate={isSpeaking ? { scale: [1, 1.1, 1] } : {}}
          transition={{ duration: 0.8, repeat: isSpeaking ? Infinity : 0 }}
        />
        
        {/* Activity indicator */}
        {isSpeaking && (
          <motion.div
            className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full"
            animate={{ scale: [1, 1.3, 1], opacity: [1, 0.7, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
          />
        )}
      </motion.button>
    </div>
  );
}