export interface Language {
  code: string;
  name: string;
  flag: string;
}

export const SUPPORTED_LANGUAGES: Language[] = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'iu', name: 'Inuktitut', flag: '🏔️' },
];

export const TRANSLATIONS = {
  en: {
    // Navigation
    'nav.title': 'NeuroBridge',
    'nav.subtitle': 'Mental Health Support Platform',
    'nav.logout': 'Logout',
    
    // Common
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.submit': 'Submit',
    'common.close': 'Close',
    'common.back': 'Back',
    'common.next': 'Next',
    
    // Chat
    'chat.title': 'NeuroBuddy',
    'chat.subtitle': 'Your personalized AI mental wellness companion',
    'chat.placeholder': 'Type your message here... or use voice input',
    'chat.send': 'Send',
    'chat.online': 'Online',
    'chat.welcome': "Hello! I'm NeuroBuddy, your personalized AI mental wellness companion. I remember our previous conversations and I'm here to provide tailored support. How are you feeling today?",
    
    // Assessments
    'assessments.title': 'Mental Health Assessments',
    'assessments.subtitle': 'Complete standardized screenings to track your mental health progress',
    'assessments.start': 'Start Assessment',
    'assessments.history': 'Assessment History',
    'assessments.no_history': 'No assessments completed yet',
    
    // Stress Tracking
    'stress.title': 'Stress Level Tracking',
    'stress.subtitle': 'Monitor your stress patterns and identify trends over time',
    'stress.current': 'How are you feeling right now?',
    'stress.record': 'Record Level',
    'stress.trends': 'Stress Trends',
    'stress.insights': 'Insights',
    'stress.recommendations': 'Recommendations',
    
    // Meditation
    'meditation.title': 'Guided Meditation',
    'meditation.subtitle': 'Personalized meditation sessions based on your current symptoms',
    'meditation.recommended': 'Recommended for You',
    'meditation.start_session': 'Start Session',
    'meditation.recent_sessions': 'Recent Sessions',
    
    // Crisis Resources
    'crisis.title': 'Crisis Resources',
    'crisis.emergency': 'Emergency: Call 911 or go to your nearest emergency room',
    'crisis.description': 'If you\'re experiencing a mental health emergency or having thoughts of self-harm, please reach out for immediate help.',
    
    // Risk Levels
    'risk.none': 'No Risk',
    'risk.mild': 'Mild Risk',
    'risk.moderate': 'Moderate Risk',
    'risk.high': 'High Risk',
  },
  
  fr: {
    // Navigation
    'nav.title': 'NeuroBridge',
    'nav.subtitle': 'Plateforme de Soutien en Santé Mentale',
    'nav.logout': 'Déconnexion',
    
    // Common
    'common.loading': 'Chargement...',
    'common.error': 'Erreur',
    'common.cancel': 'Annuler',
    'common.save': 'Sauvegarder',
    'common.submit': 'Soumettre',
    'common.close': 'Fermer',
    'common.back': 'Retour',
    'common.next': 'Suivant',
    
    // Chat
    'chat.title': 'NeuroBuddy',
    'chat.subtitle': 'Votre compagnon IA personnalisé de bien-être mental',
    'chat.placeholder': 'Tapez votre message ici... ou utilisez la saisie vocale',
    'chat.send': 'Envoyer',
    'chat.online': 'En ligne',
    'chat.welcome': "Bonjour! Je suis NeuroBuddy, votre compagnon IA personnalisé de bien-être mental. Je me souviens de nos conversations précédentes et je suis là pour vous offrir un soutien adapté. Comment vous sentez-vous aujourd'hui?",
    
    // Assessments
    'assessments.title': 'Évaluations de Santé Mentale',
    'assessments.subtitle': 'Complétez des dépistages standardisés pour suivre vos progrès',
    'assessments.start': 'Commencer l\'Évaluation',
    'assessments.history': 'Historique des Évaluations',
    'assessments.no_history': 'Aucune évaluation complétée encore',
    
    // Stress Tracking
    'stress.title': 'Suivi du Niveau de Stress',
    'stress.subtitle': 'Surveillez vos modèles de stress et identifiez les tendances',
    'stress.current': 'Comment vous sentez-vous maintenant?',
    'stress.record': 'Enregistrer le Niveau',
    'stress.trends': 'Tendances du Stress',
    'stress.insights': 'Aperçus',
    'stress.recommendations': 'Recommandations',
    
    // Meditation
    'meditation.title': 'Méditation Guidée',
    'meditation.subtitle': 'Sessions de méditation personnalisées basées sur vos symptômes actuels',
    'meditation.recommended': 'Recommandé pour Vous',
    'meditation.start_session': 'Commencer la Session',
    'meditation.recent_sessions': 'Sessions Récentes',
    
    // Crisis Resources
    'crisis.title': 'Ressources de Crise',
    'crisis.emergency': 'Urgence: Appelez le 911 ou rendez-vous à l\'urgence la plus proche',
    'crisis.description': 'Si vous vivez une urgence de santé mentale ou avez des pensées d\'automutilation, veuillez demander de l\'aide immédiatement.',
    
    // Risk Levels
    'risk.none': 'Aucun Risque',
    'risk.mild': 'Risque Léger',
    'risk.moderate': 'Risque Modéré',
    'risk.high': 'Risque Élevé',
  },
  
  iu: {
    // Navigation (placeholder - would need proper Inuktitut translations)
    'nav.title': 'NeuroBridge',
    'nav.subtitle': 'Mental Health Support Platform',
    'nav.logout': 'Logout',
    
    // Common
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.submit': 'Submit',
    'common.close': 'Close',
    'common.back': 'Back',
    'common.next': 'Next',
    
    // Note: These would need proper Inuktitut translations
    // For now, using English as placeholders
    'chat.title': 'NeuroBuddy',
    'chat.subtitle': 'Your personalized AI mental wellness companion',
    'chat.placeholder': 'Type your message here...',
    'chat.send': 'Send',
    'chat.online': 'Online',
    'chat.welcome': 'Hello! I am NeuroBuddy, here to support you.',
    
    'assessments.title': 'Mental Health Assessments',
    'assessments.subtitle': 'Complete screenings to track your progress',
    'assessments.start': 'Start Assessment',
    'assessments.history': 'Assessment History',
    'assessments.no_history': 'No assessments completed yet',
    
    'stress.title': 'Stress Level Tracking',
    'stress.subtitle': 'Monitor your stress patterns',
    'stress.current': 'How are you feeling right now?',
    'stress.record': 'Record Level',
    'stress.trends': 'Stress Trends',
    'stress.insights': 'Insights',
    'stress.recommendations': 'Recommendations',
    
    'meditation.title': 'Guided Meditation',
    'meditation.subtitle': 'Personalized meditation sessions',
    'meditation.recommended': 'Recommended for You',
    'meditation.start_session': 'Start Session',
    'meditation.recent_sessions': 'Recent Sessions',
    
    'crisis.title': 'Crisis Resources',
    'crisis.emergency': 'Emergency: Call 911',
    'crisis.description': 'If you need immediate help, please reach out.',
    
    'risk.none': 'No Risk',
    'risk.mild': 'Mild Risk',
    'risk.moderate': 'Moderate Risk',
    'risk.high': 'High Risk',
  },
};

export function translate(key: string, language: string = 'en'): string {
  const translations = TRANSLATIONS[language as keyof typeof TRANSLATIONS] || TRANSLATIONS.en;
  return translations[key as keyof typeof translations] || key;
}

export function detectLanguage(text: string): string {
  // Simple language detection based on common words
  // In a real implementation, you'd use a proper language detection library
  
  const frenchWords = ['le', 'la', 'de', 'et', 'à', 'un', 'il', 'être', 'avoir', 'que', 'pour', 'dans', 'ce', 'son', 'une', 'sur', 'avec', 'ne', 'se', 'pas', 'tout', 'plus', 'par', 'grand', 'en', 'une', 'être', 'et', 'à', 'je', 'avoir', 'de', 'faire', 'le', 'vous', 'que', 'il', 'son', 'me', 'comme'];
  
  const words = text.toLowerCase().split(/\s+/);
  const frenchWordCount = words.filter(word => frenchWords.includes(word)).length;
  
  if (frenchWordCount > words.length * 0.3) {
    return 'fr';
  }
  
  return 'en'; // Default to English
}

export function getCurrentLanguage(): string {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('language') || navigator.language.split('-')[0] || 'en';
  }
  return 'en';
}

export function setCurrentLanguage(language: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('language', language);
  }
}
