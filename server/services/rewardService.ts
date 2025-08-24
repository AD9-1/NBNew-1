import { storage } from "../storage";
import { type UserReward, type Badge, type RewardLevel, type Referral, type PremiumUnlock, type ReferralReward } from "@shared/schema";
import { randomBytes } from "crypto";

export interface ActivityPoints {
  [key: string]: number;
}

// Point values for different activities
export const ACTIVITY_POINTS: ActivityPoints = {
  // Meditation activities
  MEDITATION_STARTED: 5,
  MEDITATION_COMPLETED: 15,
  MEDITATION_5_MIN: 20,
  MEDITATION_10_MIN: 35,
  MEDITATION_15_MIN: 50,
  
  // Assessment activities
  ASSESSMENT_COMPLETED: 25,
  PHQ9_COMPLETED: 30,
  GAD7_COMPLETED: 30,
  PTSD_COMPLETED: 35,
  
  // Mood and stress tracking
  MOOD_LOGGED: 10,
  STRESS_LEVEL_LOGGED: 10,
  STRESS_REDUCED: 15, // When stress level improves
  
  // Chat and engagement
  CHAT_MESSAGE: 2,
  DAILY_CHECKIN: 20,
  
  // Music and wellness
  MUSIC_SESSION_COMPLETED: 8,
  BIOFEEDBACK_COMPLETED: 25,
  
  // Streaks and consistency
  DAILY_STREAK_BONUS: 50,
  WEEKLY_STREAK_BONUS: 100,
  MONTHLY_STREAK_BONUS: 300,
  
  // Referral rewards
  REFERRAL_SIGNUP: 100,
  REFERRAL_PREMIUM_CONVERSION: 250,
  REFERRAL_REWARD_EARNED: 500,
};

// Default badges to seed the system
export const DEFAULT_BADGES = [
  {
    name: "First Steps",
    description: "Complete your first meditation session",
    category: "meditation",
    unlockCondition: { type: "meditation_sessions", value: 1, operator: "gte" },
    pointsAwarded: 25,
    rarity: "common",
  },
  {
    name: "Mindful Explorer",
    description: "Complete 10 meditation sessions",
    category: "meditation", 
    unlockCondition: { type: "meditation_sessions", value: 10, operator: "gte" },
    pointsAwarded: 100,
    rarity: "rare",
  },
  {
    name: "Zen Master",
    description: "Complete 100 meditation sessions",
    category: "meditation",
    unlockCondition: { type: "meditation_sessions", value: 100, operator: "gte" },
    pointsAwarded: 500,
    rarity: "legendary",
  },
  {
    name: "Self-Aware",
    description: "Complete your first mental health assessment",
    category: "assessment",
    unlockCondition: { type: "assessments_completed", value: 1, operator: "gte" },
    pointsAwarded: 50,
    rarity: "common",
  },
  {
    name: "Consistent Tracker",
    description: "Log your mood for 7 consecutive days",
    category: "streak",
    unlockCondition: { type: "daily_streak", value: 7, operator: "gte" },
    pointsAwarded: 150,
    rarity: "rare",
  },
  {
    name: "Wellness Warrior",
    description: "Reach 1000 total points",
    category: "milestone",
    unlockCondition: { type: "total_points", value: 1000, operator: "gte" },
    pointsAwarded: 200,
    rarity: "epic",
  },
  {
    name: "Stress Buster",
    description: "Complete 5 stress-reduction activities",
    category: "stress",
    unlockCondition: { type: "stress_activities", value: 5, operator: "gte" },
    pointsAwarded: 75,
    rarity: "common",
  },
];

// Default reward levels
export const DEFAULT_REWARD_LEVELS = [
  {
    level: 1,
    name: "Wellness Beginner",
    pointsRequired: 0,
    benefits: { features: ["Basic chat", "Simple assessments"], perks: [], unlocks: [] },
    color: "#10b981",
  },
  {
    level: 2,
    name: "Mindful Explorer",
    pointsRequired: 100,
    benefits: { features: ["Mood tracking", "Progress charts"], perks: ["Welcome badge"], unlocks: ["Stress tracking"] },
    color: "#3b82f6",
  },
  {
    level: 3,
    name: "Wellness Enthusiast",
    pointsRequired: 400,
    benefits: { features: ["Advanced analytics"], perks: ["Profile customization"], unlocks: ["Music therapy"] },
    color: "#8b5cf6",
  },
  {
    level: 4,
    name: "Mental Health Champion",
    pointsRequired: 900,
    benefits: { features: ["Custom meditation plans"], perks: ["Priority support"], unlocks: ["Biofeedback"] },
    color: "#f59e0b",
  },
  {
    level: 5,
    name: "Zen Master",
    pointsRequired: 1600,
    benefits: { features: ["Expert insights"], perks: ["Community access"], unlocks: ["Advanced features"] },
    color: "#ef4444",
  },
];

export class RewardService {
  // Award points for various activities
  async awardActivityPoints(userId: string, activityType: string, activityData: any): Promise<boolean> {
    try {
      let points = 0;
      let description = "";
      const activityId = activityData.id?.toString() || Date.now().toString();

      switch (activityType) {
        case "meditation_started":
          points = ACTIVITY_POINTS.MEDITATION_STARTED;
          description = "Started a meditation session";
          break;
        
        case "meditation_completed":
          const duration = activityData.duration || 0;
          if (duration >= 900) { // 15+ minutes
            points = ACTIVITY_POINTS.MEDITATION_15_MIN;
            description = "Completed 15+ minute meditation";
          } else if (duration >= 600) { // 10+ minutes
            points = ACTIVITY_POINTS.MEDITATION_10_MIN;
            description = "Completed 10+ minute meditation";
          } else if (duration >= 300) { // 5+ minutes
            points = ACTIVITY_POINTS.MEDITATION_5_MIN;
            description = "Completed 5+ minute meditation";
          } else {
            points = ACTIVITY_POINTS.MEDITATION_COMPLETED;
            description = "Completed meditation session";
          }
          break;
        
        case "assessment_completed":
          const assessmentType = activityData.type;
          if (assessmentType === "PHQ-9") {
            points = ACTIVITY_POINTS.PHQ9_COMPLETED;
            description = "Completed PHQ-9 depression assessment";
          } else if (assessmentType === "GAD-7") {
            points = ACTIVITY_POINTS.GAD7_COMPLETED;
            description = "Completed GAD-7 anxiety assessment";
          } else if (assessmentType === "PC-PTSD-5") {
            points = ACTIVITY_POINTS.PTSD_COMPLETED;
            description = "Completed PC-PTSD-5 assessment";
          } else {
            points = ACTIVITY_POINTS.ASSESSMENT_COMPLETED;
            description = `Completed ${assessmentType} assessment`;
          }
          break;
        
        case "mood_logged":
          points = ACTIVITY_POINTS.MOOD_LOGGED;
          description = "Logged daily mood";
          break;
        
        case "stress_logged":
          points = ACTIVITY_POINTS.STRESS_LEVEL_LOGGED;
          description = "Logged stress level";
          
          // Bonus points if stress level improved
          if (activityData.previousLevel && activityData.currentLevel < activityData.previousLevel) {
            points += ACTIVITY_POINTS.STRESS_REDUCED;
            description += " (stress reduced!)";
          }
          break;
        
        case "chat_message":
          points = ACTIVITY_POINTS.CHAT_MESSAGE;
          description = "Engaged in wellness chat";
          break;
        
        case "music_session":
          points = ACTIVITY_POINTS.MUSIC_SESSION_COMPLETED;
          description = "Completed therapeutic music session";
          break;
        
        case "biofeedback_session":
          points = ACTIVITY_POINTS.BIOFEEDBACK_COMPLETED;
          description = "Completed biofeedback session";
          break;
        
        default:
          return false;
      }

      if (points > 0) {
        await storage.awardPoints(userId, points, activityType, activityId, description);
        
        // Check for new badges after awarding points
        await this.checkBadgeProgress(userId);
        
        return true;
      }
      
      return false;
    } catch (error) {
      console.error("Error awarding points:", error);
      return false;
    }
  }

  // Check and award streak bonuses
  async checkStreakBonus(userId: string): Promise<void> {
    try {
      const userReward = await storage.getUserReward(userId);
      if (!userReward) return;

      const today = new Date().toDateString();
      const lastActivity = userReward.lastActivityDate?.toDateString();
      
      if (lastActivity === today) {
        // Already awarded today
        return;
      }

      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      
      if (lastActivity === yesterday.toDateString()) {
        // Continuing streak
        const newStreak = (userReward.currentStreak || 0) + 1;
        
        // Award streak bonuses
        if (newStreak === 7) {
          await storage.awardPoints(userId, ACTIVITY_POINTS.DAILY_STREAK_BONUS, "streak_bonus", "weekly", "7-day streak bonus!");
        } else if (newStreak === 30) {
          await storage.awardPoints(userId, ACTIVITY_POINTS.MONTHLY_STREAK_BONUS, "streak_bonus", "monthly", "30-day streak bonus!");
        } else if (newStreak % 7 === 0) {
          await storage.awardPoints(userId, ACTIVITY_POINTS.WEEKLY_STREAK_BONUS, "streak_bonus", "weekly", `${newStreak}-day streak bonus!`);
        }
        
        // Update streak
        await storage.upsertUserReward({
          userId,
          currentStreak: newStreak,
          longestStreak: Math.max(newStreak, userReward.longestStreak || 0),
          lastActivityDate: new Date(),
        });
      } else {
        // Streak broken, reset
        await storage.upsertUserReward({
          userId,
          currentStreak: 1,
          lastActivityDate: new Date(),
        });
      }
    } catch (error) {
      console.error("Error checking streak bonus:", error);
    }
  }

  // Check badge progress and award new badges
  async checkBadgeProgress(userId: string): Promise<void> {
    try {
      // This will be implemented once badge checking logic is ready
      // For now, just a placeholder
    } catch (error) {
      console.error("Error checking badge progress:", error);
    }
  }

  // Get user's complete gamification status
  async getUserGamificationStatus(userId: string): Promise<{
    userReward: UserReward | null;
    badges: any[];
    recentPoints: any[];
    nextLevelInfo: any;
  }> {
    try {
      const [userReward, badges, recentPoints] = await Promise.all([
        storage.getUserReward(userId),
        storage.getUserBadges(userId),
        storage.getPointHistory(userId, 10),
      ]);

      const nextLevelInfo = this.getNextLevelInfo(userReward?.totalPoints || 0);

      return {
        userReward: userReward || null,
        badges,
        recentPoints,
        nextLevelInfo,
      };
    } catch (error) {
      console.error("Error getting gamification status:", error);
      return {
        userReward: null,
        badges: [],
        recentPoints: [],
        nextLevelInfo: { level: 1, name: "Wellness Beginner", pointsNeeded: 100 },
      };
    }
  }

  // Calculate next level information
  private getNextLevelInfo(totalPoints: number): any {
    const currentLevel = Math.floor(Math.sqrt(totalPoints / 100)) + 1;
    const nextLevelPoints = Math.pow(currentLevel, 2) * 100;
    const pointsNeeded = nextLevelPoints - totalPoints;
    
    const levelNames = [
      "Wellness Beginner",
      "Mindful Explorer", 
      "Wellness Enthusiast",
      "Mental Health Champion",
      "Zen Master",
      "Enlightened Guide"
    ];
    
    return {
      level: currentLevel + 1,
      name: levelNames[Math.min(currentLevel, levelNames.length - 1)],
      pointsNeeded: Math.max(0, pointsNeeded),
      progress: pointsNeeded > 0 ? ((totalPoints - Math.pow(currentLevel - 1, 2) * 100) / (nextLevelPoints - Math.pow(currentLevel - 1, 2) * 100)) * 100 : 100,
    };
  }

  // Referral system methods
  async generateReferralCode(userId: string): Promise<string> {
    const referralCode = randomBytes(4).toString('hex').toUpperCase(); // Generate 8-character hex code
    
    try {
      await storage.createReferral({
        referrerId: userId,
        referralCode,
        status: "pending",
      });
      
      return referralCode;
    } catch (error) {
      console.error("Error generating referral code:", error);
      throw new Error("Failed to generate referral code");
    }
  }

  async processReferralSignup(referralCode: string, newUserId: string, email: string): Promise<void> {
    try {
      const referral = await storage.getReferralByCode(referralCode);
      if (!referral) {
        console.log("Invalid referral code:", referralCode);
        return;
      }

      // Update referral with completed signup
      await storage.updateReferral(referral.id, {
        referredUserId: newUserId,
        status: "completed",
        completedAt: new Date(),
      });

      // Award points to referrer for successful referral
      await this.awardActivityPoints(referral.referrerId, "referral_signup", {
        referralCode,
        referredUserId: newUserId,
      });

      console.log(`Referral signup processed: ${referralCode} -> ${newUserId}`);
    } catch (error) {
      console.error("Error processing referral signup:", error);
    }
  }

  async processReferralPremiumConversion(userId: string): Promise<void> {
    try {
      // Find referral where this user was referred
      const referral = await storage.getReferralByReferredUserId(userId);
      if (!referral || referral.status === "premium_converted") {
        return; // No referral or already processed
      }

      // Update referral status
      await storage.updateReferral(referral.id, {
        status: "premium_converted",
        premiumConvertedAt: new Date(),
      });

      // Check if referrer has earned enough premium conversions for reward
      await this.checkReferralRewards(referral.referrerId);

      console.log(`Referral premium conversion processed for user: ${userId}`);
    } catch (error) {
      console.error("Error processing referral premium conversion:", error);
    }
  }

  async checkReferralRewards(referrerId: string): Promise<void> {
    try {
      // Count premium conversions from this referrer
      const premiumConversions = await storage.countPremiumReferralsByUserId(referrerId);
      
      // Award premium unlock for every 3 premium conversions
      const rewardTiers = Math.floor(premiumConversions / 3);
      const existingRewards = await storage.getReferralRewardsByUserId(referrerId);
      const currentRewardTier = existingRewards.length;

      if (rewardTiers > currentRewardTier) {
        // Award new premium unlock
        const unlockDuration = 3; // 3 days of premium access
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + unlockDuration);

        await storage.createPremiumUnlock({
          userId: referrerId,
          unlockType: "referral_reward",
          feature: "premium_access",
          duration: unlockDuration,
          unlockReason: `Earned by referring 3 friends who opted for premium features`,
          expiresAt,
        });

        // Track the reward
        await storage.createReferralReward({
          userId: referrerId,
          rewardType: "premium_unlock",
          triggerCount: rewardTiers * 3,
          rewardDetails: {
            duration: unlockDuration,
            feature: "premium_access",
            tierLevel: rewardTiers,
          },
        });

        // Award bonus points
        await this.awardActivityPoints(referrerId, "referral_reward_earned", {
          rewardTier: rewardTiers,
          premiumDays: unlockDuration,
        });

        console.log(`Referral reward awarded to ${referrerId}: ${unlockDuration} days premium access`);
      }
    } catch (error) {
      console.error("Error checking referral rewards:", error);
    }
  }

  async getUserActivePremiumUnlocks(userId: string): Promise<PremiumUnlock[]> {
    try {
      return await storage.getActivePremiumUnlocksByUserId(userId);
    } catch (error) {
      console.error("Error getting user premium unlocks:", error);
      return [];
    }
  }

  async hasActivePremiumAccess(userId: string): Promise<boolean> {
    try {
      const user = await storage.getUser(userId);
      
      // Check if user has premium subscription
      if (user?.subscriptionTier === "premium" && user?.subscriptionStatus === "active") {
        return true;
      }

      // Check for active temporary premium unlocks
      const unlocks = await this.getUserActivePremiumUnlocks(userId);
      return unlocks.some(unlock => 
        unlock.feature === "premium_access" && 
        unlock.isActive && 
        new Date(unlock.expiresAt) > new Date()
      );
    } catch (error) {
      console.error("Error checking premium access:", error);
      return false;
    }
  }

  async getReferralStats(userId: string): Promise<{
    totalReferrals: number;
    completedReferrals: number;
    premiumConversions: number;
    nextRewardAt: number;
    currentUnlocks: PremiumUnlock[];
  }> {
    try {
      const totalReferrals = await storage.countReferralsByUserId(userId);
      const completedReferrals = await storage.countCompletedReferralsByUserId(userId);
      const premiumConversions = await storage.countPremiumReferralsByUserId(userId);
      const currentUnlocks = await this.getUserActivePremiumUnlocks(userId);

      const nextRewardAt = 3 - (premiumConversions % 3);

      return {
        totalReferrals,
        completedReferrals,
        premiumConversions,
        nextRewardAt,
        currentUnlocks,
      };
    } catch (error) {
      console.error("Error getting referral stats:", error);
      return {
        totalReferrals: 0,
        completedReferrals: 0,
        premiumConversions: 0,
        nextRewardAt: 3,
        currentUnlocks: [],
      };
    }
  }
}

export const rewardService = new RewardService();