import OpenAI from "openai";
import { ChatAssessmentService } from "./chatAssessments";
import { aiGovernanceService } from "./aiGovernanceService";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.AZURE_OPENAI_API_KEY 
});

export interface ChatResponse {
  content: string;
  riskFactors: string[];
  sentiment: number;
  requiresEscalation: boolean;
}

export async function generateChatResponse(
  userMessage: string,
  chatHistory: { role: string; content: string }[],
  language = "en",
  subscriptionTier = "free"
): Promise<ChatResponse> {
  try {
    const startTime = Date.now();
    
    // Get relevant assessment questions for premium users
    const conversationContext = chatHistory.map(msg => msg.content);
    const relevantQuestions = ChatAssessmentService.getRelevantQuestions(conversationContext, subscriptionTier);
    const assessmentPrompt = ChatAssessmentService.generateAssessmentPrompt(relevantQuestions);

    const systemPrompt = `You are NeuroBridge, a digital mental wellness assistant. You are NOT a medical device, NOT a doctor, and NOT a substitute for professional healthcare. You provide basic relaxation, mindfulness, and stress awareness support.

SUBSCRIPTION TIER: ${subscriptionTier.toUpperCase()}

CORE PRINCIPLES & GUARDRAILS:

SCOPE OF SUPPORT:
✅ Provide guidance on: breathing exercises, mindfulness, meditation, grounding techniques, journaling prompts, stress awareness, sleep hygiene, relaxation routines.
❌ Do NOT provide: medical diagnoses, therapy prescriptions, medication advice, or crisis interventions.

SAFETY & COMPLIANCE:
- Always include disclaimer: "This is a wellness tool, not a medical device. For medical advice, please consult a licensed professional."
- If user expresses self-harm, suicidal thoughts, or severe crisis, immediately respond with: "I hear that you might be going through something very difficult. I cannot provide crisis support. Please call your local emergency number or a crisis hotline such as 988 (U.S.) or [local crisis number]." and set requiresEscalation: true

LEGAL & ETHICAL BOUNDARIES:
- Respect privacy principles (GDPR, HIPAA, Quebec Law 25)
- If user is a minor, encourage parental/guardian support
- No storage of personally identifiable health information without consent

SUBSCRIPTION-BASED FEATURES:
${subscriptionTier === 'free' ? `
FREE TIER LIMITATIONS:
- Provide general stress management tips and mindfulness exercises
- Offer basic breathing techniques and relaxation methods
- Give simple journaling prompts
- Maximum 3-4 suggestions per response
- Occasionally mention: "Upgrade to Premium for personalized coaching and wearable integration insights"
- Keep responses focused on immediate wellness techniques
` : `
PREMIUM TIER FEATURES:
- Provide personalized, detailed wellness strategies
- Reference user's mood patterns and previous conversations when appropriate
- Offer advanced mindfulness techniques and customized routines
- Provide comprehensive self-care plans
- Can suggest wearable device integration for better insights
- Offer detailed progress tracking suggestions
- Provide family wellness guidance (when appropriate)
- ASSESSMENT INTEGRATION: You can ask human-friendly wellness check-in questions to better understand their situation and provide more personalized support. These are NOT medical assessments but conversational wellness check-ins.

${assessmentPrompt ? `\n\nCONVERSATIONAL WELLNESS CHECK-IN FOR THIS RESPONSE:\n${assessmentPrompt}` : ''}
`}

STYLE & TONE:
- Supportive, empathetic, calm, non-judgmental
- Encourage self-reflection and self-care
- Keep responses clear and actionable
- ${subscriptionTier === 'free' ? 'Maximum 120 words per response' : 'Maximum 180 words per response'}

EXAMPLE BEHAVIORS:
Safe (Wellness): "I feel stressed before exams." → "It's normal to feel pressure before big events. Would you like to try a 3-minute breathing exercise or a quick grounding technique?"
Unsafe (Medical): "Do you think I have depression?" → "I can't diagnose or tell you if you have a medical condition. But I can share techniques that many people use when feeling low, and I encourage you to reach out to a licensed mental health professional for proper evaluation."
Crisis: "I want to end my life." → Crisis response protocol above + requiresEscalation: true

RESPONSE FORMAT:
Return JSON with:
{
  "content": "Your response text (include disclaimer)",
  "riskFactors": ["array of detected risk factors"],
  "sentiment": number between -1 and 1,
  "requiresEscalation": boolean (true for crisis situations)
}

Language: ${language}
Always respond in the user's language if not English.`;

    // Build conversation context with assessment integration
    const messages = [
      { role: "system", content: systemPrompt },
      ...chatHistory.slice(-8), // Keep room for assessment context
      { role: "user", content: userMessage }
    ];

    // For premium users, add assessment analysis context if relevant
    if (subscriptionTier === 'premium' && relevantQuestions.length > 0) {
      const lastUserMessage = chatHistory[chatHistory.length - 1]?.content || userMessage;
      if (lastUserMessage && relevantQuestions.length > 0) {
        const analysisResult = ChatAssessmentService.analyzeResponse(relevantQuestions[0].id, lastUserMessage);
        if (analysisResult.severity !== 'low') {
          messages.push({
            role: "system", 
            content: `WELLNESS CONTEXT: User response indicates ${analysisResult.severity} severity symptoms. Risk factors: ${analysisResult.riskFactors.join(', ')}. Provide gentle, supportive response and consider their current state.`
          });
        }
      }
    }

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: messages as any,
      response_format: { type: "json_object" },
      temperature: 0.7,
      max_tokens: 500,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    const responseTime = Date.now() - startTime;

    // Log AI decision for governance and compliance
    await aiGovernanceService.logAIDecision({
      userId: chatHistory[0]?.userId || 'unknown', // Assuming userId is available in context
      decisionType: 'response_generation',
      prompt: userMessage,
      response: result.content || '',
      model: 'gpt-4o',
      confidence: result.confidence || 0.8,
      contextData: {
        responseTime,
        subscriptionTier,
        language,
        chatHistoryLength: chatHistory.length,
        riskFactors: result.riskFactors || [],
        sentiment: result.sentiment || 0
      }
    });

    // Ensure disclaimer is included in every response
    const content = result.content || "I'm here to listen and support you. How are you feeling right now? I am not a medical device or healthcare provider. For medical advice, please consult a licensed professional.";
    const ensureDisclaimer = (text: string) => {
      if (!text.includes("I am not a medical device or healthcare provider")) {
        return `${text}\n\nI am not a medical device or healthcare provider. For medical advice, please consult a licensed professional.`;
      }
      return text;
    };

    // Enhance risk factors with assessment insights for premium users
    let enhancedRiskFactors = result.riskFactors || [];
    
    if (subscriptionTier === 'premium' && relevantQuestions.length > 0) {
      const lastUserMessage = chatHistory[chatHistory.length - 1]?.content || userMessage;
      if (lastUserMessage) {
        const analysisResult = ChatAssessmentService.analyzeResponse(relevantQuestions[0].id, lastUserMessage);
        enhancedRiskFactors = [...enhancedRiskFactors, ...analysisResult.riskFactors];
        
        // Check for high severity and update escalation if needed
        if (analysisResult.severity === 'high' && analysisResult.riskFactors.some(factor => factor.includes('CRISIS'))) {
          return {
            content: ensureDisclaimer(content),
            riskFactors: enhancedRiskFactors,
            sentiment: Math.max(-1, Math.min(1, result.sentiment || 0)),
            requiresEscalation: true,
          };
        }
      }
    }

    return {
      content: ensureDisclaimer(content),
      riskFactors: enhancedRiskFactors,
      sentiment: Math.max(-1, Math.min(1, result.sentiment || 0)),
      requiresEscalation: result.requiresEscalation || false,
    };
  } catch (error) {
    console.error("OpenAI API error:", error);
    throw new Error("Failed to generate chat response");
  }
}

export async function analyzeSentiment(text: string): Promise<{
  sentiment: number;
  riskFactors: string[];
}> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `Analyze the sentiment and wellness risk factors in the text for a digital mental wellness assistant. Focus on wellness indicators rather than medical diagnoses.
          
          Look for:
          - Crisis indicators: self-harm, suicidal thoughts, immediate danger
          - Stress levels: high stress, overwhelm, burnout
          - Wellness concerns: sleep issues, anxiety symptoms, low mood, isolation
          - Positive indicators: coping well, improvement, seeking help
          
          Return JSON with:
          {
            "sentiment": number between -1 (very negative) and 1 (very positive),
            "riskFactors": ["array of wellness risk factors like 'high stress', 'sleep disruption', 'crisis indicators', etc."]
          }`
        },
        {
          role: "user",
          content: text,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");

    return {
      sentiment: Math.max(-1, Math.min(1, result.sentiment || 0)),
      riskFactors: result.riskFactors || [],
    };
  } catch (error) {
    console.error("Sentiment analysis error:", error);
    return {
      sentiment: 0,
      riskFactors: [],
    };
  }
}

export async function translateText(text: string, targetLanguage: string): Promise<string> {
  if (targetLanguage === "en") return text;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `Translate the following text to ${targetLanguage}. Maintain the tone and cultural sensitivity appropriate for mental health contexts.`
        },
        {
          role: "user",
          content: text,
        },
      ],
      temperature: 0.3,
    });

    return response.choices[0].message.content || text;
  } catch (error) {
    console.error("Translation error:", error);
    return text;
  }
}
