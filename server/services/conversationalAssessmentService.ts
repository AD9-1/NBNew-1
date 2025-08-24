import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

interface AssessmentQuestion {
  id: string;
  category: 'mood' | 'anxiety' | 'trauma' | 'depression';
  question: string;
  type: 'conversational';
  followUp?: string;
}

interface AssessmentResponse {
  questionId: string;
  userResponse: string;
  severity: 'low' | 'moderate' | 'high';
  suggestedFollowUp?: string;
  riskFactors: string[];
  categories: string[];
}

interface ConversationalFlow {
  currentCategory: string;
  questionsAsked: string[];
  responses: AssessmentResponse[];
  overallSeverity: 'low' | 'moderate' | 'high';
  suggestedActions: string[];
}

export class ConversationalAssessmentService {
  private static phq9Questions: AssessmentQuestion[] = [
    {
      id: 'phq9_mood',
      category: 'mood',
      question: "Over the past two weeks, how often have you felt down, gloomy, or low in energy?",
      followUp: "When you feel this way, is it mostly in the morning, afternoon, or evening?"
    },
    {
      id: 'phq9_interest',
      category: 'mood',
      question: "Have you noticed less interest or joy in things you usually like doing?",
      followUp: "Can you tell me about some activities that used to bring you happiness?"
    },
    {
      id: 'phq9_sleep',
      category: 'mood',
      question: "How has your sleep been lately? Any trouble falling asleep or staying asleep?",
      followUp: "About how many hours of sleep are you getting each night?"
    },
    {
      id: 'phq9_energy',
      category: 'mood',
      question: "How often have you felt tired or found it hard to get going?",
      followUp: "Does this tiredness feel different from normal fatigue after a busy day?"
    },
    {
      id: 'phq9_appetite',
      category: 'mood',
      question: "Have you noticed any changes in your appetite or weight recently?",
      followUp: "Is this something that concerns you or feels different from usual?"
    },
    {
      id: 'phq9_self_worth',
      category: 'mood',
      question: "How often have you felt bad about yourself or felt you're a failure?",
      followUp: "These feelings can be really tough. What situations tend to trigger these thoughts?"
    },
    {
      id: 'phq9_concentration',
      category: 'mood',
      question: "Have you had trouble concentrating on tasks like reading, watching TV, or working?",
      followUp: "How is this affecting your daily activities or work?"
    },
    {
      id: 'phq9_psychomotor',
      category: 'mood',
      question: "Have you been moving or speaking more slowly than usual, or feeling restless?",
      followUp: "Have others noticed these changes in you?"
    },
    {
      id: 'phq9_suicide',
      category: 'mood',
      question: "Have you had thoughts of harming yourself or feeling better off dead?",
      followUp: "This is really important - are you having these thoughts right now?"
    }
  ];

  private static gad7Questions: AssessmentQuestion[] = [
    {
      id: 'gad7_nervous',
      category: 'anxiety',
      question: "Over the past two weeks, how often have you felt nervous, anxious, or on edge?",
      followUp: "What situations or times of day do you notice this feeling most?"
    },
    {
      id: 'gad7_worry_control',
      category: 'anxiety',
      question: "How often have you been unable to stop or control worrying?",
      followUp: "What kinds of things do you find yourself worrying about most?"
    },
    {
      id: 'gad7_worry_much',
      category: 'anxiety',
      question: "Have you worried too much about different things?",
      followUp: "Do these worries feel reasonable to you, or do they sometimes feel overwhelming?"
    },
    {
      id: 'gad7_relax',
      category: 'anxiety',
      question: "How often have you had trouble relaxing?",
      followUp: "What methods have you tried to help yourself relax?"
    },
    {
      id: 'gad7_restless',
      category: 'anxiety',
      question: "How often have you been so restless that it's hard to sit still?",
      followUp: "How does this restlessness affect your daily activities?"
    },
    {
      id: 'gad7_irritable',
      category: 'anxiety',
      question: "How often have you been easily annoyed or irritable?",
      followUp: "Are there specific triggers that tend to make you feel this way?"
    },
    {
      id: 'gad7_afraid',
      category: 'anxiety',
      question: "How often have you felt afraid as if something awful might happen?",
      followUp: "Can you describe what you're afraid might happen?"
    }
  ];

  private static ptsdQuestions: AssessmentQuestion[] = [
    {
      id: 'ptsd_reexperience',
      category: 'trauma',
      question: "Have you had nightmares, unwanted memories, or flashbacks of a stressful or frightening event?",
      followUp: "How often do these experiences happen, and how do they affect your daily life?"
    },
    {
      id: 'ptsd_avoidance',
      category: 'trauma',
      question: "Do you try to avoid reminders of a stressful or frightening event?",
      followUp: "What kinds of things do you find yourself avoiding?"
    },
    {
      id: 'ptsd_hypervigilance',
      category: 'trauma',
      question: "Have you been constantly on guard, jumpy, or easily startled?",
      followUp: "How has this affected your ability to feel safe and relaxed?"
    },
    {
      id: 'ptsd_numbing',
      category: 'trauma',
      question: "Do you feel numb, disconnected, or emotionally distant from people or activities you used to enjoy?",
      followUp: "When did you first start noticing these feelings of disconnection?"
    },
    {
      id: 'ptsd_guilt',
      category: 'trauma',
      question: "Have you felt guilty or blame yourself for things related to a stressful event?",
      followUp: "These feelings can be really heavy. How are you coping with them?"
    }
  ];

  private static bdiQuestions: AssessmentQuestion[] = [
    {
      id: 'bdi_sadness',
      category: 'depression',
      question: "How often have you felt sad, down, or empty in the past two weeks?",
      followUp: "On a typical day when you feel this way, how long do these feelings last?"
    },
    {
      id: 'bdi_pessimism',
      category: 'depression',
      question: "Have you felt discouraged about the future?",
      followUp: "What thoughts about the future have been going through your mind?"
    },
    {
      id: 'bdi_failure',
      category: 'depression',
      question: "How often have you felt like a failure or had self-critical thoughts?",
      followUp: "What kind of things do you find yourself being critical about?"
    },
    {
      id: 'bdi_sleep',
      category: 'depression',
      question: "How often have you had trouble sleeping or slept too much?",
      followUp: "How is your sleep affecting how you feel during the day?"
    },
    {
      id: 'bdi_irritability',
      category: 'depression',
      question: "Have you felt irritable or frustrated frequently?",
      followUp: "What tends to trigger these feelings of irritability for you?"
    }
  ];

  /**
   * Get next appropriate question based on conversation context
   */
  static async getNextConversationalQuestion(
    conversationHistory: string[],
    previousResponses: AssessmentResponse[] = []
  ): Promise<AssessmentQuestion | null> {
    const questionsAsked = previousResponses.map(r => r.questionId);
    const allQuestions = [
      ...this.phq9Questions,
      ...this.gad7Questions,
      ...this.ptsdQuestions,
      ...this.bdiQuestions
    ];

    // Filter out questions already asked
    const availableQuestions = allQuestions.filter(q => !questionsAsked.includes(q.id));
    
    if (availableQuestions.length === 0) return null;

    // Use AI to determine most relevant question based on conversation
    const conversationContext = conversationHistory.slice(-5).join(' ');
    
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: `You are analyzing conversation context to determine the most relevant mental health assessment question to ask next. 

            Based on the conversation context, choose the most appropriate question from the available options. Consider:
            - What the user has already shared
            - Natural conversation flow
            - Areas that need exploration
            - User's emotional state

            Return JSON with:
            {
              "questionId": "selected_question_id",
              "reasoning": "why this question is most appropriate"
            }`
          },
          {
            role: "user",
            content: `Conversation context: "${conversationContext}"
            
            Available questions: ${availableQuestions.map(q => `${q.id}: "${q.question}"`).join(', ')}
            
            Which question should I ask next?`
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.7
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      const selectedQuestion = availableQuestions.find(q => q.id === result.questionId);
      
      return selectedQuestion || availableQuestions[0];
    } catch (error) {
      console.error("Error selecting next question:", error);
      return availableQuestions[0];
    }
  }

  /**
   * Analyze user response and determine severity/follow-ups
   */
  static async analyzeConversationalResponse(
    questionId: string,
    userResponse: string,
    conversationHistory: string[] = []
  ): Promise<AssessmentResponse> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: `You are analyzing a user's response to a mental health assessment question in a conversational format.

            Analyze the response for:
            1. Severity level (low, moderate, high)
            2. Risk factors present
            3. Categories of concern
            4. Whether a follow-up question would be helpful

            Mental health risk factors to look for:
            - Crisis indicators: suicidal thoughts, self-harm, immediate danger
            - High severity: daily impact, severe symptoms, functional impairment
            - Moderate severity: frequent symptoms, some impact on daily life
            - Low severity: occasional symptoms, minimal impact

            Return JSON with:
            {
              "severity": "low|moderate|high",
              "riskFactors": ["array of specific risk factors"],
              "categories": ["array of mental health categories affected"],
              "suggestedFollowUp": "specific follow-up question or null",
              "needsImmediate": boolean for crisis situations
            }`
          },
          {
            role: "user",
            content: `Question ID: ${questionId}
            User Response: "${userResponse}"
            Conversation Context: "${conversationHistory.slice(-3).join(' ')}"
            
            Please analyze this response.`
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.3
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");

      return {
        questionId,
        userResponse,
        severity: result.severity || 'low',
        suggestedFollowUp: result.suggestedFollowUp,
        riskFactors: result.riskFactors || [],
        categories: result.categories || []
      };
    } catch (error) {
      console.error("Error analyzing conversational response:", error);
      return {
        questionId,
        userResponse,
        severity: 'low',
        riskFactors: [],
        categories: []
      };
    }
  }

  /**
   * Generate conversational follow-up based on previous response
   */
  static async generateFollowUp(
    assessmentResponse: AssessmentResponse,
    conversationHistory: string[]
  ): Promise<string> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: `You are a compassionate AI wellness assistant conducting conversational mental health check-ins. 

            Generate a natural, empathetic follow-up response that:
            1. Acknowledges what the user shared
            2. Shows empathy and understanding
            3. Asks a gentle follow-up question if appropriate
            4. Maintains a supportive, non-clinical tone

            Keep responses warm, conversational, and under 150 words.
            Avoid clinical terminology - use everyday language.
            If severity is high, show extra care and suggest professional resources when appropriate.`
          },
          {
            role: "user",
            content: `The user responded to a mental health question with: "${assessmentResponse.userResponse}"
            
            Analysis shows:
            - Severity: ${assessmentResponse.severity}
            - Risk factors: ${assessmentResponse.riskFactors.join(', ')}
            - Categories: ${assessmentResponse.categories.join(', ')}
            
            Recent conversation: "${conversationHistory.slice(-2).join(' ')}"
            
            Generate an empathetic follow-up response.`
          }
        ],
        temperature: 0.8
      });

      return response.choices[0].message.content || 
        "Thank you for sharing that with me. How are you feeling about everything right now?";
    } catch (error) {
      console.error("Error generating follow-up:", error);
      return "Thank you for sharing that with me. How are you feeling about everything right now?";
    }
  }

  /**
   * Generate comprehensive assessment report
   */
  static async generateAssessmentReport(
    responses: AssessmentResponse[],
    userId: string
  ): Promise<{
    overallScore: number;
    categoryScores: Record<string, number>;
    summary: string;
    recommendations: string[];
    riskLevel: 'low' | 'moderate' | 'high';
    suggestedActions: string[];
  }> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: `You are generating a comprehensive but user-friendly mental wellness assessment report based on conversational responses.

            Create a supportive, non-clinical report that:
            1. Summarizes overall mental wellness trends
            2. Highlights key areas of concern and strength
            3. Provides practical, actionable recommendations
            4. Uses encouraging, everyday language
            5. Suggests appropriate next steps

            Avoid clinical diagnoses or medical terminology.
            Focus on wellness trends and supportive guidance.

            Return JSON with:
            {
              "overallScore": number from 1-10 (10 being excellent wellness),
              "categoryScores": {
                "mood": number 1-10,
                "anxiety": number 1-10,
                "trauma": number 1-10,
                "depression": number 1-10
              },
              "summary": "user-friendly summary of their wellness status",
              "recommendations": ["array of practical wellness recommendations"],
              "riskLevel": "low|moderate|high",
              "suggestedActions": ["immediate actions they can take"]
            }`
          },
          {
            role: "user",
            content: `Assessment responses:
            ${responses.map(r => 
              `${r.questionId}: "${r.userResponse}" (Severity: ${r.severity}, Risk Factors: ${r.riskFactors.join(', ')})`
            ).join('\n')}
            
            Generate a comprehensive wellness report.`
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.6
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");

      return {
        overallScore: result.overallScore || 5,
        categoryScores: result.categoryScores || { mood: 5, anxiety: 5, trauma: 5, depression: 5 },
        summary: result.summary || "Your wellness assessment shows areas of strength and opportunities for growth.",
        recommendations: result.recommendations || ["Practice daily self-care activities", "Consider talking to a counselor"],
        riskLevel: result.riskLevel || 'low',
        suggestedActions: result.suggestedActions || ["Take some time for relaxation today", "Connect with supportive people"]
      };
    } catch (error) {
      console.error("Error generating assessment report:", error);
      return {
        overallScore: 5,
        categoryScores: { mood: 5, anxiety: 5, trauma: 5, depression: 5 },
        summary: "Thank you for completing the wellness check-in. Your responses help us understand how to best support you.",
        recommendations: ["Practice regular self-care", "Stay connected with supportive people", "Consider professional support if needed"],
        riskLevel: 'low',
        suggestedActions: ["Take a few minutes for deep breathing today", "Do something that brings you joy"]
      };
    }
  }

  /**
   * Determine if user needs crisis intervention
   */
  static requiresCrisisIntervention(responses: AssessmentResponse[]): boolean {
    return responses.some(response => 
      response.severity === 'high' && 
      (response.riskFactors.includes('suicidal thoughts') || 
       response.riskFactors.includes('self-harm') ||
       response.riskFactors.includes('crisis'))
    );
  }

  /**
   * Get all available questions for reference
   */
  static getAllQuestions(): AssessmentQuestion[] {
    return [
      ...this.phq9Questions,
      ...this.gad7Questions,
      ...this.ptsdQuestions,
      ...this.bdiQuestions
    ];
  }
}