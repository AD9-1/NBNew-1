// PDF Generation functionality for assessments
declare global {
  interface Window {
    downloadAssessmentPDF: (assessmentId: number) => Promise<void>;
  }
}

window.downloadAssessmentPDF = async (assessmentId: number): Promise<void> => {
  try {
    const response = await fetch(`/api/assessments/${assessmentId}/pdf`);
    
    if (!response.ok) {
      throw new Error('Failed to download PDF');
    }
    
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    
    // Get assessment date for filename
    const assessmentResponse = await fetch(`/api/assessments/${assessmentId}`);
    if (assessmentResponse.ok) {
      const assessment = await assessmentResponse.json();
      const date = new Date(assessment.completedAt).toISOString().split('T')[0];
      link.download = `Assessment-Report-${date}.pdf`;
    } else {
      link.download = `Assessment-Report-${assessmentId}.pdf`;
    }
    
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    
  } catch (error) {
    console.error('Error downloading PDF:', error);
    alert('Failed to download PDF report. Please try again.');
  }
};

export {};