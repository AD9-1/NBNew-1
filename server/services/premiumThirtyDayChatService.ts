import { db } from "../db";
import { eq, desc, and, gte, lte } from "drizzle-orm";
import { 
  premiumChatExperiences, 
  premiumChatProgress, 
  premiumReflections,
  wearableData,
  type PremiumChatExperience,
  type PremiumChatProgress,
  type PremiumReflection,
  type InsertPremiumChatExperience,
  type InsertPremiumChatProgress,
  type InsertPremiumReflection
} from "@shared/schema";
import OpenAI from "openai";
import { ConversationalAssessmentService } from "./conversationalAssessmentService";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

interface PremiumUserResponse {
  dayNumber: number;
  questionNumber: number;
  question: string;
  response: string;
  exerciseRequested?: boolean;
}

interface PremiumChatResponse {
  botMessage: string;
  isComplete: boolean;
  exerciseOffered?: {
    type: string;
    description: string;
    duration: number; // in minutes
  };
  aiTip?: string;
  nextQuestion?: {
    question: string;
    type: "choice" | "yes_no" | "text";
    choices?: string[];
    questionNumber: number;
  };
  weeklyReflection?: boolean;
  monthlyReflection?: boolean;
  wearableInsight?: string;
}

export class PremiumThirtyDayChatService {
  
  // Comprehensive 30-day premium flow based on provided structure
  private premiumDayFlow = {
    1: {
      questions: [
        {
          text: "How are you feeling right now?",
          type: "choice" as const,
          choices: ["Happy", "Calm", "Tired", "Stressed", "Sad", "Anxious", "Other"],
          field: "moodRating"
        },
        {
          text: "On a scale of 1–10, how would you rate your stress level today?",
          type: "choice" as const,
          choices: ["1-2 (Very Low)", "3-4 (Low)", "5-6 (Medium)", "7-8 (High)", "9-10 (Very High)"],
          field: "stressLevel"
        },
        {
          text: "Would you like a short AI-guided breathing exercise now?",
          type: "yes_no" as const,
          field: "exerciseOffered",
          exercise: { type: "breathing", duration: 2 }
        }
      ]
    },
    2: {
      questions: [
        {
          text: "Did you sleep well last night?",
          type: "choice" as const,
          choices: ["Yes", "Somewhat", "No"],
          field: "sleepQuality"
        },
        {
          text: "How would you rate your energy today?",
          type: "choice" as const,
          choices: ["Low", "Medium", "High"],
          field: "energyLevel"
        },
        {
          text: "Would you like a personalized sleep tip based on wearable data?",
          type: "yes_no" as const,
          field: "wearableTip",
          wearableIntegration: true
        }
      ]
    },
    3: {
      questions: [
        {
          text: "What is your main source of stress today?",
          type: "choice" as const,
          choices: ["Work/School", "Relationships", "Health", "Money", "Family", "Other"],
          field: "stressSource"
        },
        {
          text: "Which coping strategy will you use today?",
          type: "choice" as const,
          choices: ["Breathing", "Exercise", "Journaling", "Talking", "Other"],
          field: "copingStrategy"
        },
        {
          text: "Would you like a personalized AI suggestion for stress reduction?",
          type: "yes_no" as const,
          field: "aiTip"
        }
      ]
    },
    4: {
      questions: [
        {
          text: "Did you have meaningful social interaction today?",
          type: "yes_no" as const,
          field: "socialInteraction"
        },
        {
          text: "Which wellness habit are you tracking this week?",
          type: "choice" as const,
          choices: ["Mindfulness", "Exercise", "Sleep", "Hydration", "Social Connection", "Other"],
          field: "habitTracking"
        },
        {
          text: "Did you meet your habit goal yesterday?",
          type: "yes_no" as const,
          field: "habitAchieved"
        }
      ]
    },
    5: {
      questions: [
        {
          text: "Over the past week, how has your mood changed?",
          type: "choice" as const,
          choices: ["Improved", "Same", "Declined"],
          field: "moodTrend"
        },
        {
          text: "Which habit or activity had the most positive impact?",
          type: "choice" as const,
          choices: ["Exercise", "Sleep", "Mindfulness", "Social Connection", "Work-Life Balance", "Other"],
          field: "mostImpactfulActivity"
        },
        {
          text: "Would you like an AI-generated weekly summary with insights?",
          type: "yes_no" as const,
          field: "weeklySummary",
          weeklyReflection: true
        }
      ]
    }
    // Continue pattern for all 30 days based on attached flow...
  };

  // Get user's premium progress
  async getUserProgress(userId: string): Promise<PremiumChatProgress | null> {
    const progress = await db
      .select()
      .from(premiumChatProgress)
      .where(eq(premiumChatProgress.userId, userId))
      .limit(1);
    
    return progress[0] || null;
  }

  // Initialize premium experience
  async initializePremiumExperience(userId: string): Promise<PremiumChatProgress> {
    const existing = await this.getUserProgress(userId);
    
    if (existing) {
      return existing;
    }

    const [newProgress] = await db
      .insert(premiumChatProgress)
      .values({
        userId,
        currentDay: 1,
        currentQuestion: 1,
        completionStatus: "active",
        wearableIntegrationActive: true
      })
      .returning();

    return newProgress;
  }

  // Get today's question for premium user
  async getTodaysQuestion(userId: string): Promise<{ 
    question: string; 
    type: string; 
    choices?: string[]; 
    day: number; 
    questionNumber: number;
    isComplete?: boolean;
  } | null> {
    const progress = await this.getUserProgress(userId);
    
    if (!progress || (progress.currentDay || 1) > 30) {
      return { question: "", type: "", day: 30, questionNumber: 3, isComplete: true };
    }

    const currentDay = progress.currentDay || 1;
    const currentQuestion = progress.currentQuestion || 1;
    
    const dayFlow = this.premiumDayFlow[currentDay as keyof typeof this.premiumDayFlow];
    
    if (!dayFlow || currentQuestion > dayFlow.questions.length) {
      // Move to next day
      if (currentDay >= 30) {
        return { question: "", type: "", day: 30, questionNumber: 3, isComplete: true };
      }
      
      // Generate dynamic question for days not in flow
      return {
        question: `Day ${currentDay}: How are you feeling today?`,
        type: "choice",
        choices: ["Happy", "Calm", "Tired", "Stressed", "Sad", "Anxious"],
        day: currentDay,
        questionNumber: 1
      };
    }

    const question = dayFlow.questions[currentQuestion - 1];
    
    return {
      question: question.text,
      type: question.type,
      choices: 'choices' in question ? question.choices : undefined,
      day: currentDay,
      questionNumber: currentQuestion
    };
  }

  // Process premium user response with AI and wearable integration
  async processPremiumResponse(userId: string, response: PremiumUserResponse): Promise<PremiumChatResponse> {
    const progress = await this.getUserProgress(userId);
    
    if (!progress) {
      return {
        botMessage: "Let me set up your premium wellness journey! ✨",
        isComplete: false
      };
    }

    // Store response in database
    await this.storePremiumResponse(userId, response);
    
    // Generate AI-powered response
    const botMessage = await this.generateAIResponse(userId, response);
    
    // Check for wearable integration
    const wearableInsight = await this.getWearableInsight(userId, response);
    
    // Determine if exercise should be offered
    const exerciseOffered = this.shouldOfferExercise(response);
    
    // Generate AI tip if requested
    const aiTip = await this.generatePersonalizedTip(userId, response);
    
    // Check if this completes the day or if there are more questions
    const isLastQuestion = this.isLastQuestionOfDay(progress.currentDay || 1, progress.currentQuestion || 1);
    
    let nextQuestion;
    let updatedProgress = progress;
    
    if (!isLastQuestion) {
      // Move to next question of the day
      await db
        .update(premiumChatProgress)
        .set({ 
          currentQuestion: (progress.currentQuestion || 1) + 1,
          lastInteraction: new Date()
        })
        .where(eq(premiumChatProgress.userId, userId));
        
      const nextQuestionResult = await this.getTodaysQuestion(userId);
      if (nextQuestionResult && !nextQuestionResult.isComplete) {
        nextQuestion = {
          question: nextQuestionResult.question,
          type: nextQuestionResult.type as "choice" | "yes_no" | "text",
          choices: nextQuestionResult.choices,
          questionNumber: nextQuestionResult.questionNumber
        };
      }
    } else {
      // Move to next day
      const nextDay = (progress.currentDay || 1) + 1;
      await db
        .update(premiumChatProgress)
        .set({ 
          currentDay: nextDay,
          currentQuestion: 1,
          totalDaysCompleted: (progress.totalDaysCompleted || 0) + 1,
          lastInteraction: new Date()
        })
        .where(eq(premiumChatProgress.userId, userId));
    }

    // Check for weekly/monthly reflections
    const currentDayNum = progress.currentDay || 1;
    const weeklyReflection = this.shouldShowWeeklyReflection(currentDayNum);
    const monthlyReflection = this.shouldShowMonthlyReflection(currentDayNum);
    
    if (weeklyReflection) {
      await this.generateWeeklyReflection(userId, Math.ceil(currentDayNum / 7));
    }
    
    if (monthlyReflection) {
      await this.generateMonthlyReflection(userId);
    }

    return {
      botMessage,
      isComplete: (progress.currentDay || 1) >= 30 && isLastQuestion,
      exerciseOffered,
      aiTip,
      nextQuestion,
      weeklyReflection,
      monthlyReflection,
      wearableInsight
    };
  }

  // Store premium response with detailed tracking
  private async storePremiumResponse(userId: string, response: PremiumUserResponse) {
    const responseData: Partial<InsertPremiumChatExperience> = {
      userId,
      dayNumber: response.dayNumber,
      [`question${response.questionNumber}` as keyof InsertPremiumChatExperience]: response.question,
      [`response${response.questionNumber}` as keyof InsertPremiumChatExperience]: response.response,
    };

    // Extract structured data based on question content
    this.extractPremiumMetadata(response, responseData);

    await db
      .insert(premiumChatExperiences)
      .values(responseData as InsertPremiumChatExperience)
      .onConflictDoUpdate({
        target: [premiumChatExperiences.userId, premiumChatExperiences.dayNumber],
        set: responseData
      });
  }

  // Extract metadata from responses for premium tracking
  private extractPremiumMetadata(response: PremiumUserResponse, data: Partial<InsertPremiumChatExperience>) {
    const question = response.question.toLowerCase();
    const answer = response.response;

    if (question.includes('feeling') || question.includes('mood')) {
      data.moodRating = answer;
    } else if (question.includes('stress')) {
      const stressMatch = answer.match(/(\d+)/);
      if (stressMatch) {
        data.stressLevel = parseInt(stressMatch[1]);
      }
    } else if (question.includes('energy')) {
      data.energyLevel = answer;
    } else if (question.includes('sleep')) {
      data.sleepQuality = answer;
      const hoursMatch = answer.match(/(\d+\.?\d*)/);
      if (hoursMatch) {
        data.sleepHours = parseFloat(hoursMatch[1]);
      }
    } else if (question.includes('social') || question.includes('interaction')) {
      data.socialInteraction = answer.toLowerCase() === 'yes';
    } else if (question.includes('physical') || question.includes('exercise')) {
      data.physicalActivity = answer.toLowerCase() === 'yes';
    } else if (question.includes('mindfulness') || question.includes('meditation')) {
      data.mindfulnessPractice = answer.toLowerCase() === 'yes';
    } else if (question.includes('habit')) {
      if (question.includes('tracking') || question.includes('focus')) {
        data.habitTracking = answer;
      } else if (question.includes('goal') || question.includes('achieve')) {
        data.habitAchieved = answer.toLowerCase() === 'yes';
      }
    } else if (question.includes('coping')) {
      data.copingStrategy = answer;
    } else if (question.includes('source') && question.includes('stress')) {
      data.stressSource = answer;
    } else if (question.includes('motivated') || question.includes('motivation')) {
      data.motivationLevel = answer;
    }
  }

  // Generate AI-powered personalized responses
  private async generateAIResponse(userId: string, response: PremiumUserResponse): Promise<string> {
    try {
      const userHistory = await this.getUserHistory(userId, 7); // Last 7 days
      
      const prompt = `
        You are NeuroBridge, a premium AI wellness coach. Respond to this user's answer with empathy and personalized guidance.
        
        Current Day: ${response.dayNumber}/30
        Question: ${response.question}
        User Response: ${response.response}
        
        Recent History: ${JSON.stringify(userHistory)}
        
        Provide a supportive, encouraging response (2-3 sentences) that:
        1. Acknowledges their response with empathy
        2. Provides a personalized insight or tip
        3. Encourages their wellness journey
        
        Keep it warm, professional, and focused on their growth.
      `;

      const completion = await openai.chat.completions.create({
        model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
        messages: [{ role: "user", content: prompt }],
        max_tokens: 150,
        temperature: 0.7
      });

      return completion.choices[0]?.message?.content || this.getFallbackResponse(response);
    } catch (error) {
      console.error("Error generating AI response:", error);
      return this.getFallbackResponse(response);
    }
  }

  // Get wearable data insights
  private async getWearableInsight(userId: string, response: PremiumUserResponse): Promise<string | undefined> {
    try {
      // Get recent wearable data
      const wearableDataRecent = await db
        .select()
        .from(wearableData)
        .where(
          and(
            eq(wearableData.userId, userId),
            gte(wearableData.recordedAt, new Date(Date.now() - 24 * 60 * 60 * 1000)) // Last 24 hours
          )
        )
        .orderBy(desc(wearableData.recordedAt))
        .limit(10);

      if (wearableDataRecent.length === 0) return undefined;

      // Analyze wearable data and provide insights
      const hrvData = wearableDataRecent.filter(d => d.dataType === 'hrv');
      const sleepData = wearableDataRecent.filter(d => d.dataType === 'sleep');
      const activityData = wearableDataRecent.filter(d => d.dataType === 'activity');

      if (response.questionNumber === 1 && response.response.includes('Stressed') && hrvData.length > 0) {
        const avgHRV = hrvData.reduce((acc, curr) => acc + parseFloat(curr.value), 0) / hrvData.length;
        if (avgHRV < 30) {
          return "Your wearable shows elevated stress indicators. Consider a 3-minute breathing exercise.";
        }
      }

      if (response.question.includes('sleep') && sleepData.length > 0) {
        const sleepEfficiency = parseFloat(sleepData[0].value);
        if (sleepEfficiency < 85) {
          return "Your sleep efficiency was lower than optimal. Try reducing screen time 1 hour before bed tonight.";
        }
      }

      return undefined;
    } catch (error) {
      console.error("Error getting wearable insight:", error);
      return undefined;
    }
  }

  // Generate personalized AI tip
  private async generatePersonalizedTip(userId: string, response: PremiumUserResponse): Promise<string | undefined> {
    if (!response.response.toLowerCase().includes('yes')) return undefined;

    try {
      const prompt = `
        Generate a personalized wellness tip for this user response:
        Day: ${response.dayNumber}
        Question: ${response.question}
        Response: ${response.response}
        
        Provide a specific, actionable tip (1-2 sentences) that addresses their current state.
      `;

      const completion = await openai.chat.completions.create({
        model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
        messages: [{ role: "user", content: prompt }],
        max_tokens: 100,
        temperature: 0.7
      });

      return completion.choices[0]?.message?.content;
    } catch (error) {
      console.error("Error generating AI tip:", error);
      return undefined;
    }
  }

  // Weekly reflection generation
  private async generateWeeklyReflection(userId: string, weekNumber: number): Promise<void> {
    const startDay = (weekNumber - 1) * 7 + 1;
    const endDay = Math.min(weekNumber * 7, 30);
    
    const weekData = await db
      .select()
      .from(premiumChatExperiences)
      .where(
        and(
          eq(premiumChatExperiences.userId, userId),
          gte(premiumChatExperiences.dayNumber, startDay),
          lte(premiumChatExperiences.dayNumber, endDay)
        )
      );

    if (weekData.length === 0) return;

    // Analyze trends
    const moodTrend = this.analyzeTrend(weekData.map(d => d.moodRating).filter(Boolean));
    const stressTrend = this.analyzeTrend(weekData.map(d => d.stressLevel).filter(Boolean));
    const energyTrend = this.analyzeTrend(weekData.map(d => d.energyLevel).filter(Boolean));

    // Generate AI summary
    const aiSummary = await this.generateWeeklySummaryAI(weekData);

    await db.insert(premiumReflections).values({
      userId,
      type: "weekly",
      weekNumber,
      startDay,
      endDay,
      moodTrend,
      stressTrend,
      energyTrend,
      aiGeneratedSummary: aiSummary
    });
  }

  // Monthly reflection generation
  private async generateMonthlyReflection(userId: string): Promise<void> {
    const monthData = await db
      .select()
      .from(premiumChatExperiences)
      .where(eq(premiumChatExperiences.userId, userId));

    const aiSummary = await this.generateMonthlySummaryAI(monthData);

    await db.insert(premiumReflections).values({
      userId,
      type: "monthly",
      startDay: 1,
      endDay: 30,
      aiGeneratedSummary: aiSummary
    });
  }

  // Helper methods
  private getUserHistory(userId: string, days: number) {
    return db
      .select()
      .from(premiumChatExperiences)
      .where(eq(premiumChatExperiences.userId, userId))
      .orderBy(desc(premiumChatExperiences.dayNumber))
      .limit(days);
  }

  private shouldOfferExercise(response: PremiumUserResponse) {
    if (response.exerciseRequested || response.response.toLowerCase().includes('yes')) {
      if (response.question.includes('breathing')) {
        return { type: "breathing", description: "2-minute guided breathing exercise", duration: 2 };
      } else if (response.question.includes('relaxation')) {
        return { type: "muscle_relaxation", description: "3-minute progressive muscle relaxation", duration: 3 };
      } else if (response.question.includes('mindfulness')) {
        return { type: "mindfulness", description: "3-minute guided mindfulness session", duration: 3 };
      }
    }
    return undefined;
  }

  private isLastQuestionOfDay(day: number, questionNumber: number): boolean {
    const dayFlow = this.premiumDayFlow[day as keyof typeof this.premiumDayFlow];
    return !dayFlow || questionNumber >= dayFlow.questions.length;
  }

  private shouldShowWeeklyReflection(day: number): boolean {
    return day % 7 === 0 && day <= 28; // Weeks 1, 2, 3, 4
  }

  private shouldShowMonthlyReflection(day: number): boolean {
    return day === 30;
  }

  private getFallbackResponse(response: PremiumUserResponse): string {
    return `Thank you for sharing that with me! Your commitment to this wellness journey is inspiring. Day ${response.dayNumber} complete! 🌟`;
  }

  private analyzeTrend(data: any[]): string {
    if (data.length < 2) return "Same";
    
    const first = data[0];
    const last = data[data.length - 1];
    
    if (typeof first === 'number' && typeof last === 'number') {
      return last > first ? "Improved" : last < first ? "Declined" : "Same";
    }
    
    return "Same";
  }

  private async generateWeeklySummaryAI(weekData: any[]): Promise<string> {
    try {
      const prompt = `
        Generate a weekly wellness summary based on this user data:
        ${JSON.stringify(weekData)}
        
        Provide insights on mood, stress, energy, and habits. Keep it positive and encouraging (3-4 sentences).
      `;

      const completion = await openai.chat.completions.create({
        model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
        messages: [{ role: "user", content: prompt }],
        max_tokens: 200
      });

      return completion.choices[0]?.message?.content || "Great progress this week! Keep up the excellent work on your wellness journey.";
    } catch (error) {
      return "Great progress this week! Keep up the excellent work on your wellness journey.";
    }
  }

  private async generateMonthlySummaryAI(monthData: any[]): Promise<string> {
    try {
      const prompt = `
        Generate a comprehensive monthly wellness report based on this 30-day journey:
        ${JSON.stringify(monthData)}
        
        Highlight key achievements, patterns, and recommendations for continued growth (5-6 sentences).
      `;

      const completion = await openai.chat.completions.create({
        model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
        messages: [{ role: "user", content: prompt }],
        max_tokens: 300
      });

      return completion.choices[0]?.message?.content || "Congratulations on completing your 30-day wellness journey! Your dedication and progress have been remarkable.";
    } catch (error) {
      return "Congratulations on completing your 30-day wellness journey! Your dedication and progress have been remarkable.";
    }
  }
}

export const premiumThirtyDayChatService = new PremiumThirtyDayChatService();