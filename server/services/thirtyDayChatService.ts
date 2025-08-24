import { db } from "../db";
import { dailyChatExperiences, chatExperienceProgress, users } from "@shared/schema";
import type { DailyChatExperience, ChatExperienceProgress } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface ChatResponse {
  botMessage: string;
  isComplete: boolean;
  nextStep?: string;
  premiumUpgrade?: {
    shown: boolean;
    message: string;
    benefits: string[];
  };
}

export interface UserResponse {
  type: 'yes_no' | 'choice' | 'text';
  value: string;
  question: string;
}

export class ThirtyDayChatService {
  
  // Core day configurations with questions and flows
  private dayQuestions = {
    1: {
      mainQuestion: "Welcome to your 30-day wellness journey! 🌟 How are you feeling today?",
      type: "choice" as const,
      choices: ["Great!", "Good", "Okay", "Not great", "Struggling"],
      followUp: "mood_rating"
    },
    2: {
      mainQuestion: "Yesterday we talked about how you were feeling. Today, let's focus on sleep! 😴 Did you get a good night's sleep?",
      type: "yes_no" as const,
      followUp: "sleep_quality"
    },
    3: {
      mainQuestion: "Time to check in on energy levels! ⚡ How's your energy today?",
      type: "choice" as const,
      choices: ["High energy ⚡", "Moderate energy 🔋", "Low energy 🪫", "Exhausted 😴"],
      followUp: "energy_level"
    },
    4: {
      mainQuestion: "Let's talk about stress today. 😮‍💨 On a scale of 1-10, how stressed are you feeling?",
      type: "choice" as const,
      choices: ["1-2 (Very calm)", "3-4 (Slightly stressed)", "5-6 (Moderately stressed)", "7-8 (Quite stressed)", "9-10 (Extremely stressed)"],
      followUp: "stress_level"
    },
    5: {
      mainQuestion: "Great job completing your first 5 days! 🎉 Did you connect with friends or family yesterday?",
      type: "yes_no" as const,
      followUp: "social_interaction",
      premiumNudge: true
    },
    6: {
      mainQuestion: "Physical activity can really boost our mood! 🏃‍♂️ Did you do any physical activity yesterday?",
      type: "yes_no" as const,
      followUp: "physical_activity"
    },
    7: {
      mainQuestion: "A week in! Let's check on mindfulness. 🧘‍♀️ Did you practice any mindfulness or relaxation yesterday?",
      type: "yes_no" as const,
      followUp: "mindfulness_practice"
    },
    8: {
      mainQuestion: "What would you say is your biggest source of stress right now? 🤔",
      type: "choice" as const,
      choices: ["Work/School", "Relationships", "Health", "Money", "Family", "Other"],
      followUp: "biggest_stressor"
    },
    9: {
      mainQuestion: "When you're stressed, what helps you cope the most? 💪",
      type: "choice" as const,
      choices: ["Exercise", "Talking to someone", "Music", "Deep breathing", "Taking a break", "Other"],
      followUp: "coping_strategy"
    },
    10: {
      mainQuestion: "Let's think about habits! 🌱 What's one healthy habit you'd like to focus on?",
      type: "choice" as const,
      choices: ["Better sleep", "More exercise", "Healthier eating", "Mindfulness", "Social connection", "Other"],
      followUp: "habit_focus"
    },
    12: {
      mainQuestion: "You're almost halfway through! 🎯 How has your mood been overall this past week?",
      type: "choice" as const,
      choices: ["Much better", "Somewhat better", "About the same", "Somewhat worse", "Much worse"],
      followUp: "mood_rating",
      premiumNudge: true
    },
    15: {
      mainQuestion: "Halfway point! 🏁 Let's check in on your sleep patterns. How many hours did you sleep last night?",
      type: "choice" as const,
      choices: ["Less than 5 hours", "5-6 hours", "7-8 hours", "9+ hours"],
      followUp: "sleep_hours"
    },
    19: {
      mainQuestion: "You're doing amazing! 💫 How would you rate your energy levels this week?",
      type: "choice" as const,
      choices: ["Much higher", "Somewhat higher", "About the same", "Lower", "Much lower"],
      followUp: "energy_level",
      premiumNudge: true
    },
    25: {
      mainQuestion: "Final stretch! 🌈 What positive changes have you noticed in yourself?",
      type: "text" as const,
      followUp: "reflection"
    },
    29: {
      mainQuestion: "Almost there! Tomorrow is your last day. 🎊 How do you feel about your progress?",
      type: "choice" as const,
      choices: ["Very proud", "Somewhat proud", "Neutral", "Disappointed", "Very disappointed"],
      followUp: "progress_reflection",
      premiumNudge: true
    },
    30: {
      mainQuestion: "Congratulations! 🎉 You've completed your 30-day journey! What's your biggest takeaway?",
      type: "text" as const,
      followUp: "final_reflection",
      premiumNudge: true
    }
  };

  // Get current user progress
  async getUserProgress(userId: string): Promise<ChatExperienceProgress | null> {
    const progress = await db
      .select()
      .from(chatExperienceProgress)
      .where(eq(chatExperienceProgress.userId, userId))
      .limit(1);
    
    return progress[0] || null;
  }

  // Initialize or get user progress
  async initializeUserProgress(userId: string): Promise<ChatExperienceProgress> {
    const existing = await this.getUserProgress(userId);
    
    if (existing) {
      return existing;
    }

    const [newProgress] = await db
      .insert(chatExperienceProgress)
      .values({
        userId,
        currentDay: 1,
        completionStatus: "active"
      })
      .returning();

    return newProgress;
  }

  // Get today's question based on user progress
  async getTodaysQuestion(userId: string): Promise<{ question: string; type: string; choices?: string[]; day: number } | null> {
    const progress = await this.getUserProgress(userId);
    
    if (!progress || !progress.currentDay || progress.currentDay > 30) {
      return null;
    }

    const currentDay = progress.currentDay;
    const dayConfig = this.dayQuestions[currentDay as keyof typeof this.dayQuestions];
    
    if (!dayConfig) {
      // Generate a generic question for days not specifically configured
      return {
        question: `Day ${currentDay}: How are you feeling today? 😊`,
        type: "choice",
        choices: ["Great!", "Good", "Okay", "Not great", "Struggling"],
        day: currentDay
      };
    }

    return {
      question: dayConfig.mainQuestion,
      type: dayConfig.type,
      choices: 'choices' in dayConfig ? dayConfig.choices : undefined,
      day: currentDay
    };
  }

  // Process user response and generate bot reply
  async processUserResponse(userId: string, userResponse: UserResponse): Promise<ChatResponse> {
    const progress = await this.getUserProgress(userId);
    
    if (!progress) {
      return {
        botMessage: "Let me help you get started with your wellness journey! 🌟",
        isComplete: false,
        nextStep: "initialize"
      };
    }

    const currentDay = progress.currentDay || 1;
    const dayConfig = this.dayQuestions[currentDay as keyof typeof this.dayQuestions];
    const responses = { [userResponse.question]: userResponse.value };
    
    // Store daily response
    await this.storeDailyResponse(userId, currentDay, userResponse, responses);

    // Generate personalized response based on the answer
    const botMessage = this.generatePersonalizedResponse(currentDay, userResponse, dayConfig);

    // Check if premium nudge should be shown
    const premiumUpgrade = this.checkPremiumNudge(currentDay, dayConfig, progress);

    // Update progress to next day
    await this.updateUserProgress(userId, progress);

    return {
      botMessage,
      isComplete: currentDay >= 30,
      premiumUpgrade
    };
  }

  // Store user's daily response
  private async storeDailyResponse(
    userId: string,
    dayNumber: number,
    userResponse: UserResponse,
    additionalData: Record<string, any>
  ) {
    const responseData = {
      userId,
      dayNumber,
      responses: { ...additionalData },
      ...this.extractMetadata(userResponse)
    };

    await db
      .insert(dailyChatExperiences)
      .values(responseData)
      .onConflictDoUpdate({
        target: [dailyChatExperiences.userId, dailyChatExperiences.dayNumber],
        set: {
          responses: additionalData,
          ...this.extractMetadata(userResponse),
          completedAt: new Date()
        }
      });
  }

  // Extract structured metadata from responses
  private extractMetadata(userResponse: UserResponse): Partial<DailyChatExperience> {
    const metadata: Partial<DailyChatExperience> = {};

    // Map responses to structured fields
    if (userResponse.question.toLowerCase().includes('mood') || userResponse.question.toLowerCase().includes('feeling')) {
      metadata.moodRating = userResponse.value;
    }
    
    if (userResponse.question.toLowerCase().includes('stress')) {
      const stressMatch = userResponse.value.match(/(\d+)/);
      if (stressMatch) {
        metadata.stressLevel = parseInt(stressMatch[1]);
      }
    }
    
    if (userResponse.question.toLowerCase().includes('energy')) {
      metadata.energyLevel = userResponse.value;
    }
    
    if (userResponse.question.toLowerCase().includes('sleep')) {
      if (userResponse.value.includes('hours')) {
        const hoursMatch = userResponse.value.match(/(\d+)/);
        if (hoursMatch) {
          metadata.sleepHours = parseInt(hoursMatch[1]);
        }
      }
      metadata.sleepQuality = userResponse.value;
    }
    
    if (userResponse.question.toLowerCase().includes('friends') || userResponse.question.toLowerCase().includes('connect')) {
      metadata.socialInteraction = userResponse.value.toLowerCase() === 'yes';
    }
    
    if (userResponse.question.toLowerCase().includes('physical') || userResponse.question.toLowerCase().includes('exercise')) {
      metadata.physicalActivity = userResponse.value.toLowerCase() === 'yes';
    }
    
    if (userResponse.question.toLowerCase().includes('mindfulness') || userResponse.question.toLowerCase().includes('relaxation')) {
      metadata.mindfulnessPractice = userResponse.value.toLowerCase() === 'yes';
    }
    
    if (userResponse.question.toLowerCase().includes('stress') && userResponse.question.toLowerCase().includes('source')) {
      metadata.biggestStressor = userResponse.value;
    }
    
    if (userResponse.question.toLowerCase().includes('cope')) {
      metadata.copingStrategy = userResponse.value;
    }
    
    if (userResponse.question.toLowerCase().includes('habit')) {
      metadata.habitFocus = userResponse.value;
    }

    return metadata;
  }

  // Generate contextual, empathetic responses
  private generatePersonalizedResponse(day: number, userResponse: UserResponse, dayConfig: any): string {
    const responses = {
      // Day 1 - Welcome responses
      1: {
        "Great!": "That's wonderful to hear! 🌟 Starting your wellness journey on a high note is amazing. Let's keep that positive energy going!",
        "Good": "Great to hear you're doing well! 😊 This is a perfect foundation for your 30-day journey ahead.",
        "Okay": "Thanks for being honest! 💙 It's completely normal to feel just okay sometimes. This journey is here to support you.",
        "Not great": "I appreciate you sharing that with me. 🤗 Remember, it's okay not to be okay. This 30-day journey is designed to help you feel better, step by step.",
        "Struggling": "Thank you for trusting me with how you're feeling. 💚 You're incredibly brave for starting this journey, and I'm here to support you every single day."
      },
      
      // Day 2 - Sleep responses
      2: {
        "yes": "That's fantastic! 😴 Good sleep is such a foundation for everything else. When we sleep well, our mood, energy, and stress levels all benefit!",
        "no": "Sleep can be tricky sometimes. 💙 Poor sleep affects how we feel during the day. Let's explore some gentle sleep strategies as we continue your journey."
      },
      
      // Day 3 - Energy responses
      3: {
        "High energy ⚡": "Amazing! ⚡ High energy days are such a gift. Let's think about what contributed to this so we can recreate it!",
        "Moderate energy 🔋": "That's a good, steady place to be! 🔋 Moderate energy means you're balanced - not overwhelmed but still engaged.",
        "Low energy 🪫": "Low energy days happen to all of us. 🪫 Let's explore what might help boost your energy gently and sustainably.",
        "Exhausted 😴": "I hear you - exhaustion is really tough. 😴 Let's focus on small, manageable ways to restore your energy over time."
      },
      
      // Day 4 - Stress responses
      4: {
        "1-2 (Very calm)": "That's incredible! 🧘‍♀️ Being in such a calm state is a real strength. What do you think is helping you feel so peaceful?",
        "3-4 (Slightly stressed)": "A little stress is normal and manageable. 😌 It sounds like you're handling things well overall!",
        "5-6 (Moderately stressed)": "Moderate stress is very common. 😮‍💨 The good news is there are lots of effective ways to bring that number down!",
        "7-8 (Quite stressed)": "That sounds really challenging. 💙 High stress can be overwhelming, but you're taking the right step by acknowledging it.",
        "9-10 (Extremely stressed)": "I'm really glad you felt comfortable sharing that with me. 🤗 Extreme stress is serious, and you deserve support and relief."
      },
      
      // Day 5 - Social connection responses
      5: {
        "yes": "That's wonderful! 💕 Social connections are so important for our wellbeing. Connecting with people we care about can really boost our mood!",
        "no": "That's okay! 💙 Sometimes we need quiet time, and that's perfectly valid. Social connection looks different for everyone."
      }
    };

    // Get specific response or generate a generic supportive one
    const dayResponses = responses[day as keyof typeof responses];
    if (dayResponses && userResponse.value in dayResponses) {
      return dayResponses[userResponse.value as keyof typeof dayResponses];
    }

    // Generic supportive responses
    const genericResponses = [
      `Thank you for sharing that with me! 💙 Day ${day} complete - you're doing great!`,
      `I appreciate your honesty! 🌟 Each day of reflection brings valuable insights.`,
      `Thanks for taking the time to check in today! 😊 Your commitment to this journey is inspiring.`,
      `Great job staying engaged with your wellness journey! 💪 Day ${day} down!`
    ];

    return genericResponses[Math.floor(Math.random() * genericResponses.length)];
  }

  // Check if premium nudge should be shown
  private checkPremiumNudge(day: number, dayConfig: any, progress: ChatExperienceProgress): ChatResponse['premiumUpgrade'] {
    const nudgeDays = [5, 12, 19, 29, 30];
    
    if (!nudgeDays.includes(day) || !dayConfig?.premiumNudge) {
      return undefined;
    }

    const messages = {
      5: {
        message: "🌟 Ready to dive deeper into your wellness journey?",
        benefits: [
          "📊 Detailed progress analytics and insights",
          "🧘‍♀️ Unlimited guided meditations and breathing exercises",
          "📈 Advanced mood and stress tracking with trends",
          "👨‍⚕️ Direct access to licensed mental health professionals",
          "📱 Family dashboard for shared support (with consent)"
        ]
      },
      12: {
        message: "🚀 You're halfway there! Want to supercharge your progress?",
        benefits: [
          "🎯 Personalized AI-powered recommendations based on your patterns",
          "📋 Complete mental health assessments (PHQ-9, GAD-7, PC-PTSD-5)",
          "🔔 Smart reminders and habit tracking",
          "💤 Advanced sleep analysis and improvement suggestions",
          "🏆 Achievement system and milestone celebrations"
        ]
      },
      19: {
        message: "💫 You're in the final stretch! Unlock your full potential:",
        benefits: [
          "📖 Comprehensive wellness reports you can share with healthcare providers",
          "🎨 Custom meditation sessions tailored to your specific needs",
          "📲 Wearable device integration (Fitbit, Apple Watch, Garmin)",
          "🌍 Multi-language support (English, French, Inuktitut)",
          "⚡ Crisis support and emergency contact notifications"
        ]
      },
      29: {
        message: "🎊 Almost done! Continue your journey with premium features:",
        benefits: [
          "♾️ Unlimited chat sessions with advanced AI support",
          "📊 Lifetime access to all your progress data and insights",
          "👥 Group support sessions and community features",
          "🎓 Educational resources and wellness courses",
          "🔄 Ongoing 30-day challenges and programs"
        ]
      },
      30: {
        message: "🎉 Congratulations on completing your journey! Keep the momentum going:",
        benefits: [
          "🌟 Continued unlimited access to all wellness tools",
          "📈 Advanced analytics to track long-term progress",
          "🎯 Personalized maintenance programs",
          "👨‍⚕️ Priority access to mental health professionals",
          "🎁 Exclusive premium content and early access to new features"
        ]
      }
    };

    return {
      shown: true,
      ...messages[day as keyof typeof messages]
    };
  }

  // Update user progress to next day
  private async updateUserProgress(userId: string, currentProgress: ChatExperienceProgress) {
    const currentDay = currentProgress.currentDay || 1;
    const nextDay = Math.min(currentDay + 1, 30);
    const isCompleted = nextDay > 30;
    const totalCompleted = (currentProgress.totalDaysCompleted || 0) + 1;

    await db
      .update(chatExperienceProgress)
      .set({
        currentDay: nextDay,
        totalDaysCompleted: totalCompleted,
        lastInteraction: new Date(),
        completionStatus: isCompleted ? "completed" : "active",
        updatedAt: new Date()
      })
      .where(eq(chatExperienceProgress.userId, userId));
  }

  // Get user's historical responses for analysis
  async getUserHistory(userId: string): Promise<DailyChatExperience[]> {
    return await db
      .select()
      .from(dailyChatExperiences)
      .where(eq(dailyChatExperiences.userId, userId))
      .orderBy(desc(dailyChatExperiences.dayNumber));
  }

  // Track premium upgrade interactions
  async trackPremiumInteraction(userId: string, day: number, clicked: boolean) {
    const progress = await this.getUserProgress(userId);
    if (!progress) return;

    const currentClicks = progress.premiumClicks || 0;
    const currentNudges = progress.premiumNudgesShown || 0;
    
    const updateData = clicked 
      ? { premiumClicks: currentClicks + 1 }
      : { premiumNudgesShown: currentNudges + 1 };

    await db
      .update(chatExperienceProgress)
      .set(updateData)
      .where(eq(chatExperienceProgress.userId, userId));

    // Also update the daily experience record
    await db
      .update(dailyChatExperiences)
      .set({
        premiumNudgeShown: true,
        premiumInterest: clicked
      })
      .where(eq(dailyChatExperiences.userId, userId));
  }
}

export const thirtyDayChatService = new ThirtyDayChatService();