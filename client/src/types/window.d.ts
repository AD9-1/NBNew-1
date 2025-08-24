// Window interface extensions for global functions
declare global {
  interface Window {
    loadAssessments: () => void;
    generateChatReport: () => Promise<void>;
    downloadAssessmentPDF: (assessmentId: number) => Promise<void>;
    startAssessment: (type: string) => void;
    showNotification: (message: string, type?: string) => void;
  }
}

export {};