import { useState, useEffect, createContext, useContext } from 'react';

// Supported languages
export const SUPPORTED_LANGUAGES = {
  en: { code: 'en', name: 'English', flag: '🇺🇸', nativeName: 'English' },
  fr: { code: 'fr', name: 'French', flag: '🇫🇷', nativeName: 'Français' },
  iu: { code: 'iu', name: 'Inuktitut', flag: '🏔️', nativeName: 'ᐃᓄᒃᑎᑐᑦ' },
  es: { code: 'es', name: 'Spanish', flag: '🇪🇸', nativeName: 'Español' },
  pt: { code: 'pt', name: 'Portuguese', flag: '🇵🇹', nativeName: 'Português' },
  hi: { code: 'hi', name: 'Hindi', flag: '🇮🇳', nativeName: 'हिन्दी' },
  pa: { code: 'pa', name: 'Punjabi', flag: '🇮🇳', nativeName: 'ਪੰਜਾਬੀ' },
  zh: { code: 'zh', name: 'Mandarin', flag: '🇨🇳', nativeName: '中文' },
  yue: { code: 'yue', name: 'Cantonese', flag: '🇭🇰', nativeName: '粵語' },
  de: { code: 'de', name: 'German', flag: '🇩🇪', nativeName: 'Deutsch' },
  bn: { code: 'bn', name: 'Bengali', flag: '🇧🇩', nativeName: 'বাংলা' },
  ar: { code: 'ar', name: 'Arabic', flag: '🇸🇦', nativeName: 'العربية' },
} as const;

export type LanguageCode = keyof typeof SUPPORTED_LANGUAGES;

// Translation keys and their types
export interface Translations {
  // Navigation
  'nav.home': string;
  'nav.chat': string;
  'nav.assessments': string;
  'nav.stress_tracking': string;
  'nav.meditation': string;
  'nav.crisis_resources': string;
  'nav.wearable_devices': string;
  'nav.clinical_dashboard': string;
  'nav.download': string;
  'nav.sign_out': string;
  
  // Common
  'common.loading': string;
  'common.error': string;
  'common.save': string;
  'common.cancel': string;
  'common.submit': string;
  'common.continue': string;
  'common.back': string;
  'common.next': string;
  'common.required': string;
  'common.optional': string;
  'common.yes': string;
  'common.no': string;
  
  // Landing page
  'landing.title': string;
  'landing.subtitle': string;
  'landing.description': string;
  'landing.get_started': string;
  'landing.sign_in': string;
  'landing.create_account': string;
  'landing.crisis_support': string;
  'landing.crisis_description': string;
  'landing.ai_chat_description': string;
  'landing.assessments_description': string;
  'landing.progress_tracking': string;
  'landing.progress_tracking_description': string;
  'landing.culturally_informed_title': string;
  'landing.culturally_informed_description': string;
  'landing.secure_auth': string;
  
  // Signup
  'signup.title': string;
  'signup.subtitle': string;
  'signup.patient': string;
  'signup.healthcare_professional': string;
  'signup.patient_description': string;
  'signup.healthcare_description': string;
  'signup.first_name': string;
  'signup.last_name': string;
  'signup.email': string;
  'signup.role': string;
  'signup.license_number': string;
  'signup.province': string;
  'signup.language': string;
  'signup.emergency_contact': string;
  'signup.emergency_contact_description': string;
  'signup.emergency_contact_name': string;
  'signup.emergency_contact_phone': string;
  'signup.emergency_contact_email': string;
  'signup.emergency_contact_relationship': string;
  'signup.privacy_consent': string;
  'signup.create_account': string;
  'signup.already_have_account': string;
  'signup.validate_license': string;
  'signup.license_validated': string;
  'signup.license_validation_required': string;
  'signup.emergency_contact_consent': string;
  'signup.data_processing_consent': string;
  'signup.gdpr_consent': string;
  'signup.quebec_law25_consent': string;
  'signup.privacy_notice': string;
  
  // Roles
  'role.doctor': string;
  'role.practitioner': string;
  'role.clinician': string;
  'role.admin': string;
  'role.patient': string;
  'role.user': string;
  
  // Mental Health
  'mental_health.assessments': string;
  'mental_health.stress_tracking': string;
  'mental_health.meditation': string;
  'mental_health.crisis_resources': string;
  'mental_health.ai_chat': string;
  
  // Error messages
  'error.required_field': string;
  'error.invalid_email': string;
  'error.license_required': string;
  'error.emergency_contact_required': string;
  'error.consent_required': string;
  
  // Success messages
  'success.account_created': string;
  'success.license_validated': string;
  'success.data_saved': string;
  
  // Text-to-Speech
  'tts.pageReader': string;
  'tts.readPage': string;
  'tts.pause': string;
  'tts.resume': string;
  'tts.stop': string;
  'tts.speaking': string;
  'tts.paused': string;
}

// English translations (default)
const EN_TRANSLATIONS: Translations = {
  // Navigation
  'nav.home': 'Home',
  'nav.chat': 'AI Chat',
  'nav.assessments': 'Assessments',
  'nav.stress_tracking': 'Stress Tracking',
  'nav.meditation': 'Meditation',
  'nav.crisis_resources': 'Crisis Resources',
  'nav.wearable_devices': 'Wearable Devices',
  'nav.clinical_dashboard': 'Clinical Dashboard',
  'nav.download': 'Download',
  'nav.sign_out': 'Sign Out',
  
  // Common
  'common.loading': 'Loading...',
  'common.error': 'Error',
  'common.save': 'Save',
  'common.cancel': 'Cancel',
  'common.submit': 'Submit',
  'common.continue': 'Continue',
  'common.back': 'Back',
  'common.next': 'Next',
  'common.required': 'Required',
  'common.optional': 'Optional',
  'common.yes': 'Yes',
  'common.no': 'No',
  
  // Landing page
  'landing.title': 'NeuroBridge',
  'landing.subtitle': 'Mental Health Support Platform',
  'landing.description': 'Privacy-first, multilingual AI chatbot platform for early detection and supportive intervention for anxiety, depression, and PTSD.',
  'landing.get_started': 'Get Started',
  'landing.sign_in': 'Sign In',
  'landing.create_account': 'Create Account',
  'landing.crisis_support': 'Crisis Support',
  'landing.crisis_description': 'If you\'re experiencing a mental health emergency, please reach out immediately',
  'landing.ai_chat_description': 'Multilingual AI companion providing 24/7 emotional support and guidance',
  'landing.assessments_description': 'Standardized screening tools including PHQ-9, GAD-7, and PC-PTSD-5',
  'landing.progress_tracking': 'Progress Tracking',
  'landing.progress_tracking_description': 'Visual stress tracking and meditation progress with wearable integration',
  'landing.culturally_informed_title': 'Culturally Informed Mental Health Care',
  'landing.culturally_informed_description': 'Our platform provides privacy-first, consent-driven mental health support with specialized resources for youth, veterans, and Indigenous communities. Access multilingual support, evidence-based assessments, and guided meditation tailored to your cultural background and needs.',
  'landing.secure_auth': 'Secure authentication powered by privacy-first technology',
  
  // Signup
  'signup.title': 'Join NeuroBridge',
  'signup.subtitle': 'Create your account to access mental health support and resources',
  'signup.patient': 'Patient',
  'signup.healthcare_professional': 'Healthcare Professional',
  'signup.patient_description': 'Seeking mental health support',
  'signup.healthcare_description': 'Doctor, Practitioner, or Admin',
  'signup.first_name': 'First Name',
  'signup.last_name': 'Last Name',
  'signup.email': 'Email Address',
  'signup.role': 'Professional Role',
  'signup.license_number': 'License Number',
  'signup.province': 'Province/Territory',
  'signup.language': 'Preferred Language',
  'signup.emergency_contact': 'Emergency Contact Information',
  'signup.emergency_contact_description': 'This information is required for crisis intervention and emergency notifications.',
  'signup.emergency_contact_name': 'Emergency Contact Name',
  'signup.emergency_contact_phone': 'Phone Number',
  'signup.emergency_contact_email': 'Email Address',
  'signup.emergency_contact_relationship': 'Relationship',
  'signup.privacy_consent': 'Privacy and Data Consent',
  'signup.create_account': 'Create Account',
  'signup.already_have_account': 'Already have an account?',
  'signup.validate_license': 'Validate',
  'signup.license_validated': 'License validated',
  'signup.license_validation_required': 'License validation required',
  'signup.emergency_contact_consent': 'I authorize NeuroBridge to contact my emergency contact in case of crisis or emergency situations',
  'signup.data_processing_consent': 'I consent to the processing of my personal data for mental health support services',
  'signup.gdpr_consent': 'I acknowledge and consent to GDPR data protection regulations',
  'signup.quebec_law25_consent': 'I acknowledge and consent to Quebec Law 25 privacy protection requirements',
  'signup.privacy_notice': 'Your data is encrypted and protected according to healthcare privacy standards. You can withdraw consent at any time through your account settings.',
  
  // Roles
  'role.doctor': 'Doctor',
  'role.practitioner': 'Practitioner',
  'role.clinician': 'Clinician',
  'role.admin': 'Administrator',
  'role.patient': 'Patient',
  'role.user': 'User',
  
  // Mental Health
  'mental_health.assessments': 'Mental Health Assessments',
  'mental_health.stress_tracking': 'Stress Tracking',
  'mental_health.meditation': 'Guided Meditation',
  'mental_health.crisis_resources': 'Crisis Resources',
  'mental_health.ai_chat': 'AI Chat Support',
  
  // Error messages
  'error.required_field': 'This field is required',
  'error.invalid_email': 'Please enter a valid email address',
  'error.license_required': 'License number is required for healthcare professionals',
  'error.emergency_contact_required': 'Emergency contact information is required for patients',
  'error.consent_required': 'Consent is required to proceed',
  
  // Success messages
  'success.account_created': 'Your account has been created successfully',
  'success.license_validated': 'Your medical license has been validated successfully',
  'success.data_saved': 'Your data has been saved successfully',
  
  // Text-to-Speech
  'tts.pageReader': 'Page Reader',
  'tts.readPage': 'Read Page',
  'tts.pause': 'Pause',
  'tts.resume': 'Resume',
  'tts.stop': 'Stop',
  'tts.speaking': 'Speaking...',
  'tts.paused': 'Paused',
};

// French translations
const FR_TRANSLATIONS: Translations = {
  // Navigation
  'nav.home': 'Accueil',
  'nav.chat': 'Chat IA',
  'nav.assessments': 'Évaluations',
  'nav.stress_tracking': 'Suivi du Stress',
  'nav.meditation': 'Méditation',
  'nav.crisis_resources': 'Ressources de Crise',
  'nav.wearable_devices': 'Appareils Portables',
  'nav.clinical_dashboard': 'Tableau de Bord Clinique',
  'nav.download': 'Télécharger',
  'nav.sign_out': 'Se Déconnecter',
  
  // Common
  'common.loading': 'Chargement...',
  'common.error': 'Erreur',
  'common.save': 'Sauvegarder',
  'common.cancel': 'Annuler',
  'common.submit': 'Soumettre',
  'common.continue': 'Continuer',
  'common.back': 'Retour',
  'common.next': 'Suivant',
  'common.required': 'Obligatoire',
  'common.optional': 'Optionnel',
  'common.yes': 'Oui',
  'common.no': 'Non',
  
  // Landing page
  'landing.title': 'NeuroBridge',
  'landing.subtitle': 'Plateforme de Soutien en Santé Mentale',
  'landing.description': 'Plateforme de chatbot IA multilingue axée sur la confidentialité pour la détection précoce et l\'intervention de soutien pour l\'anxiété, la dépression et le TSPT.',
  'landing.get_started': 'Commencer',
  'landing.sign_in': 'Se Connecter',
  'landing.create_account': 'Créer un Compte',
  'landing.crisis_support': 'Soutien de Crise',
  'landing.crisis_description': 'Si vous vivez une urgence de santé mentale, veuillez nous contacter immédiatement',
  'landing.ai_chat_description': 'Compagnon IA multilingue offrant un soutien émotionnel et des conseils 24h/24 et 7j/7',
  'landing.assessments_description': 'Outils de dépistage standardisés incluant PHQ-9, GAD-7 et PC-PTSD-5',
  'landing.progress_tracking': 'Suivi des Progrès',
  'landing.progress_tracking_description': 'Suivi visuel du stress et des progrès de méditation avec intégration d\'appareils portables',
  'landing.culturally_informed_title': 'Soins de Santé Mentale Culturellement Informés',
  'landing.culturally_informed_description': 'Notre plateforme offre un soutien en santé mentale axé sur la confidentialité et le consentement avec des ressources spécialisées pour les jeunes, les anciens combattants et les communautés autochtones. Accédez au soutien multilingue, aux évaluations fondées sur des preuves et à la méditation guidée adaptée à votre contexte culturel et à vos besoins.',
  'landing.secure_auth': 'Authentification sécurisée alimentée par une technologie axée sur la confidentialité',
  
  // Signup
  'signup.title': 'Rejoignez NeuroBridge',
  'signup.subtitle': 'Créez votre compte pour accéder au soutien et aux ressources en santé mentale',
  'signup.patient': 'Patient',
  'signup.healthcare_professional': 'Professionnel de la Santé',
  'signup.patient_description': 'Recherche de soutien en santé mentale',
  'signup.healthcare_description': 'Médecin, Praticien ou Administrateur',
  'signup.first_name': 'Prénom',
  'signup.last_name': 'Nom de Famille',
  'signup.email': 'Adresse Courriel',
  'signup.role': 'Rôle Professionnel',
  'signup.license_number': 'Numéro de Licence',
  'signup.province': 'Province/Territoire',
  'signup.language': 'Langue Préférée',
  'signup.emergency_contact': 'Informations de Contact d\'Urgence',
  'signup.emergency_contact_description': 'Ces informations sont requises pour l\'intervention de crise et les notifications d\'urgence.',
  'signup.emergency_contact_name': 'Nom du Contact d\'Urgence',
  'signup.emergency_contact_phone': 'Numéro de Téléphone',
  'signup.emergency_contact_email': 'Adresse Courriel',
  'signup.emergency_contact_relationship': 'Relation',
  'signup.privacy_consent': 'Consentement à la Confidentialité et aux Données',
  'signup.create_account': 'Créer un Compte',
  'signup.already_have_account': 'Vous avez déjà un compte?',
  'signup.validate_license': 'Valider',
  'signup.license_validated': 'Licence validée',
  'signup.license_validation_required': 'Validation de licence requise',
  'signup.emergency_contact_consent': 'J\'autorise NeuroBridge à contacter mon contact d\'urgence en cas de crise ou de situations d\'urgence',
  'signup.data_processing_consent': 'Je consens au traitement de mes données personnelles pour les services de soutien en santé mentale',
  'signup.gdpr_consent': 'Je reconnais et consens aux réglementations de protection des données RGPD',
  'signup.quebec_law25_consent': 'Je reconnais et consens aux exigences de protection de la vie privée de la Loi 25 du Québec',
  'signup.privacy_notice': 'Vos données sont cryptées et protégées selon les normes de confidentialité des soins de santé. Vous pouvez retirer votre consentement à tout moment via les paramètres de votre compte.',
  
  // Roles
  'role.doctor': 'Médecin',
  'role.practitioner': 'Praticien',
  'role.clinician': 'Clinicien',
  'role.admin': 'Administrateur',
  'role.patient': 'Patient',
  'role.user': 'Utilisateur',
  
  // Mental Health
  'mental_health.assessments': 'Évaluations de Santé Mentale',
  'mental_health.stress_tracking': 'Suivi du Stress',
  'mental_health.meditation': 'Méditation Guidée',
  'mental_health.crisis_resources': 'Ressources de Crise',
  'mental_health.ai_chat': 'Soutien Chat IA',
  
  // Error messages
  'error.required_field': 'Ce champ est obligatoire',
  'error.invalid_email': 'Veuillez entrer une adresse courriel valide',
  'error.license_required': 'Le numéro de licence est requis pour les professionnels de la santé',
  'error.emergency_contact_required': 'Les informations de contact d\'urgence sont requises pour les patients',
  'error.consent_required': 'Le consentement est requis pour continuer',
  
  // Success messages
  'success.account_created': 'Votre compte a été créé avec succès',
  'success.license_validated': 'Votre licence médicale a été validée avec succès',
  'success.data_saved': 'Vos données ont été sauvegardées avec succès',
  
  // Text-to-Speech
  'tts.pageReader': 'Lecteur de Page',
  'tts.readPage': 'Lire la Page',
  'tts.pause': 'Pause',
  'tts.resume': 'Reprendre',
  'tts.stop': 'Arrêter',
  'tts.speaking': 'En train de parler...',
  'tts.paused': 'En pause',
};

// Inuktitut translations
const IU_TRANSLATIONS: Translations = {
  // Navigation
  'nav.home': 'ᐊᖏᕐᕋᖅ',
  'nav.chat': 'ᐅᖃᖃᑎᒌᓐᓂᖅ AI',
  'nav.assessments': 'ᖃᐅᔨᓴᖅᑕᐅᔾᔪᑏᑦ',
  'nav.stress_tracking': 'ᐊᓂᐊᓂᐊᖅᑐᖅᑕᐅᓂᖅ ᖃᐅᔨᒪᓂᖅ',
  'nav.meditation': 'ᐃᓱᒪᒃᓴᙱᓐᓂᖅ',
  'nav.crisis_resources': 'ᐊᒃᑐᐊᓂᖅᓴᐃᑦ ᐱᔨᑦᑎᕋᐅᑏᑦ',
  'nav.wearable_devices': 'ᐊᓐᓂᕐᓇᖅᑐᑦ ᓴᓇᔨᐅᑏᑦ',
  'nav.clinical_dashboard': 'ᐋᓐᓂᐊᖃᕐᓇᓐᓂᓕᕆᔨᒃᑯᑦ ᑕᑯᒃᓴᐅᑎᖓ',
  'nav.download': 'ᐃᑎᔪᖅ',
  'nav.sign_out': 'ᐊᓂᒃᑲᓐᓂᖅ',
  
  // Common
  'common.loading': 'ᐃᑎᔪᖅ...',
  'common.error': 'ᐊᔾᔨᒌᖏᑦᑐᖅ',
  'common.save': 'ᓇᓗᓇᐃᒃᑯᑕᐅᓂᖅ',
  'common.cancel': 'ᓄᖅᑲᖅᑎᑦᑎᓂᖅ',
  'common.submit': 'ᐊᔭᐅᖅᑐᖅ',
  'common.continue': 'ᐱᒋᐊᕈᑕᐅᓂᖅ',
  'common.back': 'ᐅᑎᕈᑕᐅᓂᖅ',
  'common.next': 'ᑭᖑᓂᑦᑎᐊᖅ',
  'common.required': 'ᐱᔭᕆᐊᖃᖅᑐᖅ',
  'common.optional': 'ᐱᔭᕆᐊᖃᙱᑦᑐᖅ',
  'common.yes': 'ᐄ',
  'common.no': 'ᐋᒃᑲ',
  
  // Landing page
  'landing.title': 'NeuroBridge',
  'landing.subtitle': 'ᐃᓱᒪᒃᑯᑦ ᐋᓐᓂᐊᖃᕐᓇᓐᓂᓕᕆᓂᕐᒧᑦ ᐃᑲᔪᖅᑐᐃᔨ',
  'landing.description': 'ᓴᐳᔾᔨᔪᒪᓂᖅ-ᓯᕗᓪᓕᖅᐹᖅ, ᐅᖃᐅᓯᓕᒫᖅᓯᐅᖅᑐᖅ AI ᐅᖃᖃᑎᒌᖅᑐᑦ ᖃᐅᔨᓴᖅᑕᐅᔾᔪᑎᒋᔭᐅᔪᑦ ᐊᒻᒪ ᐃᑲᔪᖅᑐᐃᔨᒋᔭᐅᔪᑦ ᐊᓂᐊᓂᖅ, ᐃᓱᒪᖃᙱᓐᓂᖅ, ᐊᒻᒪ PTSD-ᒧᑦ.',
  'landing.get_started': 'ᐱᒋᐊᕈᖅ',
  'landing.sign_in': 'ᐃᓯᕈᖅ',
  'landing.create_account': 'ᐱᓕᕆᔾᔪᑎᒥᒃ ᓴᓇᔪᖅ',
  'landing.crisis_support': 'ᐊᒃᑐᐊᓂᖅᓴᐃᑦ ᐃᑲᔪᖅᑐᐃᔾᔪᑎᖏᑦ',
  'landing.crisis_description': 'ᐃᓱᒪᒃᑯᑦ ᐋᓐᓂᐊᖃᕐᓇᓐᓂᓕᕆᓂᖅ ᐊᒃᑐᐊᓂᖅᓴᐃᑦ ᐱᔪᒪᔪᐃᑦ, ᑐᒃᓯᕋᐅᑎᔭᐃᑦ ᒫᓐᓇᐅᔭᖅ',
  'landing.ai_chat_description': 'ᐅᖃᐅᓯᓕᒫᓂ AI ᐃᑲᔪᖅᑐᖅ 24/7 ᐃᓱᒪᒃᑯᑦ ᐃᑲᔪᖅᓱᖅᑐᖅ ᐊᒻᒪ ᐅᖃᐅᓯᖃᖅᑐᖅ',
  'landing.assessments_description': 'ᖃᐅᔨᓴᖅᑕᐅᔾᔪᑏᑦ ᐃᓚᖃᖅᑐᑦ PHQ-9, GAD-7, ᐊᒻᒪ PC-PTSD-5',
  'landing.progress_tracking': 'ᐱᕙᓪᓕᐊᓂᖅ ᖃᐅᔨᒪᓂᖅ',
  'landing.progress_tracking_description': 'ᐊᓂᐊᓂᐊᖅᑐᖅᑕᐅᓂᖅ ᖃᐅᔨᒪᓂᖅ ᐊᒻᒪ ᐃᓱᒪᒃᓴᙱᓐᓂᖅ ᐱᕙᓪᓕᐊᓂᖅ ᐊᓐᓂᕐᓇᖅᑐᑦ ᓴᓇᔨᐅᑎᓂᒃ',
  'landing.culturally_informed_title': 'ᐃᓕᖅᑯᓯᓕᒫᒃᑯᑦ ᖃᐅᔨᒪᔭᖅᑐᑦ ᐃᓱᒪᒃᑯᑦ ᐋᓐᓂᐊᖅᑐᓕᕆᓂᖅ',
  'landing.culturally_informed_description': 'ᐅᕙᑦᑎᓐᓄᑦ ᐱᓕᕆᐊᖑᔪᖅ ᓴᐳᒻᒥᔭᐅᓂᖅ-ᓯᕗᓪᓕᖅᐹᖑᔪᖅ, ᐊᖏᖅᓯᒪᓂᒃᑯᑦ-ᐊᖏᕈᑕᐅᔪᖅ ᐃᓱᒪᒃᑯᑦ ᐋᓐᓂᐊᖅᑐᓕᕆᓂᖅ ᐃᑲᔪᖅᓱᖅᑐᖅ ᐃᓄᓐᓂᒃ ᒪᒃᑯᒃᑐᓂᒃ, ᓄᓇᖃᖅᑳᖅᓯᒪᔪᓂᒃ, ᐊᒻᒪ ᓄᓇᖃᖅᑳᖅᓯᒪᔪᓂᒃ.',
  'landing.secure_auth': 'ᓴᐳᒻᒥᔭᐅᓂᖅ ᖃᐅᔨᒪᔭᐅᓂᖅ ᓴᐳᒻᒥᔭᐅᓂᖅ-ᓯᕗᓪᓕᖅᐹᖑᔪᖅ ᐱᖁᑎᒃᑯᑦ',
  
  // Signup
  'signup.title': 'NeuroBridge-ᒧᑦ ᐃᓯᖃᑦᑕᖅ',
  'signup.subtitle': 'ᐃᓱᒪᒃᑯᑦ ᐋᓐᓂᐊᖃᕐᓇᓐᓂᓕᕆᓂᖅ ᐃᑲᔪᖅᑐᐃᔾᔪᑎᖏᓐᓄᑦ ᐊᒻᒪ ᐱᔨᑦᑎᕋᐅᑎᓄᑦ ᐃᓯᔪᒪᓂᕐᒧᑦ ᐱᓕᕆᔾᔪᑎᒥᒃ ᓴᓇᔪᖅ',
  'signup.patient': 'ᐋᓐᓂᐊᖃᕐᓇᓐᓂᓕᖕᒥᒃ ᐱᔪᖅ',
  'signup.healthcare_professional': 'ᐋᓐᓂᐊᖃᕐᓇᓐᓂᓕᕆᔨ',
  'signup.patient_description': 'ᐃᓱᒪᒃᑯᑦ ᐋᓐᓂᐊᖃᕐᓇᓐᓂᓕᕆᓂᖅ ᐃᑲᔪᖅᑐᐃᔾᔪᑎᒥᒃ ᐱᔪᒪᔪᖅ',
  'signup.healthcare_description': 'ᐋᓐᓂᐊᖃᕐᓇᓐᓂᓕᕆᔨ, ᐱᓕᕆᔨ, ᐅᕝᕙᓘᓐᓃᑦ ᐊᐅᓚᑦᑎᔨ',
  'signup.first_name': 'ᓯᕗᓪᓕᖅᐹᖅ ᐊᑎᖅ',
  'signup.last_name': 'ᐅᐱᒍᓱᒃᑕᐅᔪᖅ ᐊᑎᖅ',
  'signup.email': 'ᖃᕆᑕᐅᔭᒃᑯᑦ ᐅᖄᓚᐅᑎᖅ',
  'signup.role': 'ᐃᖅᑲᓇᐃᔮᒃᓴᖅ',
  'signup.license_number': 'ᐱᔪᓐᓇᐅᑎᒃᓴᐃᑦ ᓈᓴᐅᑎᖓ',
  'signup.province': 'ᓄᓇᓕᒃ/ᓄᓇᒥᒃ',
  'signup.language': 'ᐊᑐᕈᒪᔭᐅᔪᖅ ᐅᖃᐅᓯᖅ',
  'signup.emergency_contact': 'ᐊᒃᑐᐊᓂᖅᓴᐃᑦ ᑐᓴᕈᑎᖏᑦ',
  'signup.emergency_contact_description': 'ᑖᒃᑯᐊ ᑐᓴᕈᑎᒋᔭᐅᔪᑦ ᐱᔭᕆᐊᖃᖅᑐᑦ ᐊᒃᑐᐊᓂᖅᓴᐃᑦ ᐊᒻᒪ ᐊᒃᑐᐊᓂᖅᓴᐃᑦ ᖃᐅᔨᒪᔾᔪᑎᒋᔭᐅᔪᓄᑦ.',
  'signup.emergency_contact_name': 'ᐊᒃᑐᐊᓂᖅᓴᐃᑦ ᐊᑎᖓ',
  'signup.emergency_contact_phone': 'ᐅᖄᓚᐅᑎᒃᓴᖅ',
  'signup.emergency_contact_email': 'ᖃᕆᑕᐅᔭᒃᑯᑦ ᐅᖄᓚᐅᑎᖅ',
  'signup.emergency_contact_relationship': 'ᐊᑦᑐᐊᖃᑎᒌᓐᓂᖅ',
  'signup.privacy_consent': 'ᓴᐳᔾᔨᓂᖅ ᐊᒻᒪ ᑐᓴᕈᑎᒋᔭᐅᔪᑦ ᐊᖏᖅᓯᒪᓂᖅ',
  'signup.create_account': 'ᐱᓕᕆᔾᔪᑎᒥᒃ ᓴᓇᔪᖅ',
  'signup.already_have_account': 'ᐱᓕᕆᔾᔪᑎᖃᖅᐱᑦ?',
  'signup.validate_license': 'ᖃᐅᔨᓴᖅᑕᐅᓂᖅ',
  'signup.license_validated': 'ᐱᔪᓐᓇᐅᑎᒃᓴᖅ ᖃᐅᔨᓴᖅᑕᐅᔪᖅ',
  'signup.license_validation_required': 'ᐱᔪᓐᓇᐅᑎᒃᓴᖅ ᖃᐅᔨᓴᖅᑕᐅᔭᕆᐊᖃᖅᑐᖅ',
  'signup.emergency_contact_consent': 'ᐅᕙᓐᓄᑦ NeuroBridge ᐊᒃᑐᐊᓂᖅᓴᐃᑦ ᑐᓴᕈᑎᒋᔭᐅᔪᓄᑦ ᐅᖃᖃᑎᒋᔭᐅᓂᖏᓐᓄᑦ ᐊᒃᑐᐊᓂᖅᓴᐃᑦ ᐅᕝᕙᓘᓐᓃᑦ ᐊᒃᑐᐊᓂᖅᓴᐃᑦ ᐱᔪᒪᔪᐃᑦ',
  'signup.data_processing_consent': 'ᐅᕙᓐᓄᑦ ᐃᓄᒃᑎᑐᑦ ᑐᓴᕈᑎᒋᔭᐅᔪᑦ ᐊᐅᓚᔾᔭᒋᐊᖃᖅᑐᑦ ᐃᓱᒪᒃᑯᑦ ᐋᓐᓂᐊᖃᕐᓇᓐᓂᓕᕆᓂᖅ ᐃᑲᔪᖅᑐᐃᔾᔪᑎᖏᓐᓄᑦ',
  'signup.gdpr_consent': 'ᐅᕙᓐᓄᑦ ᖃᐅᔨᒪᔭᐅᓂᖅ ᐊᒻᒪ ᐊᖏᖅᓯᒪᓂᖅ GDPR ᑐᓴᕈᑎᒋᔭᐅᔪᑦ ᓴᐳᔾᔨᓂᖅ ᒪᓕᒐᖏᓐᓄᑦ',
  'signup.quebec_law25_consent': 'ᐅᕙᓐᓄᑦ ᖃᐅᔨᒪᔭᐅᓂᖅ ᐊᒻᒪ ᐊᖏᖅᓯᒪᓂᖅ ᑯᐸᒃ ᒪᓕᒐ 25 ᓴᐳᔾᔨᓂᖅ ᒪᓕᒐᖏᓐᓄᑦ',
  'signup.privacy_notice': 'ᑐᓴᕈᑎᒋᔭᐅᔪᑦ ᓇᓗᓇᐃᔭᖅᑕᐅᓯᒪᔪᑦ ᐊᒻᒪ ᓴᐳᔾᔨᔭᐅᔪᑦ ᐋᓐᓂᐊᖃᕐᓇᓐᓂᓕᕆᓂᖅ ᓴᐳᔾᔨᓂᖅ ᒪᓕᒐᖏᑦ ᒪᓕᖓᑦ. ᐊᖏᖅᓯᒪᓂᖅ ᐲᔭᖅᑎᑦᑎᔪᓐᓇᖅᐳᑎᑦ ᖃᓄᐃᑦᑐᒥᒃ ᐃᖅᑲᓇᐃᔮᒃᓴᖅ ᐋᖅᑭᒋᐊᕈᑎᒃᑯᑦ.',
  
  // Roles
  'role.doctor': 'ᐋᓐᓂᐊᖃᕐᓇᓐᓂᓕᕆᔨ',
  'role.practitioner': 'ᐱᓕᕆᔨ',
  'role.clinician': 'ᐋᓐᓂᐊᖃᕐᓇᓐᓂᓕᕆᔨᒃᑯᑦ',
  'role.admin': 'ᐊᐅᓚᑦᑎᔨ',
  'role.patient': 'ᐋᓐᓂᐊᖃᕐᓇᓐᓂᓕᖕᒥᒃ ᐱᔪᖅ',
  'role.user': 'ᐊᑐᖅᑎ',
  
  // Mental Health
  'mental_health.assessments': 'ᐃᓱᒪᒃᑯᑦ ᐋᓐᓂᐊᖃᕐᓇᓐᓂᓕᕆᓂᖅ ᖃᐅᔨᓴᖅᑕᐅᔾᔪᑎᒋᔭᐅᔪᑦ',
  'mental_health.stress_tracking': 'ᐊᓂᐊᓂᐊᖅᑐᖅᑕᐅᓂᖅ ᖃᐅᔨᒪᓂᖅ',
  'mental_health.meditation': 'ᐃᓕᓐᓂᐊᖅᑎᑕᐅᔪᖅ ᐃᓱᒪᒃᓴᙱᓐᓂᖅ',
  'mental_health.crisis_resources': 'ᐊᒃᑐᐊᓂᖅᓴᐃᑦ ᐱᔨᑦᑎᕋᐅᑏᑦ',
  'mental_health.ai_chat': 'AI ᐅᖃᖃᑎᒌᖅᑐᑦ ᐃᑲᔪᖅᑐᐃᔾᔪᑎᖏᑦ',
  
  // Error messages
  'error.required_field': 'ᑖᓐᓇ ᐱᔭᕆᐊᖃᖅᑐᖅ',
  'error.invalid_email': 'ᐃᓕᔭᐅᔪᓐᓇᖅᑐᒥᒃ ᖃᕆᑕᐅᔭᒃᑯᑦ ᐅᖄᓚᐅᑎᒥᒃ ᐃᓯᔭᐅᒃ',
  'error.license_required': 'ᐱᔪᓐᓇᐅᑎᒃᓴᐃᑦ ᓈᓴᐅᑎᖓ ᐱᔭᕆᐊᖃᖅᑐᖅ ᐋᓐᓂᐊᖃᕐᓇᓐᓂᓕᕆᔨᓄᑦ',
  'error.emergency_contact_required': 'ᐊᒃᑐᐊᓂᖅᓴᐃᑦ ᑐᓴᕈᑎᖏᑦ ᐱᔭᕆᐊᖃᖅᑐᑦ ᐋᓐᓂᐊᖃᕐᓇᓐᓂᓕᖕᒥᒃ ᐱᔪᓄᑦ',
  'error.consent_required': 'ᐊᖏᖅᓯᒪᓂᖅ ᐱᔭᕆᐊᖃᖅᑐᖅ ᐱᒋᐊᕈᑎᒋᓂᐊᖅᑕᖓᓄᑦ',
  
  // Success messages
  'success.account_created': 'ᐱᓕᕆᔾᔪᑎᒃᓯ ᓴᓇᔭᐅᓯᒪᔪᖅ ᐱᔪᓐᓇᐅᑎᓕᒃ',
  'success.license_validated': 'ᐋᓐᓂᐊᖃᕐᓇᓐᓂᓕᕆᔨᒃᑯᑦ ᐱᔪᓐᓇᐅᑎᒃᓯ ᖃᐅᔨᓴᖅᑕᐅᓯᒪᔪᖅ ᐱᔪᓐᓇᐅᑎᓕᒃ',
  'success.data_saved': 'ᑐᓴᕈᑎᒋᔭᐃᑦ ᓇᓗᓇᐃᒃᑯᑕᐅᓯᒪᔪᑦ ᐱᔪᓐᓇᐅᑎᓕᒃ',
  
  // Text-to-Speech
  'tts.pageReader': 'ᐊᓪᓚᖅᑐᖅ ᐅᖃᐅᓯᖅᑐᖅ',
  'tts.readPage': 'ᐊᓪᓚᖅᑐᖅ ᐅᖃᐅᓯᖃᖅᐳᖅ',
  'tts.pause': 'ᓄᖅᑲᖅᑎᒃ',
  'tts.resume': 'ᐱᒋᐊᖅᑐᖅ',
  'tts.stop': 'ᓄᖅᑲᖅᑎᒃ',
  'tts.speaking': 'ᐅᖃᐅᓯᖃᖅᐳᖅ...',
  'tts.paused': 'ᓄᖅᑲᖅᑕᐅᓯᒪᔪᖅ',
};

// Create translations map
const TRANSLATIONS: Record<LanguageCode, Translations> = {
  en: EN_TRANSLATIONS,
  fr: FR_TRANSLATIONS,
  iu: IU_TRANSLATIONS,
  // Add basic translations for other languages (can be expanded later)
  es: { ...EN_TRANSLATIONS }, // TODO: Add Spanish translations
  pt: { ...EN_TRANSLATIONS }, // TODO: Add Portuguese translations
  hi: { ...EN_TRANSLATIONS }, // TODO: Add Hindi translations
  pa: { ...EN_TRANSLATIONS }, // TODO: Add Punjabi translations
  zh: { ...EN_TRANSLATIONS }, // TODO: Add Mandarin translations
  yue: { ...EN_TRANSLATIONS }, // TODO: Add Cantonese translations
  de: { ...EN_TRANSLATIONS }, // TODO: Add German translations
  bn: { ...EN_TRANSLATIONS }, // TODO: Add Bengali translations
  ar: { ...EN_TRANSLATIONS }, // TODO: Add Arabic translations
};

// Language context
export const LanguageContext = createContext<{
  currentLanguage: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: keyof Translations) => string;
  languages: typeof SUPPORTED_LANGUAGES;
}>({
  currentLanguage: 'en',
  setLanguage: () => {},
  t: (key) => key,
  languages: SUPPORTED_LANGUAGES,
});

// Translation function
export function createTranslation(language: LanguageCode) {
  return function t(key: keyof Translations): string {
    return TRANSLATIONS[language]?.[key] || TRANSLATIONS.en[key] || key;
  };
}

// Hook for using translations
export function useTranslation() {
  return useContext(LanguageContext);
}

// Language provider hook
export function useLanguageProvider() {
  const [currentLanguage, setCurrentLanguage] = useState<LanguageCode>(() => {
    // Try to get language from localStorage first
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('neurobridge-language');
      if (saved && saved in SUPPORTED_LANGUAGES) {
        return saved as LanguageCode;
      }
    }
    return 'en';
  });

  const setLanguage = (lang: LanguageCode) => {
    setCurrentLanguage(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('neurobridge-language', lang);
    }
  };

  const t = createTranslation(currentLanguage);

  return {
    currentLanguage,
    setLanguage,
    t,
    languages: SUPPORTED_LANGUAGES,
  };
}