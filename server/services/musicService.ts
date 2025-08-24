import { db } from "../db";
import { musicPreferences, musicSessions, musicRecommendations, stressLevels, moodEntries } from "@shared/schema";
import { eq, desc, and, gte } from "drizzle-orm";
import type { 
  MusicPreferences, 
  InsertMusicPreferences, 
  MusicSession, 
  InsertMusicSession,
  MusicRecommendation,
  InsertMusicRecommendation 
} from "@shared/schema";

export interface AdaptiveMusicRecommendation {
  trackName: string;
  artist: string;
  genre: string;
  confidence: number;
  reasons: string[];
  duration?: number;
  spotifyUrl?: string;
  youtubeUrl?: string;
  ambientType?: 'rain' | 'ocean' | 'forest' | 'white_noise' | 'binaural_beats';
}

export interface StressAnalysis {
  currentStressLevel: number;
  stressTrend: 'increasing' | 'decreasing' | 'stable';
  recommendedMusicType: 'calming' | 'energizing' | 'focus' | 'sleep';
  urgencyLevel: 'low' | 'moderate' | 'high';
}

export class AdaptiveMusicService {
  
  /**
   * Get or create user's music preferences
   */
  async getMusicPreferences(userId: string): Promise<MusicPreferences> {
    const [preferences] = await db
      .select()
      .from(musicPreferences)
      .where(eq(musicPreferences.userId, userId));

    if (preferences) {
      return preferences;
    }

    // Create default preferences
    const [newPreferences] = await db
      .insert(musicPreferences)
      .values({
        userId,
        preferredGenres: ['ambient', 'classical', 'nature'],
        favoriteArtists: [],
        volumeLevel: 50,
        enableAdaptiveMusic: true,
        ambientSoundsEnabled: true,
        preferredTempo: 'medium',
        moodBasedRecommendations: true,
        stressReductionMode: true,
        binauralBeats: false,
        naturesSounds: true,
        instrumentalOnly: false,
      })
      .returning();

    return newPreferences;
  }

  /**
   * Update user's music preferences
   */
  async updateMusicPreferences(
    userId: string, 
    updates: Partial<InsertMusicPreferences>
  ): Promise<MusicPreferences> {
    const [updated] = await db
      .insert(musicPreferences)
      .values({ userId, ...updates })
      .onConflictDoUpdate({
        target: musicPreferences.userId,
        set: {
          ...updates,
          updatedAt: new Date()
        }
      })
      .returning();

    return updated;
  }

  /**
   * Analyze current stress level and trends
   */
  async analyzeStressLevel(userId: string): Promise<StressAnalysis> {
    // Get recent stress levels (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentStress = await db
      .select()
      .from(stressLevels)
      .where(and(
        eq(stressLevels.userId, userId),
        gte(stressLevels.recordedAt, sevenDaysAgo)
      ))
      .orderBy(desc(stressLevels.recordedAt))
      .limit(10);

    // Get recent mood entries for additional context
    const recentMoods = await db
      .select()
      .from(moodEntries)
      .where(and(
        eq(moodEntries.userId, userId),
        gte(moodEntries.recordedAt, sevenDaysAgo)
      ))
      .orderBy(desc(moodEntries.recordedAt))
      .limit(5);

    if (recentStress.length === 0) {
      return {
        currentStressLevel: 5,
        stressTrend: 'stable',
        recommendedMusicType: 'calming',
        urgencyLevel: 'low'
      };
    }

    const currentStressLevel = recentStress[0].level;
    
    // Calculate trend (comparing first 3 with last 3 entries)
    let stressTrend: 'increasing' | 'decreasing' | 'stable' = 'stable';
    if (recentStress.length >= 6) {
      const recentAvg = recentStress.slice(0, 3).reduce((sum, s) => sum + s.level, 0) / 3;
      const olderAvg = recentStress.slice(-3).reduce((sum, s) => sum + s.level, 0) / 3;
      
      if (recentAvg > olderAvg + 1) stressTrend = 'increasing';
      else if (recentAvg < olderAvg - 1) stressTrend = 'decreasing';
    }

    // Determine recommended music type and urgency
    let recommendedMusicType: 'calming' | 'energizing' | 'focus' | 'sleep' = 'calming';
    let urgencyLevel: 'low' | 'moderate' | 'high' = 'low';

    if (currentStressLevel >= 8) {
      recommendedMusicType = 'calming';
      urgencyLevel = 'high';
    } else if (currentStressLevel >= 6) {
      recommendedMusicType = 'calming';
      urgencyLevel = 'moderate';
    } else if (currentStressLevel <= 3) {
      // Check if user needs energy boost based on mood
      const avgMood = recentMoods.length > 0 
        ? recentMoods.reduce((sum, m) => sum + m.mood, 0) / recentMoods.length 
        : 3;
      
      if (avgMood <= 2) {
        recommendedMusicType = 'energizing';
      } else {
        recommendedMusicType = 'focus';
      }
    }

    // Determine if it's sleep time (8 PM - 6 AM)
    const currentHour = new Date().getHours();
    if (currentHour >= 20 || currentHour <= 6) {
      recommendedMusicType = 'sleep';
    }

    return {
      currentStressLevel,
      stressTrend,
      recommendedMusicType,
      urgencyLevel
    };
  }

  /**
   * Generate personalized music recommendations based on stress analysis
   */
  async getAdaptiveRecommendations(userId: string): Promise<AdaptiveMusicRecommendation[]> {
    const [preferences, stressAnalysis] = await Promise.all([
      this.getMusicPreferences(userId),
      this.analyzeStressLevel(userId)
    ]);

    if (!preferences.enableAdaptiveMusic) {
      return this.getBasicRecommendations(preferences);
    }

    const recommendations: AdaptiveMusicRecommendation[] = [];
    const { currentStressLevel, recommendedMusicType, urgencyLevel } = stressAnalysis;

    // Stress reduction recommendations
    if (recommendedMusicType === 'calming' && currentStressLevel >= 6) {
      recommendations.push(...this.getStressReductionTracks(preferences, urgencyLevel));
    }
    
    // Energizing recommendations for low stress/mood
    if (recommendedMusicType === 'energizing') {
      recommendations.push(...this.getEnergyBoostTracks(preferences));
    }

    // Focus recommendations for moderate stress
    if (recommendedMusicType === 'focus') {
      recommendations.push(...this.getFocusTracks(preferences));
    }

    // Sleep recommendations
    if (recommendedMusicType === 'sleep') {
      recommendations.push(...this.getSleepTracks(preferences));
    }

    // Ambient sounds if enabled
    if (preferences.ambientSoundsEnabled) {
      recommendations.push(...this.getAmbientSounds(currentStressLevel));
    }

    // Binaural beats for high stress
    if (preferences.binauralBeats && currentStressLevel >= 7) {
      recommendations.push(...this.getBinauralBeats(currentStressLevel));
    }

    // Save recommendations to database for tracking
    await this.saveRecommendations(userId, recommendations, recommendedMusicType);

    return recommendations.slice(0, 12); // Return top 12 recommendations
  }

  /**
   * Get stress reduction tracks
   */
  private getStressReductionTracks(preferences: MusicPreferences, urgencyLevel: string): AdaptiveMusicRecommendation[] {
    const tracks: AdaptiveMusicRecommendation[] = [
      {
        trackName: "Deep Breathing Meditation",
        artist: "Wellness Collective",
        genre: "meditation",
        confidence: 0.95,
        reasons: ["Designed for stress reduction", "Includes guided breathing"],
        duration: 600, // 10 minutes
      },
      {
        trackName: "Ocean Waves & Piano",
        artist: "Nature Sounds",
        genre: "ambient",
        confidence: 0.88,
        reasons: ["Calming natural sounds", "Slow tempo"],
        duration: 1800, // 30 minutes
      },
      {
        trackName: "Weightless",
        artist: "Marconi Union",
        genre: "ambient",
        confidence: 0.92,
        reasons: ["Scientifically designed to reduce anxiety", "Proven stress reduction"],
        duration: 480,
      }
    ];

    if (urgencyLevel === 'high') {
      tracks.unshift({
        trackName: "Emergency Calm - 5 Min Stress Relief",
        artist: "Mindfulness Now",
        genre: "meditation",
        confidence: 0.97,
        reasons: ["Quick stress relief", "High effectiveness for crisis moments"],
        duration: 300, // 5 minutes
      });
    }

    // Filter by user preferences
    return tracks.filter(track => 
      preferences.preferredGenres?.includes(track.genre) || 
      preferences.preferredGenres?.length === 0
    );
  }

  /**
   * Get energy boost tracks
   */
  private getEnergyBoostTracks(preferences: MusicPreferences): AdaptiveMusicRecommendation[] {
    return [
      {
        trackName: "Sunrise Motivation",
        artist: "Uplifting Sounds",
        genre: "uplifting",
        confidence: 0.85,
        reasons: ["Energizing tempo", "Positive mood enhancement"],
        duration: 240,
      },
      {
        trackName: "Focus Flow",
        artist: "Productivity Music",
        genre: "focus",
        confidence: 0.82,
        reasons: ["Maintains energy", "Non-distracting"],
        duration: 900, // 15 minutes
      }
    ];
  }

  /**
   * Get focus tracks
   */
  private getFocusTracks(preferences: MusicPreferences): AdaptiveMusicRecommendation[] {
    return [
      {
        trackName: "Deep Focus - Brown Noise",
        artist: "Focus Sounds",
        genre: "focus",
        confidence: 0.90,
        reasons: ["Enhances concentration", "Masks distractions"],
        duration: 3600, // 1 hour
      },
      {
        trackName: "Study Playlist - Lo-Fi",
        artist: "Study Music",
        genre: "lo-fi",
        confidence: 0.87,
        reasons: ["Non-intrusive", "Maintains attention"],
        duration: 2400, // 40 minutes
      }
    ];
  }

  /**
   * Get sleep tracks
   */
  private getSleepTracks(preferences: MusicPreferences): AdaptiveMusicRecommendation[] {
    return [
      {
        trackName: "Deep Sleep Rain",
        artist: "Sleep Sounds",
        genre: "sleep",
        confidence: 0.93,
        reasons: ["Promotes deep sleep", "Natural white noise"],
        duration: 7200, // 2 hours
        ambientType: 'rain'
      },
      {
        trackName: "Delta Waves Sleep",
        artist: "Brainwave Music",
        genre: "binaural",
        confidence: 0.89,
        reasons: ["Induces sleep state", "Brainwave entrainment"],
        duration: 3600, // 1 hour
      }
    ];
  }

  /**
   * Get ambient sounds
   */
  private getAmbientSounds(stressLevel: number): AdaptiveMusicRecommendation[] {
    const sounds: AdaptiveMusicRecommendation[] = [
      {
        trackName: "Gentle Rain",
        artist: "Nature Collection",
        genre: "ambient",
        confidence: 0.85,
        reasons: ["Natural stress relief", "Consistent calming sound"],
        duration: 1800,
        ambientType: 'rain'
      },
      {
        trackName: "Forest Stream",
        artist: "Nature Collection",
        genre: "ambient",
        confidence: 0.83,
        reasons: ["Connection with nature", "Peaceful water sounds"],
        duration: 2400,
        ambientType: 'forest'
      }
    ];

    if (stressLevel >= 7) {
      sounds.unshift({
        trackName: "Ocean Waves",
        artist: "Calm Sounds",
        genre: "ambient",
        confidence: 0.91,
        reasons: ["Highly effective for high stress", "Rhythmic and soothing"],
        duration: 2700,
        ambientType: 'ocean'
      });
    }

    return sounds;
  }

  /**
   * Get binaural beats for stress reduction
   */
  private getBinauralBeats(stressLevel: number): AdaptiveMusicRecommendation[] {
    return [
      {
        trackName: "Alpha Waves 10Hz - Relaxation",
        artist: "Binaural Beats Lab",
        genre: "binaural",
        confidence: 0.88,
        reasons: ["Alpha waves for relaxation", "Stress reduction frequency"],
        duration: 1800,
      },
      {
        trackName: "Theta Waves 6Hz - Deep Calm",
        artist: "Healing Frequencies",
        genre: "binaural",
        confidence: 0.86,
        reasons: ["Deep meditation state", "Anxiety relief"],
        duration: 2400,
      }
    ];
  }

  /**
   * Get basic recommendations when adaptive music is disabled
   */
  private getBasicRecommendations(preferences: MusicPreferences): AdaptiveMusicRecommendation[] {
    return [
      {
        trackName: "Relaxing Piano",
        artist: "Classical Relaxation",
        genre: "classical",
        confidence: 0.75,
        reasons: ["User preferred genre", "Generally calming"],
        duration: 1200,
      }
    ];
  }

  /**
   * Save recommendations to database for tracking and learning
   */
  private async saveRecommendations(
    userId: string, 
    recommendations: AdaptiveMusicRecommendation[], 
    recommendationType: string
  ): Promise<void> {
    const dbRecommendations = recommendations.map(rec => ({
      userId,
      trackName: rec.trackName,
      artist: rec.artist,
      genre: rec.genre,
      recommendationType,
      confidence: rec.confidence.toString(), // Convert to string for decimal field
      reasons: rec.reasons,
      isActive: true
    }));

    await db.insert(musicRecommendations).values(dbRecommendations);
  }

  /**
   * Record music session for learning and analytics
   */
  async recordMusicSession(session: InsertMusicSession): Promise<MusicSession> {
    const [recorded] = await db
      .insert(musicSessions)
      .values(session)
      .returning();

    return recorded;
  }

  /**
   * Get user's music listening history
   */
  async getMusicHistory(userId: string, limit: number = 20): Promise<MusicSession[]> {
    return await db
      .select()
      .from(musicSessions)
      .where(eq(musicSessions.userId, userId))
      .orderBy(desc(musicSessions.playedAt))
      .limit(limit);
  }

  /**
   * Update recommendation feedback for learning
   */
  async updateRecommendationFeedback(
    recommendationId: number, 
    userFeedback: number
  ): Promise<void> {
    // First get current played count
    const [current] = await db
      .select({ playedCount: musicRecommendations.playedCount })
      .from(musicRecommendations)
      .where(eq(musicRecommendations.id, recommendationId));

    const newPlayedCount = (current?.playedCount || 0) + 1;

    await db
      .update(musicRecommendations)
      .set({ 
        userFeedback,
        playedCount: newPlayedCount,
        lastPlayed: new Date()
      })
      .where(eq(musicRecommendations.id, recommendationId));
  }

  /**
   * Get music effectiveness analytics
   */
  async getMusicEffectivenessAnalytics(userId: string): Promise<{
    averageEffectiveness: number;
    mostEffectiveGenres: string[];
    stressReductionSuccess: number;
    totalSessions: number;
  }> {
    const sessions = await db
      .select()
      .from(musicSessions)
      .where(eq(musicSessions.userId, userId));

    if (sessions.length === 0) {
      return {
        averageEffectiveness: 0,
        mostEffectiveGenres: [],
        stressReductionSuccess: 0,
        totalSessions: 0
      };
    }

    const effectiveSessions = sessions.filter(s => s.effectiveness && s.effectiveness >= 4);
    const averageEffectiveness = sessions
      .filter(s => s.effectiveness)
      .reduce((sum, s) => sum + (s.effectiveness || 0), 0) / sessions.length;

    // Calculate stress reduction success (sessions where stress level decreased)
    const stressReductionSessions = sessions.filter(s => 
      s.stressLevelBefore && s.stressLevelAfter && 
      s.stressLevelAfter < s.stressLevelBefore
    );
    const stressReductionSuccess = stressReductionSessions.length / sessions.length;

    // Find most effective genres
    const genreEffectiveness = sessions
      .filter(s => s.genre && s.effectiveness && s.effectiveness >= 4)
      .reduce((acc, s) => {
        const genre = s.genre!;
        acc[genre] = (acc[genre] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

    const mostEffectiveGenres = Object.entries(genreEffectiveness)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([genre]) => genre);

    return {
      averageEffectiveness,
      mostEffectiveGenres,
      stressReductionSuccess,
      totalSessions: sessions.length
    };
  }
}

export const adaptiveMusicService = new AdaptiveMusicService();