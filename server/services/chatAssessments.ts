import { PHQ9_QUESTIONS, GAD7_QUESTIONS, PCPTSD5_QUESTIONS, BDI2_QUESTIONS } from './assessments';

// Human-friendly versions of assessment questions for AI chat integration
export interface ChatAssessmentQuestion {
  id: string;
  originalId: string;
  category: 'mood' | 'anxiety' | 'trauma' | 'energy' | 'sleep' | 'focus' | 'social';
  humanQuestion: string;
  context: string;
  severity: 'mild' | 'moderate' | 'severe';
  followUpQuestions?: string[];
}

export const CHAT_ASSESSMENT_QUESTIONS: ChatAssessmentQuestion[] = [
  // PHQ-9 Questions (Depression)
  {
    id: "chat_mood_1",
    originalId: "phq9_1",
    category: "mood",
    humanQuestion: "I've noticed you might be going through some tough times. How often have you felt like you've lost interest in things you usually enjoy lately?",
    context: "This helps me understand if you're experiencing changes in motivation or pleasure",
    severity: "mild",
    followUpQuestions: [
      "What activities used to bring you joy?",
      "When did you first notice this change?",
      "Are there any moments when you still feel engaged?"
    ]
  },
  {
    id: "chat_mood_2", 
    originalId: "phq9_2",
    category: "mood",
    humanQuestion: "Sometimes life can feel overwhelming. Have you been feeling down, sad, or like things are hopeless recently?",
    context: "Understanding your emotional state helps me provide better support",
    severity: "moderate",
    followUpQuestions: [
      "How would you describe your mood on most days?",
      "What thoughts go through your mind during these moments?",
      "Have you experienced this feeling before?"
    ]
  },
  {
    id: "chat_sleep_1",
    originalId: "phq9_3", 
    category: "sleep",
    humanQuestion: "Sleep can really affect how we feel. Have you been having trouble with your sleep - either falling asleep, staying asleep, or sleeping too much?",
    context: "Sleep patterns often reflect our mental wellness",
    severity: "mild",
    followUpQuestions: [
      "What time do you usually try to fall asleep?",
      "What goes through your mind when you're lying in bed?",
      "How do you feel when you wake up?"
    ]
  },
  {
    id: "chat_energy_1",
    originalId: "phq9_4",
    category: "energy", 
    humanQuestion: "Energy levels can tell us a lot about our wellbeing. Have you been feeling more tired than usual or lacking energy for daily activities?",
    context: "Understanding your energy patterns helps assess your overall wellness",
    severity: "mild",
    followUpQuestions: [
      "What time of day do you feel most tired?",
      "Are there activities that drain your energy more than others?",
      "Do you feel rested after sleeping?"
    ]
  },
  {
    id: "chat_mood_3",
    originalId: "phq9_5",
    category: "mood",
    humanQuestion: "Our eating habits often change when we're stressed or going through difficult times. Have you noticed changes in your appetite - eating much more or much less than usual?",
    context: "Appetite changes can indicate emotional distress",
    severity: "mild",
    followUpQuestions: [
      "How has your relationship with food changed?",
      "Do you find yourself eating when you're not hungry, or skipping meals?",
      "What foods do you find comforting?"
    ]
  },
  {
    id: "chat_mood_4",
    originalId: "phq9_6", 
    category: "mood",
    humanQuestion: "We can be our own harshest critics. Have you been feeling bad about yourself, like you're a failure, or that you've let people down?",
    context: "Self-perception affects mental wellness significantly",
    severity: "moderate",
    followUpQuestions: [
      "What thoughts about yourself come up most often?",
      "Are there specific situations that trigger these feelings?",
      "How do you think others see you?"
    ]
  },
  {
    id: "chat_focus_1",
    originalId: "phq9_7",
    category: "focus",
    humanQuestion: "Mental fog is really common when we're struggling. Have you had trouble concentrating on things like reading, watching TV, or work tasks?",
    context: "Concentration difficulties often accompany emotional distress",
    severity: "mild",
    followUpQuestions: [
      "What activities require the most mental effort for you right now?",
      "How long can you focus before your mind starts wandering?",
      "What thoughts tend to distract you?"
    ]
  },
  {
    id: "chat_mood_5",
    originalId: "phq9_8",
    category: "mood", 
    humanQuestion: "Sometimes our emotional state shows up in how we move. Have you been moving or speaking much slower than usual, or feeling restless and fidgety?",
    context: "Physical agitation or slowness can reflect mental state",
    severity: "moderate",
    followUpQuestions: [
      "How has your energy affected your daily movements?",
      "Do others notice you seem different?",
      "Do you feel like you're moving through life in slow motion?"
    ]
  },
  {
    id: "chat_mood_6",
    originalId: "phq9_9",
    category: "mood",
    humanQuestion: "This is a difficult topic, but important for me to understand. Have you had thoughts that life isn't worth living, or thoughts about hurting yourself?",
    context: "Safety assessment is crucial for appropriate support",
    severity: "severe",
    followUpQuestions: [
      "Are you feeling safe right now?",
      "Do you have people you can reach out to?",
      "Have you thought about getting professional support?"
    ]
  },

  // GAD-7 Questions (Anxiety)
  {
    id: "chat_anxiety_1",
    originalId: "gad7_1",
    category: "anxiety",
    humanQuestion: "Anxiety affects us all differently. Have you been feeling nervous, anxious, or on edge more than usual lately?",
    context: "Understanding your anxiety levels helps me provide appropriate coping strategies",
    severity: "mild",
    followUpQuestions: [
      "What situations make you feel most anxious?",
      "How does anxiety show up in your body?",
      "What time of day do you feel most anxious?"
    ]
  },
  {
    id: "chat_anxiety_2",
    originalId: "gad7_2", 
    category: "anxiety",
    humanQuestion: "Worry can sometimes feel like it has a mind of its own. Have you found it difficult to stop or control your worrying thoughts?",
    context: "Uncontrollable worry is a key indicator of anxiety severity",
    severity: "moderate",
    followUpQuestions: [
      "What topics do you find yourself worrying about most?",
      "Do your worries feel realistic or exaggerated?",
      "What techniques have you tried to manage worry?"
    ]
  },
  {
    id: "chat_anxiety_3",
    originalId: "gad7_3",
    category: "anxiety", 
    humanQuestion: "Our minds can sometimes feel like they're racing with concerns. Have you been worrying too much about many different things in your life?",
    context: "Multiple worries can indicate generalized anxiety",
    severity: "mild",
    followUpQuestions: [
      "Are your worries focused on specific areas or scattered across many topics?",
      "How much time do you spend worrying each day?",
      "Do your worries interfere with your daily activities?"
    ]
  },
  {
    id: "chat_anxiety_4",
    originalId: "gad7_4",
    category: "anxiety",
    humanQuestion: "Relaxation can be challenging when our minds are busy. Have you been having trouble relaxing or unwinding?",
    context: "Difficulty relaxing often accompanies persistent anxiety",
    severity: "mild",
    followUpQuestions: [
      "What used to help you relax that doesn't work anymore?",
      "When you try to relax, what thoughts come up?",
      "Do you feel guilty when you try to take time for yourself?"
    ]
  },
  {
    id: "chat_anxiety_5",
    originalId: "gad7_5",
    category: "anxiety",
    humanQuestion: "Physical restlessness often goes hand-in-hand with emotional anxiety. Have you been feeling so restless that it's hard to sit still?",
    context: "Physical agitation can indicate anxiety severity",
    severity: "moderate",
    followUpQuestions: [
      "What does restlessness feel like in your body?",
      "Do you need to move around to feel better?",
      "How does this restlessness affect your daily routine?"
    ]
  },
  {
    id: "chat_anxiety_6",
    originalId: "gad7_6",
    category: "anxiety",
    humanQuestion: "Stress can make us feel more sensitive to everyday frustrations. Have you been becoming easily annoyed or irritable with things that wouldn't normally bother you?",
    context: "Irritability often accompanies anxiety and stress",
    severity: "mild",
    followUpQuestions: [
      "What kinds of things set you off that didn't before?",
      "How do you handle these moments of irritation?",
      "Have others noticed you seem more on edge?"
    ]
  },
  {
    id: "chat_anxiety_7",
    originalId: "gad7_7",
    category: "anxiety",
    humanQuestion: "Sometimes anxiety creates a sense of impending doom. Have you been feeling afraid, like something awful might happen even when there's no clear threat?",
    context: "Fear of unknown catastrophe is a significant anxiety symptom",
    severity: "moderate", 
    followUpQuestions: [
      "What kinds of awful things do you imagine might happen?",
      "Do these fears feel realistic when you think about them logically?",
      "How do these fears affect your daily decisions?"
    ]
  },

  // PC-PTSD-5 Questions (Trauma)
  {
    id: "chat_trauma_1",
    originalId: "pcptsd5_1",
    category: "trauma",
    humanQuestion: "Sometimes difficult experiences can stay with us in unexpected ways. Have you been having nightmares or unwanted thoughts about a disturbing event that happened to you?",
    context: "Re-experiencing trauma through nightmares or intrusive thoughts",
    severity: "moderate",
    followUpQuestions: [
      "Are these thoughts or dreams interfering with your sleep?",
      "Do certain things trigger these memories?",
      "How do you cope when these thoughts come up?"
    ]
  },
  {
    id: "chat_trauma_2",
    originalId: "pcptsd5_2",
    category: "trauma", 
    humanQuestion: "After difficult experiences, it's natural to want to avoid reminders. Have you been trying hard not to think about a troubling event, or avoiding places, people, or situations that remind you of it?",
    context: "Avoidance behaviors following traumatic experiences",
    severity: "moderate",
    followUpQuestions: [
      "What places or situations do you find yourself avoiding?",
      "How much has this affected your daily routine?",
      "Are there people in your life who remind you of the experience?"
    ]
  },
  {
    id: "chat_trauma_3",
    originalId: "pcptsd5_3",
    category: "trauma",
    humanQuestion: "Our nervous system can stay on high alert after scary experiences. Have you been feeling constantly on guard, watchful for danger, or easily startled by unexpected sounds or movements?",
    context: "Hypervigilance and exaggerated startle response after trauma",
    severity: "moderate",
    followUpQuestions: [
      "What kinds of things startle you that didn't before?",
      "Do you find yourself scanning your environment for threats?",
      "How does this constant alertness affect your energy levels?"
    ]
  },
  {
    id: "chat_trauma_4",
    originalId: "pcptsd5_4",
    category: "trauma",
    humanQuestion: "Sometimes after difficult experiences, we can feel disconnected. Have you felt numb or detached from the people around you, or from activities you used to enjoy?",
    context: "Emotional numbing and detachment following trauma",
    severity: "moderate",
    followUpQuestions: [
      "How would you describe this feeling of disconnection?",
      "Are there specific people or activities you feel most distant from?",
      "When did you first notice this change in how you relate to others?"
    ]
  },
  {
    id: "chat_trauma_5",
    originalId: "pcptsd5_5",
    category: "trauma",
    humanQuestion: "Guilt can be a heavy burden after difficult experiences. Have you been feeling guilty about what happened, or finding it hard to stop blaming yourself or others for the event and its consequences?",
    context: "Trauma-related guilt and self-blame",
    severity: "moderate",
    followUpQuestions: [
      "What thoughts about responsibility come up for you?",
      "How do you talk to yourself about what happened?",
      "Are there specific aspects you feel most guilty about?"
    ]
  },

  // BDI-II Questions (Depression - more detailed)
  {
    id: "chat_mood_7",
    originalId: "bdi2_1",
    category: "mood",
    humanQuestion: "Sadness is a natural human emotion, but sometimes it can feel overwhelming. How would you describe your sadness levels recently - from occasional sad moments to feeling overwhelmed by sadness?",
    context: "Assessing the depth and persistence of sad feelings",
    severity: "mild",
    followUpQuestions: [
      "What does sadness feel like for you physically?",
      "Are there times of day when sadness feels stronger?",
      "What situations or thoughts tend to bring on sadness?"
    ]
  },
  {
    id: "chat_mood_8",
    originalId: "bdi2_2",
    category: "mood",
    humanQuestion: "Hope can feel distant sometimes. How are you feeling about your future right now - do you feel optimistic, discouraged, or somewhere in between?",
    context: "Future outlook is a key indicator of depression severity",
    severity: "moderate",
    followUpQuestions: [
      "What thoughts about the future come up most often?",
      "Are there specific goals or dreams that feel out of reach?",
      "When you imagine next year, what do you see?"
    ]
  }
];

export class ChatAssessmentService {
  // Get relevant questions based on conversation context and severity indicators
  static getRelevantQuestions(conversationContext: string[], userSubscription: string): ChatAssessmentQuestion[] {
    if (userSubscription !== 'premium') {
      return [];
    }

    const context = conversationContext.join(' ').toLowerCase();
    const relevantQuestions: ChatAssessmentQuestion[] = [];

    // Keywords that might indicate different areas of concern
    const moodKeywords = ['sad', 'depressed', 'down', 'hopeless', 'worthless', 'failure'];
    const anxietyKeywords = ['anxious', 'worried', 'nervous', 'panic', 'stress', 'overwhelmed'];
    const traumaKeywords = ['trauma', 'abuse', 'accident', 'violence', 'ptsd', 'nightmares'];
    const sleepKeywords = ['sleep', 'tired', 'exhausted', 'insomnia', 'fatigue'];
    const focusKeywords = ['concentration', 'focus', 'memory', 'confused', 'distracted'];

    // Select questions based on context
    if (moodKeywords.some(keyword => context.includes(keyword))) {
      relevantQuestions.push(...CHAT_ASSESSMENT_QUESTIONS.filter(q => q.category === 'mood').slice(0, 3));
    }
    
    if (anxietyKeywords.some(keyword => context.includes(keyword))) {
      relevantQuestions.push(...CHAT_ASSESSMENT_QUESTIONS.filter(q => q.category === 'anxiety').slice(0, 3));
    }
    
    if (traumaKeywords.some(keyword => context.includes(keyword))) {
      relevantQuestions.push(...CHAT_ASSESSMENT_QUESTIONS.filter(q => q.category === 'trauma').slice(0, 2));
    }

    if (sleepKeywords.some(keyword => context.includes(keyword))) {
      relevantQuestions.push(...CHAT_ASSESSMENT_QUESTIONS.filter(q => q.category === 'sleep'));
    }

    if (focusKeywords.some(keyword => context.includes(keyword))) {
      relevantQuestions.push(...CHAT_ASSESSMENT_QUESTIONS.filter(q => q.category === 'focus'));
    }

    // If no specific context, return general wellness questions
    if (relevantQuestions.length === 0) {
      relevantQuestions.push(
        ...CHAT_ASSESSMENT_QUESTIONS.filter(q => 
          ['chat_mood_1', 'chat_anxiety_1', 'chat_sleep_1', 'chat_energy_1'].includes(q.id)
        )
      );
    }

    return relevantQuestions.slice(0, 5); // Limit to 5 questions per conversation
  }

  // Generate a conversational prompt that weaves in assessment questions naturally
  static generateAssessmentPrompt(questions: ChatAssessmentQuestion[]): string {
    if (questions.length === 0) return '';

    const selectedQuestion = questions[0]; // Pick the most relevant question
    
    return `
    PREMIUM FEATURE - GENTLE ASSESSMENT:
    As a premium user, I can provide more personalized support by understanding your specific situation better. 
    
    Based on our conversation, I'd like to ask you something that might help me provide better guidance:
    
    ${selectedQuestion.humanQuestion}
    
    ${selectedQuestion.context}, and this helps me tailor my suggestions specifically for you.
    
    Feel free to share as much or as little as you're comfortable with. You can also let me know if you'd prefer to focus on immediate coping strategies instead.
    `;
  }

  // Analyze user responses to assessment questions and provide severity indicators
  static analyzeResponse(questionId: string, userResponse: string): {
    severity: 'low' | 'moderate' | 'high';
    riskFactors: string[];
    recommendations: string[];
  } {
    const response = userResponse.toLowerCase();
    const question = CHAT_ASSESSMENT_QUESTIONS.find(q => q.id === questionId);
    
    // Simple keyword-based analysis (in a real system, this would be more sophisticated)
    const severityIndicators = {
      high: ['always', 'constantly', 'extremely', 'unbearable', 'every day', 'all the time', 'severe', 'intense'],
      moderate: ['often', 'frequently', 'most days', 'usually', 'regularly', 'quite a bit'],
      low: ['sometimes', 'occasionally', 'rarely', 'mild', 'little bit', 'not much']
    };

    let severity: 'low' | 'moderate' | 'high' = 'low';
    let riskFactors: string[] = [];
    let recommendations: string[] = [];

    // Determine severity based on response
    if (severityIndicators.high.some(indicator => response.includes(indicator))) {
      severity = 'high';
      riskFactors.push('High severity symptoms reported');
      recommendations.push('Consider seeking professional mental health support');
      recommendations.push('Practice immediate grounding techniques');
    } else if (severityIndicators.moderate.some(indicator => response.includes(indicator))) {
      severity = 'moderate';
      riskFactors.push('Moderate symptoms affecting daily life');
      recommendations.push('Regular self-care routine recommended');
      recommendations.push('Consider professional consultation if symptoms persist');
    } else {
      riskFactors.push('Mild symptoms noted');
      recommendations.push('Continue monitoring symptoms');
      recommendations.push('Maintain healthy coping strategies');
    }

    // Check for crisis indicators
    if (response.includes('hurt') || response.includes('suicide') || response.includes('die')) {
      severity = 'high';
      riskFactors.push('CRISIS INDICATORS DETECTED');
      recommendations = ['IMMEDIATE PROFESSIONAL HELP REQUIRED', 'Contact crisis hotline or emergency services'];
    }

    return { severity, riskFactors, recommendations };
  }
}