import React from 'react';

export function MedicalDisclaimer({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <div className="bg-amber-50 border-l-4 border-amber-400 p-3 text-sm">
        <div className="flex">
          <div className="flex-shrink-0">
            <span className="text-amber-400 text-lg">⚕️</span>
          </div>
          <div className="ml-3">
            <p className="text-amber-700">
              <strong>Medical Disclaimer:</strong> NeuroBridge is a wellness support platform, not a medical service. 
              Always consult healthcare professionals for medical concerns.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-lg p-6 mb-6">
      <div className="flex">
        <div className="flex-shrink-0">
          <span className="text-amber-500 text-2xl">⚕️</span>
        </div>
        <div className="ml-4">
          <h3 className="text-lg font-medium text-amber-800 mb-2">Important Medical Disclaimer</h3>
          <div className="text-sm text-amber-700 space-y-2">
            <p>
              <strong>NeuroBridge is a wellness support platform designed to complement, not replace, professional medical care.</strong> 
              This platform is not intended to diagnose, treat, cure, or prevent any medical condition.
            </p>
            <p>
              <strong>Not a Substitute for Professional Care:</strong> The assessments, AI chat responses, and wellness recommendations 
              provided by NeuroBridge are for informational and educational purposes only. They do not constitute medical advice, 
              diagnosis, or treatment.
            </p>
            <p>
              <strong>Always Consult Healthcare Professionals:</strong> If you are experiencing mental health concerns, thoughts of 
              self-harm, or any medical symptoms, please consult with qualified healthcare professionals immediately.
            </p>
            <p>
              <strong>Emergency Situations:</strong> If you are in crisis or having thoughts of suicide, please contact emergency 
              services (911, 112) or a crisis hotline immediately. Do not rely solely on this platform for crisis intervention.
            </p>
            <p>
              <strong>No Doctor-Patient Relationship:</strong> Use of this platform does not establish a doctor-patient relationship 
              or any therapeutic relationship. NeuroBridge staff are not licensed medical professionals unless explicitly stated.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export const MEDICAL_DISCLAIMERS = {
  SHORT: "NeuroBridge is not a medical service. Consult healthcare professionals for medical concerns.",
  MEDIUM: "NeuroBridge provides wellness support and is not intended to diagnose, treat, or replace professional medical care.",
  FULL: `NeuroBridge is a wellness support platform designed to complement, not replace, professional medical care. 
This platform is not intended to diagnose, treat, cure, or prevent any medical condition. Always consult qualified 
healthcare professionals for medical concerns. In emergency situations, contact emergency services immediately.`,
  
  ASSESSMENT: "These assessments are for wellness tracking purposes only and do not constitute medical diagnosis. Consult a healthcare professional for comprehensive evaluation.",
  CHAT: "AI responses are for informational purposes only and do not constitute medical advice. Always consult healthcare professionals for medical concerns.",
  CRISIS: "If you are in immediate danger or having thoughts of self-harm, contact emergency services (911) or a crisis hotline immediately.",
  WEARABLE: "Wearable device data is for general wellness tracking and is not intended for medical diagnosis or monitoring."
};

// Hook for adding disclaimers to components
export function useDisclaimerNotification() {
  const showDisclaimer = (type: keyof typeof MEDICAL_DISCLAIMERS = 'MEDIUM') => {
    // Show toast notification with disclaimer
    const message = MEDICAL_DISCLAIMERS[type];
    console.log('[Disclaimer]', message);
    
    // Simple alert fallback if no toast system
    alert(`Medical Disclaimer: ${message}`);
  };

  return { showDisclaimer };
}