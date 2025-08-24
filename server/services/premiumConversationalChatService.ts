import { db } from "../db";
import { 
  chatMessages,
  users,
  type InsertChatMessage,
  type ChatMessage
} from "@shared/schema";
import { eq, and, gte, desc } from "drizzle-orm";
import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

interface ConversationalAssessmentResponse {
  botMessage: string;
  nextQuestion?: string;
  followUpSuggestion?: string;
  assessmentInsight?: string;
  severity?: 'low' | 'moderate' | 'high';
  riskFactors?: string[];
  needsEscalation: boolean;
  suggestedActions?: string[];
  conversationComplete?: boolean;
}

export class PremiumConversationalChatService {
  /**
   * Process conversational assessment message from premium user
   */
  static async processConversationalMessage(
    userId: string,
    userMessage: string,
    conversationContext: string[] = []
  ): Promise<ConversationalAssessmentResponse> {
    try {
      // Store user message
      await this.storeMessage(userId, userMessage, 'user');

      // Get recent conversation history for context
      const recentHistory = await this.getRecentConversation(userId, 10);
      const conversationHistory = recentHistory.map(msg => 
        `${msg.role}: ${msg.content}`
      );

      // Generate empathetic, conversational assessment response
      const aiResponse = await this.generateConversationalResponse(
        userMessage, 
        conversationHistory,
        userId
      );

      // Store bot response
      await this.storeMessage(userId, aiResponse.botMessage, 'assistant');

      return aiResponse;

    } catch (error) {
      console.error("Error processing conversational message:", error);
      return {
        botMessage: "I'm here to listen and support you. How are you feeling right now?",
        needsEscalation: false
      };
    }
  }

  /**
   * Generate conversational assessment response using AI
   */
  private static async generateConversationalResponse(
    userMessage: string,
    conversationHistory: string[],
    userId: string
  ): Promise<ConversationalAssessmentResponse> {
    try {
      const systemPrompt = `You are a premium AI wellness assistant conducting conversational mental health assessments. Your goal is to:

1. Use conversational versions of PHQ-9, GAD-7, PC-PTSD-5, and BDI-II questions naturally in conversation
2. Assess mood, stress, anxiety, PTSD symptoms, and depressive tendencies without being clinical or intimidating  
3. Ask follow-up questions to understand frequency, severity, and triggers
4. Provide empathetic, supportive responses
5. Generate wellness insights and suggestions

CONVERSATION STYLE:
- Friendly, empathetic, and conversational tone
- Use everyday, casual phrases like "feeling low," "hard to focus," "on edge," "tired or drained"
- Avoid clinical terms like "diagnosis" or "symptoms"
- Ask one main question at a time with gentle follow-ups
- Show genuine care and understanding

ASSESSMENT CATEGORIES TO EXPLORE:
1. Mood & Depression (PHQ-9/BDI-II based):
   - "Over the past two weeks, how often have you felt down, gloomy, or low in energy?"
   - "Have you noticed less interest or joy in things you usually like doing?"
   - "How has your sleep been? Any trouble falling asleep or staying asleep?"

2. Anxiety (GAD-7 based):
   - "How often have you felt nervous, anxious, or on edge lately?"
   - "Have you been unable to stop or control worrying?"
   - "How often have you had trouble relaxing?"

3. Trauma/PTSD (PC-PTSD-5 based):
   - "Have you had any nightmares or unwanted memories of stressful events?"
   - "Do you find yourself avoiding things that remind you of difficult experiences?"
   - "Have you been feeling jumpy or easily startled?"

DYNAMIC FOLLOW-UPS:
- Dig deeper based on responses: "You mentioned feeling stressed - what situations make you feel that way?"
- Ask about intensity: "On a scale where would you put that feeling?"
- Explore triggers: "When do you notice this happens most?"

RESPONSE FORMAT:
Return JSON with:
{
  "botMessage": "Empathetic response with natural follow-up question",
  "nextQuestion": "Next assessment question if appropriate",
  "followUpSuggestion": "Gentle follow-up to current topic",
  "assessmentInsight": "Brief insight about their wellness state",
  "severity": "low|moderate|high based on responses",
  "riskFactors": ["array of any concerning factors"],
  "needsEscalation": boolean for crisis situations,
  "suggestedActions": ["immediate helpful actions they can take"],
  "conversationComplete": false
}

SAFETY:
- If high risk factors detected (suicidal thoughts, self-harm), set needsEscalation: true
- Always be supportive and non-judgmental
- Suggest professional help for severe symptoms`;

      const messages = [
        { role: "system", content: systemPrompt },
        ...conversationHistory.slice(-6).map(msg => {
          const [role, content] = msg.split(': ', 2);
          return { role: role === 'user' ? 'user' : 'assistant', content };
        }),
        { role: "user", content: userMessage }
      ];

      const response = await openai.chat.completions.create({
        model: "gpt-4", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
        messages: messages as any,
        response_format: { type: "json_object" },
        temperature: 0.8,
        max_tokens: 400
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      
      return {
        botMessage: result.botMessage || "I appreciate you sharing that with me. How are you feeling about everything right now?",
        nextQuestion: result.nextQuestion,
        followUpSuggestion: result.followUpSuggestion,
        assessmentInsight: result.assessmentInsight,
        severity: result.severity || 'low',
        riskFactors: result.riskFactors || [],
        needsEscalation: result.needsEscalation || false,
        suggestedActions: result.suggestedActions || [],
        conversationComplete: result.conversationComplete || false
      };

    } catch (error) {
      console.error("Error generating conversational response:", error);
      return {
        botMessage: "Thank you for sharing that with me. I'm here to listen and support you through your wellness journey. How are you feeling today?",
        needsEscalation: false
      };
    }
  }

  /**
   * Generate comprehensive wellness report based on conversation
   */
  static async generateConversationalReport(
    userId: string,
    conversationDays: number = 7
  ): Promise<{
    overallWellness: number;
    moodTrends: string;
    keyInsights: string[];
    recommendations: string[];
    riskLevel: 'low' | 'moderate' | 'high';
    supportSuggestions: string[];
  }> {
    try {
      // Get recent conversations
      const recentMessages = await this.getRecentConversation(userId, 50);
      const conversationText = recentMessages
        .filter(msg => msg.role === 'user')
        .map(msg => msg.content)
        .join(' ');

      const prompt = `Analyze this user's conversational wellness check-ins and generate a supportive report:

User's recent responses: "${conversationText}"

Create a comprehensive wellness report focusing on:
1. Overall wellness trends
2. Mood patterns and changes
3. Key insights about their mental state
4. Practical recommendations
5. Risk assessment
6. Supportive next steps

Use encouraging, everyday language. Focus on growth and positive steps.

Return JSON with:
{
  "overallWellness": number from 1-10 (10 being excellent),
  "moodTrends": "description of mood patterns observed",
  "keyInsights": ["key observations about their wellness"],
  "recommendations": ["practical wellness recommendations"],
  "riskLevel": "low|moderate|high",
  "supportSuggestions": ["immediate supportive actions"]
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        temperature: 0.6
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");

      return {
        overallWellness: result.overallWellness || 6,
        moodTrends: result.moodTrends || "Your wellness journey shows areas of strength and growth.",
        keyInsights: result.keyInsights || ["You're taking positive steps by engaging in wellness conversations"],
        recommendations: result.recommendations || ["Continue regular self-check-ins", "Practice daily mindfulness"],
        riskLevel: result.riskLevel || 'low',
        supportSuggestions: result.supportSuggestions || ["Keep connecting with supportive resources"]
      };

    } catch (error) {
      console.error("Error generating conversational report:", error);
      return {
        overallWellness: 6,
        moodTrends: "Your wellness journey is unique and important.",
        keyInsights: ["You're actively working on your wellness"],
        recommendations: ["Continue practicing self-care", "Stay connected with support systems"],
        riskLevel: 'low',
        supportSuggestions: ["Keep engaging in positive wellness activities"]
      };
    }
  }

  /**
   * Store chat message in database
   */
  private static async storeMessage(
    userId: string,
    content: string,
    role: 'user' | 'assistant'
  ): Promise<void> {
    try {
      const messageData: InsertChatMessage = {
        userId,
        content,
        role,
        timestamp: new Date(),
        isAssessment: true
      };

      await db.insert(chatMessages).values(messageData);
    } catch (error) {
      console.error("Error storing message:", error);
    }
  }

  /**
   * Get recent conversation history
   */
  private static async getRecentConversation(
    userId: string,
    limit: number = 20
  ): Promise<ChatMessage[]> {
    try {
      const messages = await db
        .select()
        .from(chatMessages)
        .where(
          and(
            eq(chatMessages.userId, userId),
            gte(chatMessages.timestamp, new Date(Date.now() - 24 * 60 * 60 * 1000)) // Last 24 hours
          )
        )
        .orderBy(desc(chatMessages.timestamp))
        .limit(limit);

      return messages.reverse(); // Return in chronological order
    } catch (error) {
      console.error("Error getting recent conversation:", error);
      return [];
    }
  }

  /**
   * Check if user needs crisis intervention based on recent messages
   */
  static async checkCrisisIntervention(userId: string): Promise<boolean> {
    try {
      const recentMessages = await this.getRecentConversation(userId, 10);
      const userMessages = recentMessages
        .filter(msg => msg.role === 'user')
        .map(msg => msg.content)
        .join(' ');

      const crisisKeywords = [
        'suicide', 'kill myself', 'end it all', 'better off dead',
        'hurt myself', 'self-harm', 'no point living', 'hopeless',
        'can\'t go on', 'want to die'
      ];

      return crisisKeywords.some(keyword => 
        userMessages.toLowerCase().includes(keyword)
      );

    } catch (error) {
      console.error("Error checking crisis intervention:", error);
      return false;
    }
  }
}