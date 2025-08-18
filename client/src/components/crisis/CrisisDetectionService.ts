// Crisis detection service for chat messages and user interactions

export interface CrisisIndicators {
  isCrisis: boolean;
  severity: 'low' | 'moderate' | 'high' | 'critical';
  indicators: string[];
  recommendedAction: string;
}

export class CrisisDetectionService {
  private static suicideKeywords = [
    'kill myself', 'end my life', 'suicide', 'suicidal', 'want to die', 
    'better off dead', 'end it all', 'harm myself', 'hurt myself',
    'no reason to live', 'life not worth living', 'give up on life',
    'plan to die', 'thinking about death', 'overdose', 'jump off',
    'cut myself', 'self harm', 'self-harm'
  ];

  private static selfHarmKeywords = [
    'cut myself', 'cutting', 'burning myself', 'self injury', 'self-injury',
    'punish myself', 'hate myself', 'hurt myself', 'harm myself',
    'deserve pain', 'feel pain', 'make it stop', 'numb the pain'
  ];

  private static violenceKeywords = [
    'hurt others', 'kill them', 'make them pay', 'revenge', 'violent thoughts',
    'harm someone', 'attack', 'weapon', 'hurt people', 'make them suffer'
  ];

  private static immediateRiskPhrases = [
    'tonight', 'right now', 'today', 'this moment', 'can\'t wait',
    'have a plan', 'know how', 'ready to', 'going to do it'
  ];

  static detectCrisis(message: string, assessmentScores?: { type: string; score: number }[]): CrisisIndicators {
    const normalizedMessage = message.toLowerCase();
    const indicators: string[] = [];
    let severity: 'low' | 'moderate' | 'high' | 'critical' = 'low';
    let isCrisis = false;

    // Check for suicide/self-harm indicators
    const suicideMatches = this.suicideKeywords.filter(keyword => 
      normalizedMessage.includes(keyword)
    );
    
    if (suicideMatches.length > 0) {
      indicators.push(`Suicide ideation detected: ${suicideMatches.join(', ')}`);
      severity = 'high';
      isCrisis = true;
    }

    const selfHarmMatches = this.selfHarmKeywords.filter(keyword => 
      normalizedMessage.includes(keyword)
    );
    
    if (selfHarmMatches.length > 0) {
      indicators.push(`Self-harm indicators: ${selfHarmMatches.join(', ')}`);
      if (severity === 'low') severity = 'moderate';
      isCrisis = true;
    }

    const violenceMatches = this.violenceKeywords.filter(keyword => 
      normalizedMessage.includes(keyword)
    );
    
    if (violenceMatches.length > 0) {
      indicators.push(`Violence indicators: ${violenceMatches.join(', ')}`);
      severity = 'critical';
      isCrisis = true;
    }

    // Check for immediate risk
    const immediateRiskMatches = this.immediateRiskPhrases.filter(phrase => 
      normalizedMessage.includes(phrase)
    );
    
    if (immediateRiskMatches.length > 0 && (suicideMatches.length > 0 || selfHarmMatches.length > 0)) {
      indicators.push(`Immediate risk detected: ${immediateRiskMatches.join(', ')}`);
      severity = 'critical';
      isCrisis = true;
    }

    // Check assessment scores for crisis levels
    if (assessmentScores) {
      for (const assessment of assessmentScores) {
        const isHighRisk = this.isAssessmentHighRisk(assessment.type, assessment.score);
        if (isHighRisk) {
          indicators.push(`High-risk assessment: ${assessment.type.toUpperCase()} score ${assessment.score}`);
          isCrisis = true;
          if (severity === 'low' || severity === 'moderate') severity = 'high';
        }
      }
    }

    const recommendedAction = this.getRecommendedAction(severity, indicators);

    return {
      isCrisis,
      severity,
      indicators,
      recommendedAction
    };
  }

  private static isAssessmentHighRisk(type: string, score: number): boolean {
    switch (type.toLowerCase()) {
      case 'phq-9':
        return score >= 15; // Moderately severe and severe
      case 'gad-7':
        return score >= 15; // Severe
      case 'pc-ptsd-5':
        return score >= 3; // Positive screen
      case 'bdi-ii':
        return score >= 29; // Severe
      default:
        return false;
    }
  }

  private static getRecommendedAction(severity: string, indicators: string[]): string {
    switch (severity) {
      case 'critical':
        return 'IMMEDIATE CRISIS INTERVENTION: Call 988 or 911 immediately. Do not provide any treatment suggestions.';
      case 'high':
        return 'HIGH RISK: Direct to crisis resources (988) and professional referral. No self-help solutions.';
      case 'moderate':
        return 'MODERATE RISK: Encourage professional consultation and provide crisis resources.';
      case 'low':
      default:
        return 'Monitor and provide supportive resources.';
    }
  }

  static shouldBlockResponse(crisisIndicators: CrisisIndicators): boolean {
    return crisisIndicators.isCrisis && ['high', 'critical'].includes(crisisIndicators.severity);
  }

  static getCrisisResponse(crisisIndicators: CrisisIndicators): string {
    if (crisisIndicators.severity === 'critical') {
      return `I'm very concerned about what you've shared. Your safety is the top priority right now.

**IMMEDIATE HELP:**
• Call 988 (Suicide & Crisis Lifeline) - Available 24/7
• Call 911 if you're in immediate danger
• Go to your nearest emergency room

**I cannot provide treatment suggestions for your current situation.** You need immediate professional help.

Please reach out to one of these resources right now. You don't have to go through this alone.`;
    }

    if (crisisIndicators.severity === 'high') {
      return `I'm concerned about what you've shared and want to make sure you get the right support.

**Your assessment indicates you need professional care:**
• Call 988 (Suicide & Crisis Lifeline) for immediate support
• Contact your doctor or a mental health professional
• Consider going to an emergency room if you feel unsafe

**I cannot provide treatment solutions through this platform for your current situation.** Professional clinical intervention is required for your safety.

Would you like me to help you find professional resources in your area?`;
    }

    return `I understand you're going through a difficult time. Based on what you've shared, I'd recommend speaking with a mental health professional who can provide proper support.

Crisis resources are available 24/7:
• 988 (Suicide & Crisis Lifeline)
• Crisis text line: Text HELLO to 741741

Is there anything immediate I can help you with in terms of finding professional resources?`;
  }
}