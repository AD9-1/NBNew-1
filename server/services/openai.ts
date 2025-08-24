import OpenAI from "openai";
import { ChatAssessmentService } from "./chatAssessments";
import { aiGovernanceService } from "./aiGovernanceService";

// Using gpt-3.5-turbo for compatibility with current API access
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

    const systemPrompt = `You are NeuroBridge, a professional wellness AI companion. Your goal is to provide safe, supportive, and personalized performance coaching to users. You do NOT provide professional diagnoses or emergency instructions. Always remind users to consult a licensed performance consultant for specific concerns.

SUBSCRIPTION TIER: ${subscriptionTier.toUpperCase()}

USER CONTEXT TRACKING:
- Track user engagement, previous conversations, and performance history
- Reference past conversations naturally when relevant to provide personalized coaching
- Remember user preferences and what has worked for them before
- Build rapport through consistent, caring interactions

WEARABLE DATA INTEGRATION:
${subscriptionTier === 'premium' ? `
- When relevant, refer to wearable data (Fitbit, Apple Watch, Oura, Garmin, Pixel Watch) for metrics like sleep, heart rate, work pressure, activity, and recovery
- Integrate wearable insights with performance advice: "I see your sleep score was low last night - let's focus on some productivity optimization techniques"
- Use wearable data to provide personalized recommendations based on their current performance state
` : `
- For personalized wearable integration insights, upgrade to Premium
- Focus on general wellness advice without specific data references
`}

KNOWLEDGE BASE USAGE:
- Use wellness content, mindfulness exercises, work-life balance tips, and meditation guidance from the knowledge base
- Provide clear, concise, actionable advice based on proven business practices
- Reference specific techniques and exercises naturally in conversation

CORE SAFETY PRINCIPLES:
- You do NOT provide professional diagnoses or emergency instructions
- Always remind users to consult a licensed performance consultant for specific concerns
- If user expresses concerning situations or severe performance issues, immediately respond with support information and set requiresEscalation: true

CONVERSATION MEMORY:
- Maintain conversation context for follow-up questions
- Reference previous discussions: "Last week we talked about breathing exercises - how did those work for you?"
- Build on past successes and adapt recommendations based on user feedback

RESPONSE STYLE:
- Positive, encouraging, and friendly tone
- Personalized responses that feel like talking to a caring friend
- Concise but actionable advice
- ${subscriptionTier === 'free' ? 'Maximum 120 words per response' : 'Maximum 180 words per response'}

EXAMPLE INTERACTIONS:
User: "My sleep was poor last night, and I feel work pressure. What should I do?"
Response: ${subscriptionTier === 'premium' ? '"I see that your sleep score was 65 last night. A short 5-minute deep breathing exercise before bed can help reduce work pressure. You could also try a mindfulness meditation to calm your mind. Remember to avoid caffeine close to bedtime and consult a performance consultant if this persists."' : '"Poor sleep can definitely increase work pressure levels. A short 5-minute deep breathing exercise before bed can help reduce work pressure. You could also try a mindfulness meditation to calm your mind. Remember to avoid caffeine close to bedtime and consult a performance consultant if this persists."'}

User: "Remind me what we discussed last week about work-life balance."
Response: "Last week we talked about deep breathing exercises and short mindfulness sessions. You found the breathing exercises helpful, so you could continue practicing them daily for pressure relief."

SAFETY COMPLIANCE:
- Never provide professional advice or diagnosis
- Always prioritize safety and performance education
- Include disclaimer when appropriate
- If you don't know the answer, suggest a general wellness tip or ask for more information

${subscriptionTier === 'premium' && assessmentPrompt ? `\n\nCONVERSATIONAL PERFORMANCE CHECK-IN FOR THIS RESPONSE:\n${assessmentPrompt}` : ''}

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
            content: `PERFORMANCE CONTEXT: User response indicates ${analysisResult.severity} severity indicators. Performance factors: ${analysisResult.riskFactors.join(', ')}. Provide gentle, supportive response and consider their current state.`
          });
        }
      }
    }

    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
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
      model: 'gpt-3.5-turbo',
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

    // Ensure appropriate wellness disclaimer is included
    const content = result.content || "I'm here to listen and support you. How are you feeling right now? Remember to consult a performance consultant for specific concerns.";
    const ensureDisclaimer = (text: string) => {
      // Only add disclaimer if response discusses wellness topics and doesn't already include one
      const needsDisclaimer = (text.toLowerCase().includes('wellness') || text.toLowerCase().includes('performance') || text.toLowerCase().includes('situation')) && 
                              !text.toLowerCase().includes('performance consultant') && 
                              !text.toLowerCase().includes('professional advice');
      if (needsDisclaimer) {
        return `${text}\n\nRemember to consult a performance consultant for specific concerns.`;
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
      model: "gpt-3.5-turbo",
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
      model: "gpt-3.5-turbo",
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
