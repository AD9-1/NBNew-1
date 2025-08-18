import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useTranslation, SUPPORTED_LANGUAGES, type LanguageCode } from "@/lib/i18n";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { useTextToSpeech } from "@/hooks/useTextToSpeech";

export default function Navigation() {
  const { user } = useAuth();
  const { t, currentLanguage, setLanguage, languages } = useTranslation();
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false);
  const [selectedFlag, setSelectedFlag] = useState(languages[currentLanguage]?.flag || '🇺🇸');
  const { speak, isSpeaking, isPaused, pause, resume, stop, isSupported } = useTextToSpeech();

  // Update flag when language changes
  useEffect(() => {
    setSelectedFlag(languages[currentLanguage]?.flag || '🇺🇸');
  }, [currentLanguage, languages]);

  const handleLanguageSelect = (code: LanguageCode, lang: any) => {
    setLanguage(code);
    setSelectedFlag(lang.flag);
    setIsLanguageMenuOpen(false);
    
    // Speak the language name in the selected language
    if (isSupported) {
      speak(lang.nativeName, code);
    }
  };

  const speakLanguageName = (langName: string, langCode: string) => {
    if (isSupported) {
      speak(langName, langCode);
    }
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Link href="/" className="flex items-center space-x-2 hover:opacity-80 transition-opacity" data-testid="link-neurobridge-home">
                <i className="fas fa-brain text-primary text-2xl"></i>
                <div className="flex flex-col">
                  <span className="text-xl font-bold text-gray-900">{t('landing.title')}</span>
                </div>
              </Link>
              <div className="flex flex-col ml-2">
                <span className="text-xs text-gray-500">
                  powered by{" "}
                  <a 
                    href="https://www.innovia-technologies.com" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-primary hover:text-teal-700 underline"
                    data-testid="link-innovia-technologies"
                  >
                    InnovIA Technologies
                  </a>
                </span>
              </div>
            </div>
            <span className="hidden sm:inline-block text-sm text-gray-500 border-l pl-4 ml-4">
              {t('landing.subtitle')}
            </span>
            
            {/* Navigation Links */}
            <div className="hidden md:flex items-center space-x-1 ml-4">
              <Link href="/download" className="text-gray-700 hover:text-primary px-3 py-2 rounded-md text-sm font-medium transition-colors" data-testid="link-download">
                {t('nav.download')}
              </Link>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Interactive Language Toggle */}
            <div className="relative">
              <motion.button
                onClick={() => setIsLanguageMenuOpen(!isLanguageMenuOpen)}
                className="flex items-center space-x-2 bg-white border border-gray-300 rounded-lg px-3 py-2 hover:border-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition-all duration-200 relative overflow-hidden"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                data-testid="button-language-toggle"
              >
                {/* Pulse background effect */}
                <motion.div
                  className="absolute inset-0 bg-primary/5 rounded-lg"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: isLanguageMenuOpen ? 1 : 0, opacity: isLanguageMenuOpen ? 1 : 0 }}
                  transition={{ duration: 0.3 }}
                />
                
                <div className="relative z-10 flex items-center space-x-2">
                  <motion.span 
                    className="text-2xl relative"
                    key={selectedFlag}
                    initial={{ scale: 0, rotate: -180, y: 10 }}
                    animate={{ scale: 1, rotate: 0, y: 0 }}
                    transition={{ 
                      type: "spring", 
                      stiffness: 260, 
                      damping: 20 
                    }}
                  >
                    <motion.span
                      animate={{
                        rotate: [0, 5, -5, 0],
                        scale: [1, 1.1, 1]
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        repeatDelay: 3
                      }}
                    >
                      {selectedFlag}
                    </motion.span>
                    
                    {/* Sparkle effect */}
                    <motion.div
                      className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: [0, 1, 0], opacity: [0, 1, 0] }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        repeatDelay: 4
                      }}
                    />
                  </motion.span>
                  
                  <span className="text-sm font-medium text-gray-700">
                    {languages[currentLanguage]?.nativeName}
                  </span>
                  
                  {/* Speech indicator */}
                  {isSpeaking && (
                    <motion.i 
                      className="fas fa-volume-up text-primary text-xs ml-1"
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 0.5, repeat: Infinity }}
                    />
                  )}
                  
                  <motion.i 
                    className="fas fa-chevron-down text-xs text-gray-500"
                    animate={{ rotate: isLanguageMenuOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  />
                </div>
              </motion.button>

              <AnimatePresence>
                {isLanguageMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50"
                    data-testid="menu-language-options"
                  >
                    <div className="py-2">
                      {Object.entries(languages).map(([code, lang], index) => (
                        <motion.button
                          key={code}
                          onClick={() => handleLanguageSelect(code as LanguageCode, lang)}
                          className={`w-full flex items-center space-x-3 px-4 py-2 text-sm hover:bg-primary hover:text-white transition-all duration-200 relative group ${
                            currentLanguage === code ? 'bg-primary/10 text-primary font-medium' : 'text-gray-700'
                          }`}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          whileHover={{ 
                            x: 5
                          }}
                          style={{
                            backgroundColor: currentLanguage === code ? 'hsl(173, 84%, 23%, 0.1)' : 'transparent'
                          }}
                          whileTap={{ scale: 0.98 }}
                          data-testid={`button-language-${code}`}
                        >
                          {/* Hover background effect */}
                          <motion.div
                            className="absolute inset-0 bg-gradient-to-r from-primary/20 to-primary/10 opacity-0 group-hover:opacity-100"
                            initial={{ x: '-100%' }}
                            whileHover={{ x: 0 }}
                            transition={{ duration: 0.3 }}
                          />
                          
                          <motion.span 
                            className="text-xl relative z-10"
                            whileHover={{ 
                              scale: 1.3, 
                              rotate: [0, 10, -10, 0],
                              y: -2
                            }}
                            transition={{ 
                              type: "spring", 
                              stiffness: 400, 
                              damping: 10 
                            }}
                          >
                            {lang.flag}
                            
                            {/* Flag glow effect on hover */}
                            <motion.div
                              className="absolute inset-0 rounded-full blur-md opacity-0 group-hover:opacity-50"
                              style={{ backgroundColor: 'currentColor' }}
                              whileHover={{ scale: 1.5 }}
                              transition={{ duration: 0.3 }}
                            />
                          </motion.span>
                          
                          <div className="flex flex-col items-start relative z-10 flex-1">
                            <span className="font-medium">{lang.nativeName}</span>
                            <span className="text-xs opacity-75">{lang.name}</span>
                          </div>
                          
                          {/* Speech button */}
                          {isSupported && (
                            <motion.div
                              onClick={(e) => {
                                e.stopPropagation();
                                speakLanguageName(lang.nativeName, code);
                              }}
                              className="ml-2 p-1 rounded-full hover:bg-primary hover:text-white transition-colors relative z-10 group cursor-pointer"
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              data-testid={`button-speak-${code}`}
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  speakLanguageName(lang.nativeName, code);
                                }
                              }}
                            >
                              <motion.i 
                                className="fas fa-volume-up text-xs"
                                animate={isSpeaking ? { scale: [1, 1.2, 1] } : {}}
                                transition={{ duration: 0.5, repeat: isSpeaking ? Infinity : 0 }}
                              />
                            </motion.div>
                          )}
                          
                          {currentLanguage === code && (
                            <motion.i 
                              className="fas fa-check ml-2 text-primary relative z-10"
                              initial={{ scale: 0, opacity: 0, rotate: -180 }}
                              animate={{ scale: 1, opacity: 1, rotate: 0 }}
                              transition={{ 
                                delay: 0.1,
                                type: "spring",
                                stiffness: 500,
                                damping: 15
                              }}
                            />
                          )}
                          
                          {/* Selection ripple effect */}
                          {currentLanguage === code && (
                            <motion.div
                              className="absolute inset-0 border-2 border-primary rounded-lg"
                              initial={{ scale: 0.8, opacity: 0 }}
                              animate={{ 
                                scale: [0.8, 1.05, 1], 
                                opacity: [0, 0.6, 0.2] 
                              }}
                              transition={{ 
                                duration: 0.8,
                                repeat: Infinity,
                                repeatDelay: 2
                              }}
                            />
                          )}
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Backdrop to close menu */}
              {isLanguageMenuOpen && (
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setIsLanguageMenuOpen(false)}
                />
              )}
            </div>

            {/* Global TTS Controls */}
            {isSupported && isSpeaking && (
              <div className="flex items-center space-x-2">
                <motion.button
                  onClick={isPaused ? resume : pause}
                  className="p-2 rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-white transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  data-testid="button-tts-pause-resume"
                >
                  <i className={`fas ${isPaused ? 'fa-play' : 'fa-pause'} text-xs`} />
                </motion.button>
                
                <motion.button
                  onClick={stop}
                  className="p-2 rounded-full bg-red-100 text-red-600 hover:bg-red-600 hover:text-white transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  data-testid="button-tts-stop"
                >
                  <i className="fas fa-stop text-xs" />
                </motion.button>
              </div>
            )}
            
            {/* User Menu */}
            <div className="flex items-center space-x-3">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium text-gray-900" data-testid="text-user-name">
                  {(user as any)?.firstName || 'User'} {(user as any)?.lastName || ''}
                </p>
                <p className="text-xs text-gray-500" data-testid="text-user-role">
                  {(user as any)?.role === 'clinician' ? t('role.clinician') : 
                   (user as any)?.role === 'doctor' ? t('role.doctor') : 
                   (user as any)?.role === 'practitioner' ? t('role.practitioner') : 
                   (user as any)?.role === 'admin' ? t('role.admin') : t('role.patient')}
                </p>
              </div>
              <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center">
                <span className="text-sm font-medium" data-testid="text-user-initials">
                  {(user as any)?.firstName?.charAt(0) || 'U'}{(user as any)?.lastName?.charAt(0) || ''}
                </span>
              </div>
              
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.location.href = '/api/logout'}
                data-testid="button-logout"
              >
                {t('nav.sign_out')}
              </Button>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => window.location.href = '/api/logout'}
                className="text-gray-400 hover:text-gray-600"
                data-testid="button-logout"
              >
                <i className="fas fa-sign-out-alt"></i>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
