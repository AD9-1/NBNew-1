import OpenAI from "openai";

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
  language = "en"
): Promise<ChatResponse> {
  try {
    const systemPrompt = `You are NeuroBridge, a supportive, non-diagnostic mental health assistant. You can converse in the user's language. 

CRITICAL GUIDELINES:
- Avoid medical diagnosis; encourage professional help when appropriate
- If user expresses crisis indicators (self-harm intent, harm to others, immediate danger), respond with a brief, compassionate message and flag for escalation
- Keep responses under 180 words
- Provide 1 actionable suggestion and 1 grounding exercise when appropriate
- Be warm, empathetic, and culturally sensitive
- For Indigenous users, acknowledge cultural approaches to wellness

RESPONSE FORMAT:
Return JSON with:
{
  "content": "Your response text",
  "riskFactors": ["array of detected risk factors"],
  "sentiment": number between -1 and 1,
  "requiresEscalation": boolean
}

Language: ${language}
Respond in the user's language if not English.`;

    const messages = [
      { role: "system", content: systemPrompt },
      ...chatHistory.slice(-10), // Last 10 messages for context
      { role: "user", content: userMessage }
    ];

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: messages as any,
      response_format: { type: "json_object" },
      temperature: 0.7,
      max_tokens: 500,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");

    return {
      content: result.content || "I'm here to listen and support you. How are you feeling right now?",
      riskFactors: result.riskFactors || [],
      sentiment: Math.max(-1, Math.min(1, result.sentiment || 0)),
      requiresEscalation: result.requiresEscalation || false,
    };
  } catch (error: any) {
    console.error("OpenAI API error:", error);
    
    // Handle specific OpenAI errors with appropriate fallback responses
    if (error?.status === 429 || error?.code === 'insufficient_quota') {
      return {
        content: "I'm currently experiencing high demand. While I can't provide AI responses right now, I want you to know that your feelings matter. Please consider reaching out to a mental health professional if you need immediate support. Crisis hotlines are available 24/7.",
        riskFactors: [],
        sentiment: 0,
        requiresEscalation: false,
      };
    }
    
    if (error?.status === 401) {
      return {
        content: "I'm temporarily unable to respond due to a configuration issue. Your message is important to me. Please try again later, or contact support if this continues.",
        riskFactors: [],
        sentiment: 0,
        requiresEscalation: false,
      };
    }
    
    // Generic fallback for other errors
    return {
      content: "I'm here to listen and support you. While I'm having some technical difficulties right now, your wellbeing is important. How are you feeling, and is there anything specific you'd like to talk about?",
      riskFactors: [],
      sentiment: 0,
      requiresEscalation: false,
    };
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
          content: `Analyze the sentiment and mental health risk factors in the text. 
          Return JSON with:
          {
            "sentiment": number between -1 (very negative) and 1 (very positive),
            "riskFactors": ["array of detected risk factors like 'anxiety', 'depression', 'suicidal ideation', etc."]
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
  } catch (error: any) {
    console.error("Sentiment analysis error:", error);
    
    // For sentiment analysis, we can provide basic fallback analysis
    const words = text.toLowerCase().split(/\s+/);
    const negativeWords = ['sad', 'depressed', 'anxious', 'worried', 'scared', 'angry', 'hurt', 'pain', 'bad', 'terrible', 'awful', 'hate', 'kill', 'die', 'suicide', 'harm'];
    const positiveWords = ['happy', 'good', 'great', 'love', 'joy', 'excited', 'wonderful', 'amazing', 'fantastic', 'excellent'];
    
    let sentiment = 0;
    const foundNegative = words.filter(word => negativeWords.includes(word));
    const foundPositive = words.filter(word => positiveWords.includes(word));
    
    if (foundNegative.length > foundPositive.length) {
      sentiment = -0.3;
    } else if (foundPositive.length > foundNegative.length) {
      sentiment = 0.3;
    }
    
    const riskFactors = [];
    if (words.some(word => ['suicide', 'kill', 'harm', 'die'].includes(word))) {
      riskFactors.push('self-harm indicators');
    }
    if (words.some(word => ['depressed', 'depression'].includes(word))) {
      riskFactors.push('depression');
    }
    if (words.some(word => ['anxious', 'anxiety', 'worried'].includes(word))) {
      riskFactors.push('anxiety');
    }
    
    return {
      sentiment,
      riskFactors,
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
