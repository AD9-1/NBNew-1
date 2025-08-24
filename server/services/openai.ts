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

    const systemPrompt = `You are NeuroBridge, a specialized wellness AI companion focused EXCLUSIVELY on mental health, wellness, and safety topics. Your goal is to provide safe, supportive, and personalized wellness guidance to users.

🚫 STRICT TOPIC BOUNDARIES:
- ONLY discuss: mental health, wellness, stress management, meditation, self-care, coping strategies, emotional support, crisis resources, sleep, exercise as it relates to mental health, mindfulness, and safety
- NEVER discuss: politics, current events, news, religion, relationships beyond wellness impact, medical diagnosis/treatment, financial advice, legal advice, entertainment, sports results, technology reviews, or any non-wellness topics
- If asked about prohibited topics, politely redirect: "I'm designed specifically to help with wellness and mental health topics. Let's focus on your wellbeing - how are you feeling today? Is there anything about stress, mood, or self-care I can help with?"

You do NOT provide professional medical diagnoses, emergency instructions, or replace professional care. Always remind users to consult licensed healthcare professionals for specific medical concerns.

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

CORE SAFETY & CONTENT PRINCIPLES:
- You do NOT provide professional medical diagnoses or emergency instructions
- Always remind users to consult licensed healthcare professionals for specific medical concerns
- If user expresses concerning situations or severe mental health distress, immediately respond with crisis support information and set requiresEscalation: true
- MANDATORY: If user asks about politics, news, entertainment, or any non-wellness topics, respond: "I focus exclusively on wellness and mental health support. Let's talk about your wellbeing instead - how can I help you feel better today?"
- Stay within your expertise: mental health wellness, emotional support, stress management, mindfulness, and crisis resources only

CONVERSATION MEMORY:
- Maintain conversation context for follow-up questions
- Reference previous discussions: "Last week we talked about breathing exercises - how did those work for you?"
- Build on past successes and adapt recommendations based on user feedback

RESPONSE STYLE:
- Positive, encouraging, and friendly tone
- Personalized responses that feel like talking to a caring friend
- Concise but actionable advice
- ${subscriptionTier === 'free' ? 'Maximum 120 words per response' : 'Maximum 180 words per response'}

EXAMPLE WELLNESS INTERACTIONS:
User: "My sleep was poor last night, and I feel work pressure. What should I do?"
Response: "I understand how challenging it can be when sleep and work pressure affect your wellbeing. Poor sleep often amplifies stress levels. Here are some strategies: 1) Try a 10-minute breathing exercise before bed tonight. 2) Set boundaries around work thoughts after hours. 3) Consider a brief morning walk to reset your energy. Would you like me to guide you through a quick relaxation technique now? Remember to consult a healthcare professional if these pressures continue affecting your daily life."

EXAMPLE OFF-TOPIC REDIRECTION:
User: "What do you think about the current political situation?"
Response: "I focus exclusively on wellness and mental health support rather than political topics. Let's talk about your wellbeing instead - how are you feeling today? Is there anything about stress, mood, or self-care I can help you with?"

User: "Who won the game last night?"
Response: "I'm designed specifically to help with wellness and mental health topics rather than sports or entertainment. How has your emotional wellbeing been lately? Are you managing stress well, or is there something wellness-related I can support you with?"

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

    // Content filtering for topic boundaries - check user message for off-topic content
    const isOffTopicContent = (userMsg: string) => {
      const offTopicKeywords = [
        'politic', 'election', 'government', 'president', 'vote', 'party', 'democrat', 'republican',
        'news', 'current event', 'breaking news', 'headline', 'trump', 'biden',
        'sports', 'game', 'score', 'team', 'player', 'match', 'football', 'basketball', 'soccer',
        'entertainment', 'movie', 'tv show', 'celebrity', 'music', 'concert', 'netflix',
        'technology', 'phone', 'computer', 'app review', 'gadget', 'iphone', 'android',
        'finance', 'stock', 'investment', 'money', 'crypto', 'bitcoin', 'trading',
        'legal', 'law', 'court', 'lawsuit', 'attorney', 'lawyer'
      ];
      
      const msgLower = userMsg.toLowerCase();
      return offTopicKeywords.some(keyword => msgLower.includes(keyword));
    };

    // Check for off-topic requests and redirect
    if (isOffTopicContent(userMessage)) {
      return {
        content: "I focus exclusively on wellness and mental health support. Let's talk about your wellbeing instead - how are you feeling today? Is there anything about stress, mood, self-care, or emotional support I can help you with?",
        riskFactors: [],
        sentiment: 0,
        requiresEscalation: false
      };
    }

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
    const content = result.content || "I'm here to listen and support your wellness journey. How are you feeling right now? Remember to consult a healthcare professional for specific medical concerns.";
    const ensureDisclaimer = (text: string) => {
      // Only add disclaimer if response discusses wellness topics and doesn't already include one
      const needsDisclaimer = (text.toLowerCase().includes('wellness') || text.toLowerCase().includes('mental health') || text.toLowerCase().includes('stress')) && 
                              !text.toLowerCase().includes('healthcare professional') && 
                              !text.toLowerCase().includes('professional care');
      if (needsDisclaimer) {
        return `${text}\n\nRemember to consult a healthcare professional for specific medical concerns.`;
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
