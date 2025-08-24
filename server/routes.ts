import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { WearableService } from "./services/wearableService";
import { EmailService } from "./services/emailService";
import { authRateLimit } from "./middleware/security";
import { csrfProtection, generateCSRFToken, provideCSRFToken } from "./middleware/csrf";
import { StripeService } from "./services/stripeService";
import { generateChatResponse, analyzeSentiment } from "./services/openai";
import RagService from "./services/ragService";
import RagDocumentService from "./services/ragDocumentService";
import { assessRisk } from "./services/riskAssessment";
import { aiGovernanceService } from "./services/aiGovernanceService";
import { mfaService } from "./services/mfaService";
import { accessibilityService } from "./services/accessibilityService";
import { wearableIntegrationsService } from "./services/wearableIntegrationsService";
import { adaptiveMusicService } from "./services/musicService";
import { thirtyDayChatService } from "./services/thirtyDayChatService";
import { premiumThirtyDayChatService } from "./services/premiumThirtyDayChatService";
import { PremiumConversationalChatService } from "./services/premiumConversationalChatService";
import {
  PHQ9_QUESTIONS,
  GAD7_QUESTIONS,
  PCPTSD5_QUESTIONS,
  BDI2_QUESTIONS,
  scorePHQ9,
  scoreGAD7,
  scorePCPTSD5,
  scoreBDI2,
} from "./services/assessments";
import {
  insertAssessmentSchema,
  insertChatMessageSchema,
  insertStressLevelSchema,
  insertMeditationSessionSchema,
  insertWearableDataSchema,
  type InsertMusicPreferences,
  type InsertMusicSession,
} from "@shared/schema";
import { rewardService } from "./services/rewardService";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  const wearableService = new WearableService();
  const emailService = new EmailService();
  
  // Import brain health services dynamically to avoid circular imports
  let brainHealthService: any = null;
  let bluetoothAutoConfigService: any = null;
  
  try {
    const { BrainHealthService } = await import("./services/brainHealthService");
    const { BluetoothAutoConfigService } = await import("./services/bluetoothAutoConfigService");
    brainHealthService = new BrainHealthService();
    bluetoothAutoConfigService = new BluetoothAutoConfigService();
    // Brain health services initialized successfully
  } catch (error) {
    console.error("[BrainHealth] Error initializing brain health services:", error);
  }

  // Wearable device routes
  app.get('/api/wearables/devices', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const devices = await wearableService.getConnectedDevices(userId);
      res.json(devices);
    } catch (error) {
      console.error('Error fetching devices:', error);
      res.status(500).json({ message: 'Failed to fetch devices' });
    }
  });

  app.post('/api/wearables/connect', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const device = await wearableService.connectDevice(userId, req.body);
      res.json(device);
    } catch (error) {
      console.error('Error connecting device:', error);
      res.status(500).json({ message: 'Failed to connect device' });
    }
  });

  app.delete('/api/wearables/devices/:deviceId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await wearableService.disconnectDevice(userId, req.params.deviceId);
      res.json({ message: 'Device disconnected successfully' });
    } catch (error) {
      console.error('Error disconnecting device:', error);
      res.status(500).json({ message: 'Failed to disconnect device' });
    }
  });

  app.get('/api/wearables/data', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = await wearableService.getDeviceData(userId, req.query);
      res.json(data);
    } catch (error) {
      console.error('Error fetching wearable data:', error);
      res.status(500).json({ message: 'Failed to fetch wearable data' });
    }
  });

  // Bluetooth device routes
  app.post('/api/wearables/bluetooth/connect', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { deviceId, deviceName, deviceType, bluetoothId, services } = req.body;
      
      const device = await wearableService.connectDevice(userId, {
        deviceType: deviceType || 'bluetooth_device',
        deviceName: deviceName || 'Bluetooth Device',
        deviceId: bluetoothId || deviceId,
        platform: 'bluetooth',
        settings: { services: services || [], bluetoothId }
      });
      
      res.json(device);
    } catch (error) {
      console.error('Error connecting Bluetooth device:', error);
      res.status(500).json({ message: 'Failed to connect Bluetooth device' });
    }
  });

  app.post('/api/wearables/bluetooth/sync', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { deviceId, dataType, value, unit, timestamp } = req.body;
      
      const data = await wearableService.syncDeviceData(deviceId, {
        dataType,
        value: parseFloat(value),
        recordedAt: new Date(timestamp || Date.now()),
        source: unit || 'bluetooth'
      });
      
      res.json(data);
    } catch (error) {
      console.error('Error syncing Bluetooth data:', error);
      res.status(500).json({ message: 'Failed to sync Bluetooth data' });
    }
  });

  app.get('/api/wearables/bluetooth/supported', async (req, res) => {
    try {
      const supportedDevices = {
        heartRateMonitors: [
          { name: 'Heart Rate Monitor', service: '0x180d', characteristic: '0x2a37' },
          { name: 'Fitness Tracker', service: '0x180f', characteristic: '0x2a19' }
        ],
        fitnessTrackers: [
          { name: 'Generic Fitness Device', service: '0x1826', characteristic: '0x2a63' }
        ],
        smartWatches: [
          { name: 'Generic Bluetooth Watch', service: '0x180d', characteristic: '0x2a37' }
        ],
        brainHealthDevices: [
          { name: 'Muse Headband', type: 'eeg_headband', capabilities: ['eeg', 'meditation'] },
          { name: 'Emotiv EPOC', type: 'eeg_headset', capabilities: ['eeg', 'cognitive_load'] },
          { name: 'Polar H10', type: 'heart_monitor', capabilities: ['heart_rate', 'hrv'] },
          { name: 'Fitbit Sense', type: 'fitness_tracker', capabilities: ['heart_rate', 'hrv', 'eda', 'stress'] },
          { name: 'Empatica E4', type: 'biomarker_sensor', capabilities: ['eda', 'stress', 'arousal'] }
        ]
      };
      res.json(supportedDevices);
    } catch (error) {
      console.error('Error fetching supported devices:', error);
      res.status(500).json({ message: 'Failed to fetch supported devices' });
    }
  });

  // OAuth Authentication Routes for Wearables
  app.get('/api/wearables/auth/fitbit', isAuthenticated, async (req: any, res) => {
    try {
      const auth = await wearableService.initializeFitbitAuth();
      res.json(auth);
    } catch (error) {
      console.error('Error initializing Fitbit auth:', error);
      res.status(500).json({ message: 'Failed to initialize Fitbit authentication' });
    }
  });

  app.get('/api/wearables/auth/google', isAuthenticated, async (req: any, res) => {
    try {
      const auth = await wearableService.initializeGoogleFitAuth();
      res.json(auth);
    } catch (error) {
      console.error('Error initializing Google Fit auth:', error);
      res.status(500).json({ message: 'Failed to initialize Google Fit authentication' });
    }
  });

  app.get('/api/wearables/auth/garmin', isAuthenticated, async (req: any, res) => {
    try {
      const auth = await wearableService.initializeGarminAuth();
      res.json(auth);
    } catch (error) {
      console.error('Error initializing Garmin auth:', error);
      res.status(500).json({ message: 'Failed to initialize Garmin authentication' });
    }
  });

  app.get('/api/wearables/auth/apple', isAuthenticated, async (req: any, res) => {
    try {
      // Apple HealthKit uses native iOS SDK, not web OAuth
      res.json({ 
        message: 'Apple HealthKit requires native iOS app integration',
        platform: 'ios',
        authMethod: 'sdk'
      });
    } catch (error) {
      console.error('Error with Apple HealthKit:', error);
      res.status(500).json({ message: 'Apple HealthKit integration requires iOS app' });
    }
  });

  // Music API routes
  app.get('/api/music/preferences', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const preferences = await adaptiveMusicService.getMusicPreferences(userId);
      res.json(preferences);
    } catch (error) {
      console.error("Error fetching music preferences:", error);
      res.status(500).json({ message: "Failed to fetch music preferences" });
    }
  });

  app.put('/api/music/preferences', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const updates: Partial<InsertMusicPreferences> = req.body;
      
      const updatedPreferences = await adaptiveMusicService.updateMusicPreferences(userId, updates);
      res.json(updatedPreferences);
    } catch (error) {
      console.error("Error updating music preferences:", error);
      res.status(500).json({ message: "Failed to update music preferences" });
    }
  });

  app.get('/api/music/recommendations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const recommendations = await adaptiveMusicService.getAdaptiveRecommendations(userId);
      res.json(recommendations);
    } catch (error) {
      console.error("Error fetching music recommendations:", error);
      res.status(500).json({ message: "Failed to fetch recommendations" });
    }
  });

  app.get('/api/music/stress-analysis', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const analysis = await adaptiveMusicService.analyzeStressLevel(userId);
      res.json(analysis);
    } catch (error) {
      console.error("Error analyzing stress level:", error);
      res.status(500).json({ message: "Failed to analyze stress level" });
    }
  });

  app.post('/api/music/sessions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sessionData: InsertMusicSession = {
        ...req.body,
        userId
      };
      
      const session = await adaptiveMusicService.recordMusicSession(sessionData);
      res.json(session);
    } catch (error) {
      console.error("Error recording music session:", error);
      res.status(500).json({ message: "Failed to record music session" });
    }
  });

  app.get('/api/music/history', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = parseInt(req.query.limit as string) || 20;
      
      const history = await adaptiveMusicService.getMusicHistory(userId, limit);
      res.json(history);
    } catch (error) {
      console.error("Error fetching music history:", error);
      res.status(500).json({ message: "Failed to fetch music history" });
    }
  });

  app.put('/api/music/recommendations/:id/feedback', isAuthenticated, async (req: any, res) => {
    try {
      const recommendationId = parseInt(req.params.id);
      const { userFeedback } = req.body;
      
      await adaptiveMusicService.updateRecommendationFeedback(recommendationId, userFeedback);
      res.json({ message: "Feedback recorded successfully" });
    } catch (error) {
      console.error("Error recording feedback:", error);
      res.status(500).json({ message: "Failed to record feedback" });
    }
  });

  app.get('/api/music/analytics', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const analytics = await adaptiveMusicService.getMusicEffectivenessAnalytics(userId);
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching music analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  // Brain Health Monitoring Routes
  app.post('/api/brain-health/auto-configure', isAuthenticated, async (req: any, res) => {
    try {
      if (!bluetoothAutoConfigService) {
        return res.status(503).json({ message: 'Brain health services not available' });
      }

      const userId = req.user.claims.sub;
      const { deviceId, deviceName, bluetoothServices, manufacturerData } = req.body;
      
      const configuration = await bluetoothAutoConfigService.autoConfigureOnConnection(userId, {
        deviceId,
        deviceName,
        bluetoothServices: bluetoothServices || [],
        manufacturerData
      });
      
      res.json(configuration);
    } catch (error) {
      console.error('Error auto-configuring brain health device:', error);
      res.status(500).json({ message: 'Failed to configure brain health monitoring' });
    }
  });

  app.post('/api/brain-health/physiological-data', isAuthenticated, async (req: any, res) => {
    try {
      if (!brainHealthService) {
        return res.status(503).json({ message: 'Brain health services not available' });
      }

      const userId = req.user.claims.sub;
      const physiologicalData = req.body;
      
      const result = await brainHealthService.processPhysiologicalData(userId, physiologicalData);
      res.json(result);
    } catch (error) {
      console.error('Error processing physiological data:', error);
      res.status(500).json({ message: 'Failed to process physiological data' });
    }
  });

  app.get('/api/brain-health/stress-dashboard', isAuthenticated, async (req: any, res) => {
    try {
      if (!brainHealthService) {
        return res.status(503).json({ message: 'Brain health services not available' });
      }

      const userId = req.user.claims.sub;
      const hours = parseInt(req.query.hours as string) || 24;
      
      const dashboard = await brainHealthService.getStressDashboard(userId, hours);
      res.json(dashboard);
    } catch (error) {
      console.error('Error fetching stress dashboard:', error);
      res.status(500).json({ message: 'Failed to fetch stress dashboard' });
    }
  });

  app.post('/api/brain-health/realtime-data', isAuthenticated, async (req: any, res) => {
    try {
      if (!bluetoothAutoConfigService) {
        return res.status(503).json({ message: 'Brain health services not available' });
      }

      const userId = req.user.claims.sub;
      const { deviceId, dataType, value, timestamp, quality } = req.body;
      
      const result = await bluetoothAutoConfigService.processRealtimeData(userId, deviceId, {
        timestamp: timestamp || Date.now(),
        dataType,
        value,
        quality: quality || 'good'
      });
      
      res.json(result);
    } catch (error) {
      console.error('Error processing realtime data:', error);
      res.status(500).json({ message: 'Failed to process realtime data' });
    }
  });

  app.get('/api/brain-health/monitoring-status', isAuthenticated, async (req: any, res) => {
    try {
      if (!bluetoothAutoConfigService) {
        return res.status(503).json({ message: 'Brain health services not available' });
      }

      const userId = req.user.claims.sub;
      const status = await bluetoothAutoConfigService.getMonitoringStatus(userId);
      res.json(status);
    } catch (error) {
      console.error('Error fetching monitoring status:', error);
      res.status(500).json({ message: 'Failed to fetch monitoring status' });
    }
  });

  // CSRF token endpoint
  app.get('/api/csrf-token', provideCSRFToken);

  // Auth route aliases for frontend compatibility
  app.get('/api/auth/login', (req, res) => {
    res.redirect('/api/login');
  });
  
  app.get('/api/auth/callback', (req, res) => {
    res.redirect(`/api/callback${req.url.includes('?') ? req.url.substring(req.url.indexOf('?')) : ''}`);
  });

  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Chat Assessment Report Generation
  app.post('/api/chat/generate-report', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { days = 7 } = req.body;

      const { ChatAnalysisService } = await import("./services/chatAnalysisService");
      
      // Generate and store the report
      const analysis = await ChatAnalysisService.generateAndStoreReport(userId, days);
      
      res.json({
        success: true,
        report: analysis,
        message: 'Chat assessment report generated successfully'
      });
    } catch (error) {
      console.error('Error generating chat report:', error);
      res.status(500).json({ message: 'Failed to generate chat assessment report' });
    }
  });

  app.get('/api/chat/latest-report', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const { ChatAnalysisService } = await import("./services/chatAnalysisService");
      const latestReport = await ChatAnalysisService.getLatestChatAssessment(userId);
      
      res.json(latestReport);
    } catch (error) {
      console.error('Error fetching latest chat report:', error);
      res.status(500).json({ message: 'Failed to fetch latest chat report' });
    }
  });

  // Chat routes
  app.post('/api/chat/message', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { message, language = "en" } = req.body;

      if (!message || typeof message !== 'string') {
        return res.status(400).json({ message: "Message is required" });
      }

      // Get recent chat history for context
      const recentMessages = await storage.getChatMessagesByUserId(userId, 10);
      const chatHistory = recentMessages.reverse().map(msg => ({
        role: msg.role,
        content: msg.content,
      }));

      // Get user's subscription tier (handle missing column gracefully)
      const user = await storage.getUser(userId);
      const subscriptionTier = user?.subscriptionTier || 'free';

      // Generate AI response with RAG enhancement
      const aiResponse = await RagService.generateRagChatResponse(
        message, 
        chatHistory, 
        language, 
        subscriptionTier,
        userId
      );

      // Analyze sentiment
      const sentimentResult = await analyzeSentiment(message);

      // Save user message
      const userMessage = await storage.createChatMessage({
        userId,
        role: "user",
        content: message,
        language,
        sentiment: sentimentResult.sentiment.toString(),
        riskFactors: sentimentResult.riskFactors,
      });

      // Award points for chat interaction
      try {
        await rewardService.awardActivityPoints(userId, "chat_message", {
          id: userMessage.id,
          messageLength: message.length,
        });
      } catch (pointError) {
        console.error("Failed to award points for chat message:", pointError);
      }

      // Save AI response
      const assistantMessage = await storage.createChatMessage({
        userId,
        role: "assistant",
        content: aiResponse.content,
        language,
        riskFactors: aiResponse.riskFactors,
      });

      // Perform risk assessment
      const riskAssessment = await assessRisk(userId, userMessage);

      // Save risk assessment if significant
      if (riskAssessment.riskLevel !== "none") {
        await storage.createRiskAssessment({
          userId,
          chatMessageId: userMessage.id,
          riskLevel: riskAssessment.riskLevel,
          riskFactors: riskAssessment.factors,
          score: riskAssessment.score,
          clinicianNotified: riskAssessment.requiresEscalation,
        });
      }

      res.json({
        message: assistantMessage,
        riskAssessment: {
          level: riskAssessment.riskLevel,
          requiresEscalation: riskAssessment.requiresEscalation,
        },
      });
    } catch (error) {
      console.error("Chat error:", error);
      res.status(500).json({ message: "Failed to process chat message" });
    }
  });

  // Get chat messages for history
  app.get('/api/chat/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = parseInt(req.query.limit as string) || 50;
      
      const messages = await storage.getChatMessagesByUserId(userId, limit);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching chat messages:", error);
      res.status(500).json({ message: "Failed to fetch chat messages" });
    }
  });

  app.get('/api/chat/history', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = parseInt(req.query.limit as string) || 50;
      
      const messages = await storage.getChatMessagesByUserId(userId, limit);
      res.json(messages.reverse());
    } catch (error) {
      console.error("Error fetching chat history:", error);
      res.status(500).json({ message: "Failed to fetch chat history" });
    }
  });

  // 30-day chat experience endpoints
  app.get('/api/chat/thirty-day/progress', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const progress = await thirtyDayChatService.getUserProgress(userId);
      if (!progress) {
        return res.json({ needsInitialization: true });
      }
      res.json(progress);
    } catch (error) {
      console.error("Error fetching 30-day progress:", error);
      res.status(500).json({ message: "Failed to fetch 30-day progress" });
    }
  });

  app.post('/api/chat/thirty-day/initialize', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const progress = await thirtyDayChatService.initializeUserProgress(userId);
      res.json(progress);
    } catch (error) {
      console.error("Error initializing 30-day experience:", error);
      res.status(500).json({ message: "Failed to initialize 30-day experience" });
    }
  });

  app.get('/api/chat/thirty-day/question', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const question = await thirtyDayChatService.getTodaysQuestion(userId);
      if (!question) {
        return res.json({ completed: true });
      }
      res.json(question);
    } catch (error) {
      console.error("Error fetching today's question:", error);
      res.status(500).json({ message: "Failed to fetch today's question" });
    }
  });

  app.post('/api/chat/thirty-day/response', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { type, value, question } = req.body;

      if (!type || !value || !question) {
        return res.status(400).json({ message: "Type, value, and question are required" });
      }

      const userResponse = { type, value, question };
      const chatResponse = await thirtyDayChatService.processUserResponse(userId, userResponse);

      res.json(chatResponse);
    } catch (error) {
      console.error("Error processing 30-day response:", error);
      res.status(500).json({ message: "Failed to process response" });
    }
  });

  app.get('/api/chat/thirty-day/history', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const history = await thirtyDayChatService.getUserHistory(userId);
      res.json(history);
    } catch (error) {
      console.error("Error fetching 30-day history:", error);
      res.status(500).json({ message: "Failed to fetch 30-day history" });
    }
  });

  app.post('/api/chat/thirty-day/premium-interaction', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { day, clicked } = req.body;

      if (!day || clicked === undefined) {
        return res.status(400).json({ message: "Day and clicked status are required" });
      }

      await thirtyDayChatService.trackPremiumInteraction(userId, day, clicked);
      res.json({ success: true });
    } catch (error) {
      console.error("Error tracking premium interaction:", error);
      res.status(500).json({ message: "Failed to track premium interaction" });
    }
  });

  // Premium 30-day chat experience routes
  app.get('/api/chat/premium-thirty-day/progress', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const progress = await premiumThirtyDayChatService.getUserProgress(userId);
      
      if (!progress) {
        return res.json({ needsInitialization: true });
      }

      res.json(progress);
    } catch (error) {
      console.error("Error fetching premium progress:", error);
      res.status(500).json({ message: "Failed to fetch premium progress" });
    }
  });

  app.post('/api/chat/premium-thirty-day/initialize', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const progress = await premiumThirtyDayChatService.initializePremiumExperience(userId);
      res.json(progress);
    } catch (error) {
      console.error("Error initializing premium experience:", error);
      res.status(500).json({ message: "Failed to initialize premium experience" });
    }
  });

  app.get('/api/chat/premium-thirty-day/question', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const question = await premiumThirtyDayChatService.getTodaysQuestion(userId);
      
      if (!question) {
        return res.json({ completed: true });
      }

      res.json(question);
    } catch (error) {
      console.error("Error fetching premium question:", error);
      res.status(500).json({ message: "Failed to fetch premium question" });
    }
  });

  app.post('/api/chat/premium-thirty-day/response', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { dayNumber, questionNumber, question, response, exerciseRequested } = req.body;

      if (!dayNumber || !questionNumber || !question || !response) {
        return res.status(400).json({ message: "Day number, question number, question, and response are required" });
      }

      const userResponse = {
        dayNumber: parseInt(dayNumber),
        questionNumber: parseInt(questionNumber),
        question,
        response,
        exerciseRequested: exerciseRequested || false
      };

      const chatResponse = await premiumThirtyDayChatService.processPremiumResponse(userId, userResponse);
      res.json(chatResponse);
    } catch (error) {
      console.error("Error processing premium response:", error);
      res.status(500).json({ message: "Failed to process premium response" });
    }
  });

  // Premium Conversational Assessment Chat Routes
  app.post('/api/chat/conversational-assessment', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { message, conversationContext } = req.body;

      if (!message) {
        return res.status(400).json({ message: "Message is required" });
      }

      // Check for crisis intervention needs
      const needsCrisis = await PremiumConversationalChatService.checkCrisisIntervention(userId);
      
      if (needsCrisis) {
        return res.json({
          botMessage: "I'm concerned about what you've shared. Your safety is important. Please contact a crisis helpline: National Suicide Prevention Lifeline: 988 or Crisis Text Line: Text HOME to 741741. Would you like me to help you find immediate support?",
          needsEscalation: true,
          suggestedActions: ["Contact crisis helpline immediately", "Reach out to a trusted friend or family member", "Go to nearest emergency room if in immediate danger"]
        });
      }

      const response = await PremiumConversationalChatService.processConversationalMessage(
        userId,
        message,
        conversationContext || []
      );

      res.json(response);
    } catch (error) {
      console.error("Error in conversational assessment:", error);
      res.status(500).json({ message: "Failed to process conversational assessment" });
    }
  });

  app.get('/api/chat/conversational-report', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const report = await PremiumConversationalChatService.generateConversationalReport(userId);
      res.json(report);
    } catch (error) {
      console.error("Error generating conversational report:", error);
      res.status(500).json({ message: "Failed to generate wellness report" });
    }
  });

  // RAG Knowledge Base Management Routes (Admin/Clinician only)
  app.post('/api/rag/documents', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin' && user?.role !== 'clinician') {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const documentData = req.body;
      const result = await RagDocumentService.addDocument(documentData);
      
      res.json(result);
    } catch (error) {
      console.error("Error adding document:", error);
      res.status(500).json({ message: "Failed to add document" });
    }
  });

  app.get('/api/rag/documents', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin' && user?.role !== 'clinician') {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const options = {
        categories: req.query.categories ? (req.query.categories as string).split(',') : undefined,
        language: req.query.language as string,
        limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
        offset: req.query.offset ? parseInt(req.query.offset as string) : undefined,
      };

      const result = await RagDocumentService.searchDocuments(options);
      res.json(result);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  app.get('/api/rag/search', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin' && user?.role !== 'clinician') {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const query = req.query.q as string;
      if (!query) {
        return res.status(400).json({ message: "Search query is required" });
      }

      const options = {
        categories: req.query.categories ? (req.query.categories as string).split(',') : undefined,
        language: req.query.language as string,
        limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
      };

      const result = await RagService.searchKnowledgeBase(query, options);
      res.json(result);
    } catch (error) {
      console.error("Error searching knowledge base:", error);
      res.status(500).json({ message: "Failed to search knowledge base" });
    }
  });

  app.get('/api/rag/stats', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin' && user?.role !== 'clinician') {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      const [docStats, systemStatus] = await Promise.all([
        RagDocumentService.getDocumentStats(),
        RagService.getRagSystemStatus(),
      ]);

      res.json({
        documents: docStats,
        system: systemStatus,
      });
    } catch (error) {
      console.error("Error fetching RAG stats:", error);
      res.status(500).json({ message: "Failed to fetch RAG statistics" });
    }
  });

  // Assessment routes
  app.get('/api/assessments/questions/:type', isAuthenticated, async (req, res) => {
    try {
      const { type } = req.params;
      
      let questions;
      switch (type.toLowerCase()) {
        case 'phq-9':
          questions = PHQ9_QUESTIONS;
          break;
        case 'gad-7':
          questions = GAD7_QUESTIONS;
          break;
        case 'pc-ptsd-5':
          questions = PCPTSD5_QUESTIONS;
          break;
        case 'bdi-ii':
          questions = BDI2_QUESTIONS;
          break;
        default:
          return res.status(400).json({ message: "Invalid assessment type" });
      }
      
      res.json(questions);
    } catch (error) {
      console.error("Error fetching assessment questions:", error);
      res.status(500).json({ message: "Failed to fetch assessment questions" });
    }
  });

  app.post('/api/assessments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const assessmentData = insertAssessmentSchema.parse({
        ...req.body,
        userId,
      });

      // Score the assessment
      let result;
      const assessmentType = assessmentData.type.toLowerCase();
      switch (assessmentType) {
        case 'phq-9':
        case 'phq9':
          result = scorePHQ9(assessmentData.responses as Record<string, number>);
          break;
        case 'gad-7':
        case 'gad7':
          result = scoreGAD7(assessmentData.responses as Record<string, number>);
          break;
        case 'pc-ptsd-5':
        case 'pcptsd5':
          result = scorePCPTSD5(assessmentData.responses as Record<string, number>);
          break;
        case 'bdi-ii':
        case 'bdi2':
          result = scoreBDI2(assessmentData.responses as Record<string, number>);
          break;
        default:
          console.error("Invalid assessment type received:", assessmentData.type);
          return res.status(400).json({ message: `Invalid assessment type: ${assessmentData.type}` });
      }

      // Save assessment
      const assessment = await storage.createAssessment({
        ...assessmentData,
        score: result.score,
        riskLevel: result.riskLevel,
      });

      // Award points for assessment completion
      try {
        await rewardService.awardActivityPoints(userId, "assessment_completed", {
          id: assessment.id,
          type: assessmentData.type,
          score: result.score,
        });
      } catch (pointError) {
        console.error("Failed to award points for assessment:", pointError);
        // Don't fail the assessment if point awarding fails
      }

      // Process emergency alert if high risk
      if (result.riskLevel === "high") {
        try {
          const alert = await emailService.processAssessmentAlert(userId, {
            id: assessment.id,
            type: assessmentData.type,
            score: result.score,
            riskLevel: result.riskLevel,
            responses: assessmentData.responses
          });
          
          if (alert) {
            console.log(`🚨 Emergency alert sent for user ${userId}, assessment ${assessment.id}`);
          }
        } catch (alertError) {
          console.error("Failed to send emergency alert:", alertError);
          // Don't fail the assessment save if alert fails
        }
      }

      // Perform risk assessment
      const riskAssessment = await assessRisk(userId, undefined, assessment);

      // Save risk assessment if significant
      if (riskAssessment.riskLevel !== "none") {
        await storage.createRiskAssessment({
          userId,
          assessmentId: assessment.id,
          riskLevel: riskAssessment.riskLevel,
          riskFactors: riskAssessment.factors,
          score: riskAssessment.score,
          clinicianNotified: riskAssessment.requiresEscalation,
        });
      }

      res.json({
        assessment,
        result,
        emergencyAlertSent: result.riskLevel === "high",
        message: result.riskLevel === "high" ? "Assessment saved and emergency contact has been notified" : "Assessment saved successfully",
        riskAssessment: {
          level: riskAssessment.riskLevel,
          requiresEscalation: riskAssessment.requiresEscalation,
        },
      });
    } catch (error) {
      console.error("Assessment error:", error);
      res.status(500).json({ message: "Failed to save assessment" });
    }
  });

  app.get('/api/assessments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const assessments = await storage.getAssessmentsByUserId(userId);
      res.json(assessments);
    } catch (error) {
      console.error("Error fetching assessments:", error);
      res.status(500).json({ message: "Failed to fetch assessments" });
    }
  });

  // Assessment history route for PDF export
  app.get('/api/assessments/history', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const assessments = await storage.getAssessmentsByUserId(userId);
      res.json(assessments);
    } catch (error) {
      console.error("Error fetching assessment history:", error);
      res.status(500).json({ message: "Failed to fetch assessment history" });
    }
  });

  // PDF generation endpoint for individual assessments
  app.get('/api/assessments/:id/pdf', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const assessmentId = parseInt(req.params.id);
      
      // Get the specific assessment
      const assessments = await storage.getAssessmentsByUserId(userId);
      const assessment = assessments.find(a => a.id === assessmentId);
      
      if (!assessment) {
        return res.status(404).json({ message: "Assessment not found" });
      }
      
      // Get user info
      const user = await storage.getUser(userId);
      const userName = user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email || 'User' : 'User';
      
      // Generate PDF-ready HTML content
      const htmlContent = generateAssessmentHTML(assessment, userName);
      
      // Set headers for HTML content optimized for printing/saving as PDF
      res.setHeader('Content-Type', 'text/html');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('X-Frame-Options', 'SAMEORIGIN');
      res.send(htmlContent);
      
    } catch (error) {
      console.error("Error generating PDF:", error);
      res.status(500).json({ message: "Failed to generate PDF" });
    }
  });

  // Function to generate PDF-formatted HTML content
  function generateAssessmentHTML(assessment: any, userName: string): string {
    const date = new Date(assessment.completedAt).toLocaleDateString();
    const isChat = assessment.type === 'CHAT_ANALYSIS';
    
    const riskColorMap = {
      none: '#10b981',
      mild: '#f59e0b', 
      moderate: '#f97316',
      high: '#dc2626'
    };
    const riskColor = riskColorMap[assessment.riskLevel as keyof typeof riskColorMap] || '#6b7280';
    
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <title>NeuroBridge Performance Wellness Report</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; line-height: 1.6; color: #333; }
            .letterhead { background: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%); color: white; padding: 30px 40px; margin-bottom: 0; }
            .letterhead-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
            .company-logo { font-size: 32px; font-weight: bold; display: flex; align-items: center; gap: 10px; }
            .company-info { text-align: right; font-size: 12px; line-height: 1.4; }
            .document-title { text-align: center; margin-top: 20px; }
            .document-title h1 { margin: 0; font-size: 24px; font-weight: 300; }
            .document-subtitle { font-size: 14px; opacity: 0.9; margin-top: 5px; }
            .content { padding: 40px; }
            .header { border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 30px; }
            .user-info { background: #f8fafc; padding: 15px; border-radius: 8px; margin: 20px 0; }
            .assessment-overview { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0; }
            .score-card { text-align: center; padding: 20px; border-radius: 12px; }
            .score-number { font-size: 36px; font-weight: bold; margin-bottom: 5px; }
            .risk-badge { display: inline-block; padding: 8px 16px; border-radius: 20px; font-weight: bold; color: white; margin: 10px 0; }
            .section { margin: 30px 0; }
            .section h3 { color: #7c3aed; border-left: 4px solid #7c3aed; padding-left: 10px; }
            .responses { background: #fafafa; padding: 15px; border-radius: 8px; }
            .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #6b7280; }
            @media print { body { margin: 20px; } }
          </style>
        </head>
        <body>
          <div class="letterhead">
            <div class="letterhead-top">
              <div class="company-logo">
                🧠 NeuroBridge
              </div>
              <div class="company-info">
                <strong>NeuroBridge Technologies Inc.</strong><br>
                Performance Wellness Solutions<br>
                support@neurobridge.com | 1-800-NEURO-BRIDGE<br>
                www.neurobridge.com
              </div>
            </div>
            <div class="document-title">
              <h1>PERFORMANCE WELLNESS ASSESSMENT REPORT</h1>
              <div class="document-subtitle">Professional Performance Evaluation & Wellness Analysis</div>
            </div>
          </div>
          
          <div class="content">
          
          <div class="header">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <div style="flex: 1;">
                <h2 style="margin: 0; color: #374151; font-size: 22px;">Assessment Summary</h2>
                <p style="margin: 5px 0 0 0; color: #6b7280; font-size: 14px;">Confidential Performance Wellness Evaluation</p>
              </div>
              <div style="background: #7c3aed; color: white; padding: 8px 16px; border-radius: 20px; font-size: 12px; font-weight: bold;">
                CONFIDENTIAL
              </div>
            </div>
          </div>
          
          <div class="user-info" style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #7c3aed;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
              <div>
                <strong style="color: #7c3aed;">Participant Information</strong><br>
                <strong>Name:</strong> ${userName}<br>
                <strong>Assessment Date:</strong> ${date}<br>
                <strong>Report Generated:</strong> ${new Date().toLocaleDateString()}
              </div>
              <div>
                <strong style="color: #7c3aed;">Assessment Details</strong><br>
                <strong>Type:</strong> ${isChat ? 'AI Chat Analysis' : 'Structured Assessment (' + assessment.type + ')'}<br>
                <strong>Version:</strong> NeuroBridge v2.1<br>
                <strong>Classification:</strong> Performance Wellness Evaluation
              </div>
            </div>
          </div>
          
          <div class="assessment-overview">
            <div class="score-card" style="background: linear-gradient(135deg, #7c3aed, #a855f7); color: white;">
              <div class="score-number">${assessment.score}</div>
              <div>Overall Performance Score</div>
              <div style="font-size: 12px; opacity: 0.9; margin-top: 5px;">out of 100</div>
            </div>
            <div class="score-card" style="background: linear-gradient(135deg, ${riskColor}, ${riskColor}dd); color: white;">
              <div style="font-size: 18px; font-weight: bold; margin-bottom: 10px;">Performance Level</div>
              <div class="risk-badge" style="background: rgba(255,255,255,0.2);">
                ${assessment.riskLevel.toUpperCase()}
              </div>
              <div style="font-size: 12px; opacity: 0.9; margin-top: 5px;">Current Status</div>
            </div>
          </div>
          
          ${isChat ? `
            <div class="section">
              <h3>📊 Performance Analysis Summary</h3>
              <div class="responses">
                <p><strong>Analysis Method:</strong> AI-powered conversation pattern analysis</p>
                <p><strong>Data Source:</strong> Chat interactions with NeuroBuddy performance assistant</p>
                <p><strong>Evaluation Period:</strong> Recent conversation history</p>
                <p><strong>Assessment Focus:</strong> Work performance indicators, engagement patterns, stress management, and adaptability metrics</p>
              </div>
            </div>
          ` : `
            <div class="section">
              <h3>📋 Assessment Responses</h3>
              <div class="responses">
                ${Object.entries(assessment.responses || {}).map(([question, answer]) => 
                  `<p><strong>Q:</strong> ${question}</p><p><strong>A:</strong> ${answer}</p><hr style="margin: 15px 0; border: none; border-top: 1px solid #e2e8f0;">`
                ).join('')}
              </div>
            </div>
          `}
          
          <div class="section">
            <h3>📈 Performance Recommendations</h3>
            <div class="responses">
              <ul style="margin: 0; padding-left: 20px;">
                ${assessment.riskLevel === 'high' ? `
                  <li><strong>Priority:</strong> Consider consultation with a performance consultant for personalized strategies</li>
                  <li><strong>Immediate:</strong> Implement stress management techniques and work-life balance practices</li>
                  <li><strong>Support:</strong> Utilize available employee assistance programs or wellness resources</li>
                ` : assessment.riskLevel === 'moderate' ? `
                  <li><strong>Focus:</strong> Enhance current wellness practices and monitor progress regularly</li>
                  <li><strong>Development:</strong> Consider skill-building in stress management and resilience</li>
                  <li><strong>Balance:</strong> Maintain healthy work-life boundaries and self-care routines</li>
                ` : `
                  <li><strong>Maintenance:</strong> Continue current positive performance and wellness practices</li>
                  <li><strong>Growth:</strong> Explore opportunities for further professional development</li>
                  <li><strong>Sharing:</strong> Consider mentoring others in effective wellness strategies</li>
                `}
              </ul>
            </div>
          </div>
          
          <div class="section">
            <h3>⚠️ Important Disclaimer</h3>
            <div class="responses">
              <p><strong>Professional Tool Notice:</strong> This assessment is designed as a wellness support tool and performance indicator. It is not intended as a substitute for professional consultation or expert advice.</p>
              <p><strong>Privacy:</strong> This report contains confidential performance data and should be handled according to your organization's privacy policies.</p>
              <p><strong>Action:</strong> If you have concerns about your performance or wellbeing, please consult with appropriate professional resources or your organization's support services.</p>
            </div>
          </div>
          
          <div class="footer">
            <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin-top: 40px; border-top: 3px solid #7c3aed;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
                <div style="font-weight: bold; color: #7c3aed;">🧠 NeuroBridge Technologies Inc.</div>
                <div style="font-size: 12px; color: #6b7280;">Report ID: NB-${assessment.id}-${new Date().getFullYear()}</div>
              </div>
              <div style="font-size: 12px; color: #6b7280; line-height: 1.5;">
                <p style="margin: 0 0 10px 0;"><strong>Generated:</strong> ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</p>
                <p style="margin: 0 0 10px 0;"><strong>Platform:</strong> NeuroBridge Performance Wellness Platform v2.1</p>
                <p style="margin: 0;"><strong>Contact:</strong> For questions about this report, contact support@neurobridge.com | 1-800-NEURO-BRIDGE</p>
              </div>
            </div>
            <div style="text-align: center; margin-top: 20px; font-size: 10px; color: #9ca3af;">
              © ${new Date().getFullYear()} NeuroBridge Technologies Inc. All rights reserved. | Empowering Performance Through Wellness Technology
            </div>
          </div>
          
          </div>
          
          <script>
            // Set up print functionality when document loads
            window.onload = function() {
              // Set document title
              document.title = 'NeuroBridge Performance Wellness Report';
              
              // Add print button and instructions
              const printButton = document.createElement('div');
              printButton.innerHTML = '<div style="position: fixed; top: 20px; right: 20px; z-index: 1000; background: #7c3aed; color: white; padding: 10px 20px; border-radius: 8px; cursor: pointer;" onclick="window.print()">🖨️ Print Report</div><div style="position: fixed; top: 80px; right: 20px; z-index: 1000; background: #f8fafc; border: 2px solid #e2e8f0; color: #374151; padding: 10px 15px; border-radius: 8px; font-size: 12px; max-width: 200px;">📝 <strong>How to Save as PDF:</strong><br>1. Click Print Report<br>2. Choose Save as PDF<br>3. Click Save</div>';
              document.body.appendChild(printButton);
              
              // Auto-focus window for easy printing
              window.focus();
              
              // Print styles
              const printStyles = document.createElement('style');
              printStyles.innerHTML = '@media print { [onclick] { display: none !important; } body { -webkit-print-color-adjust: exact; } .letterhead { -webkit-print-color-adjust: exact; } .score-card { -webkit-print-color-adjust: exact; } }';
              document.head.appendChild(printStyles);
            };
            
            // Keyboard shortcut for printing
            document.addEventListener('keydown', function(e) {
              if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
                e.preventDefault();
                window.print();
              }
            });
          </script>
        </body>
      </html>
    `;
  }

  // Stress tracking routes
  app.post('/api/stress', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stressData = insertStressLevelSchema.parse({
        ...req.body,
        userId,
      });

      const stressLevel = await storage.createStressLevel(stressData);
      
      // Award points for stress level logging
      try {
        await rewardService.awardActivityPoints(userId, "stress_logged", {
          id: stressLevel.id,
          currentLevel: stressData.level,
          notes: stressData.notes,
        });
      } catch (pointError) {
        console.error("Failed to award points for stress logging:", pointError);
      }
      
      res.json(stressLevel);
    } catch (error) {
      console.error("Stress tracking error:", error);
      res.status(500).json({ message: "Failed to save stress level" });
    }
  });

  app.get('/api/stress', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const days = parseInt(req.query.days as string) || 7;
      
      const stressLevels = await storage.getStressLevelsByUserId(userId, days);
      res.json(stressLevels);
    } catch (error) {
      console.error("Error fetching stress levels:", error);
      res.status(500).json({ message: "Failed to fetch stress levels" });
    }
  });

  // Meditation routes
  app.post('/api/meditation/session', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sessionData = insertMeditationSessionSchema.parse({
        ...req.body,
        userId,
      });

      const session = await storage.createMeditationSession(sessionData);
      
      // Award points for starting meditation
      try {
        await rewardService.awardActivityPoints(userId, "meditation_started", {
          id: session.id,
          type: sessionData.type,
        });
      } catch (pointError) {
        console.error("Failed to award points for meditation start:", pointError);
      }
      
      res.json(session);
    } catch (error) {
      console.error("Meditation session error:", error);
      res.status(500).json({ message: "Failed to create meditation session" });
    }
  });

  app.put('/api/meditation/session/:id', isAuthenticated, async (req: any, res) => {
    try {
      const sessionId = parseInt(req.params.id);
      const updates = req.body;

      if (updates.completed) {
        updates.completedAt = new Date();
      }

      const session = await storage.updateMeditationSession(sessionId, updates);
      
      // Award points for completing meditation
      if (updates.completed) {
        try {
          await rewardService.awardActivityPoints(updates.userId || req.user.claims.sub, "meditation_completed", {
            id: session.id,
            duration: updates.duration || session.duration,
            type: session.type,
          });
        } catch (pointError) {
          console.error("Failed to award points for meditation completion:", pointError);
        }
      }
      
      res.json(session);
    } catch (error) {
      console.error("Meditation session update error:", error);
      res.status(500).json({ message: "Failed to update meditation session" });
    }
  });

  app.get('/api/meditation/sessions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sessions = await storage.getMeditationSessionsByUserId(userId);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching meditation sessions:", error);
      res.status(500).json({ message: "Failed to fetch meditation sessions" });
    }
  });

  // Wearable data routes
  app.post('/api/wearable', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { data } = req.body;

      if (!Array.isArray(data)) {
        return res.status(400).json({ message: "Data must be an array" });
      }

      const results = [];
      for (const item of data) {
        const wearableData = insertWearableDataSchema.parse({
          ...item,
          userId,
        });
        
        const saved = await storage.createWearableData(wearableData);
        results.push(saved);
      }

      res.json(results);
    } catch (error) {
      console.error("Wearable data error:", error);
      res.status(500).json({ message: "Failed to save wearable data" });
    }
  });

  app.get('/api/wearable', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const dataType = req.query.type as string;
      const days = parseInt(req.query.days as string) || 30;
      
      const wearableData = await storage.getWearableDataByUserId(userId, dataType, days);
      res.json(wearableData);
    } catch (error) {
      console.error("Error fetching wearable data:", error);
      res.status(500).json({ message: "Failed to fetch wearable data" });
    }
  });

  // AI Governance API routes
  app.get('/api/ai-governance/dashboard', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'clinician' && user?.role !== 'admin') {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const days = parseInt(req.query.days as string) || 30;
      const dashboard = await aiGovernanceService.getGovernanceDashboard(days);
      res.json(dashboard);
    } catch (error) {
      console.error("Error fetching AI governance dashboard:", error);
      res.status(500).json({ message: "Failed to fetch AI governance dashboard" });
    }
  });

  app.get('/api/ai-governance/pending-reviews', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'clinician' && user?.role !== 'admin') {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const limit = parseInt(req.query.limit as string) || 50;
      const reviews = await aiGovernanceService.getPendingReviews(limit);
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching pending reviews:", error);
      res.status(500).json({ message: "Failed to fetch pending reviews" });
    }
  });

  app.post('/api/ai-governance/review/:decisionId', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'clinician' && user?.role !== 'admin') {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const { decisionId } = req.params;
      const { approved, notes } = req.body;
      
      await aiGovernanceService.submitHumanReview(
        parseInt(decisionId), 
        req.user.claims.sub, 
        approved, 
        notes
      );
      
      res.json({ message: "Review submitted successfully" });
    } catch (error) {
      console.error("Error submitting review:", error);
      res.status(500).json({ message: "Failed to submit review" });
    }
  });

  // Two-Factor Authentication (2FA) routes
  app.post('/api/auth/2fa/enable', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const result = await mfaService.enableTOTP(userId);
      res.json(result);
    } catch (error) {
      console.error("Error enabling 2FA:", error);
      res.status(500).json({ message: "Failed to enable 2FA" });
    }
  });

  app.post('/api/auth/2fa/verify', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { token } = req.body;
      
      const isValid = await mfaService.verifyAndEnableTOTP(userId, token);
      if (isValid) {
        res.json({ success: true, message: "2FA enabled successfully" });
      } else {
        res.status(400).json({ success: false, message: "Invalid verification code" });
      }
    } catch (error) {
      console.error("Error verifying 2FA:", error);
      res.status(500).json({ message: "Failed to verify 2FA" });
    }
  });

  app.post('/api/auth/2fa/login', async (req, res) => {
    try {
      const { userId, token, backupCode } = req.body;
      
      let isValid = false;
      if (token) {
        isValid = await mfaService.verifyTOTP(userId, token);
      } else if (backupCode) {
        isValid = await mfaService.verifyBackupCode(userId, backupCode);
      }
      
      if (isValid) {
        res.json({ success: true, message: "2FA verification successful" });
      } else {
        res.status(400).json({ success: false, message: "Invalid verification code" });
      }
    } catch (error) {
      console.error("Error during 2FA login:", error);
      res.status(500).json({ message: "2FA verification failed" });
    }
  });

  app.delete('/api/auth/2fa/disable', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await mfaService.disable2FA(userId);
      res.json({ message: "2FA disabled successfully" });
    } catch (error) {
      console.error("Error disabling 2FA:", error);
      res.status(500).json({ message: "Failed to disable 2FA" });
    }
  });

  app.get('/api/auth/2fa/status', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const config = await mfaService.get2FAConfig(userId);
      const enabled = await mfaService.is2FAEnabled(userId);
      const backupCodesCount = await mfaService.getRemainingBackupCodes(userId);
      
      res.json({ 
        enabled, 
        config: config ? { ...config, secret: undefined } : null,
        backupCodesCount
      });
    } catch (error) {
      console.error("Error fetching 2FA status:", error);
      res.status(500).json({ message: "Failed to fetch 2FA status" });
    }
  });

  // Accessibility API routes
  app.get('/api/accessibility/preferences', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const preferences = await accessibilityService.getUserPreferences(userId);
      res.json(preferences || accessibilityService.getDefaultPreferences());
    } catch (error) {
      console.error("Error fetching accessibility preferences:", error);
      res.status(500).json({ message: "Failed to fetch accessibility preferences" });
    }
  });

  app.put('/api/accessibility/preferences', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const preferences = await accessibilityService.updatePreferences(userId, req.body);
      res.json(preferences);
    } catch (error) {
      console.error("Error updating accessibility preferences:", error);
      res.status(500).json({ message: "Failed to update accessibility preferences" });
    }
  });

  app.get('/api/accessibility/css', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const preferences = await accessibilityService.getUserPreferences(userId);
      
      if (preferences) {
        const css = accessibilityService.generateAccessibilityCSS(preferences);
        res.setHeader('Content-Type', 'text/css');
        res.send(css);
      } else {
        res.setHeader('Content-Type', 'text/css');
        res.send('/* No accessibility preferences found */');
      }
    } catch (error) {
      console.error("Error generating accessibility CSS:", error);
      res.status(500).json({ message: "Failed to generate accessibility CSS" });
    }
  });

  // Enhanced Wearable Integration routes
  app.post('/api/wearables/oura/connect', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { authCode } = req.body;
      
      const result = await wearableIntegrationsService.connectOuraRing(userId, authCode);
      res.json(result);
    } catch (error) {
      console.error("Error connecting Oura Ring:", error);
      res.status(500).json({ message: "Failed to connect Oura Ring" });
    }
  });

  app.post('/api/wearables/pixel/connect', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { authCode } = req.body;
      
      const result = await wearableIntegrationsService.connectPixelWatch(userId, authCode);
      res.json(result);
    } catch (error) {
      console.error("Error connecting Pixel Watch:", error);
      res.status(500).json({ message: "Failed to connect Pixel Watch" });
    }
  });

  app.get('/api/wearables/insights', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const days = parseInt(req.query.days as string) || 30;
      
      const insights = await wearableIntegrationsService.getWearableInsights(userId, days);
      res.json(insights);
    } catch (error) {
      console.error("Error fetching wearable insights:", error);
      res.status(500).json({ message: "Failed to fetch wearable insights" });
    }
  });

  app.get('/api/wearables/data/enhanced', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { deviceType, dataType, days } = req.query;
      
      const data = await wearableIntegrationsService.getUserWearableData(
        userId,
        deviceType as string,
        dataType as string,
        parseInt(days as string) || 7
      );
      
      res.json(data);
    } catch (error) {
      console.error("Error fetching enhanced wearable data:", error);
      res.status(500).json({ message: "Failed to fetch enhanced wearable data" });
    }
  });

  // Clinician dashboard routes
  app.get('/api/clinician/risk-alerts', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'clinician' && user?.role !== 'admin') {
        return res.status(403).json({ message: "Access denied" });
      }

      const riskAlerts = await storage.getHighRiskAssessments();
      res.json(riskAlerts);
    } catch (error) {
      console.error("Error fetching risk alerts:", error);
      res.status(500).json({ message: "Failed to fetch risk alerts" });
    }
  });

  app.get('/api/clinician/patient/:userId', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'clinician' && user?.role !== 'admin') {
        return res.status(403).json({ message: "Access denied" });
      }

      const { userId } = req.params;
      const patient = await storage.getUser(userId);
      const assessments = await storage.getAssessmentsByUserId(userId);
      const riskAssessments = await storage.getRiskAssessmentsByUserId(userId);
      const recentMessages = await storage.getChatMessagesByUserId(userId, 10);

      res.json({
        patient,
        assessments,
        riskAssessments,
        recentMessages,
      });
    } catch (error) {
      console.error("Error fetching patient data:", error);
      res.status(500).json({ message: "Failed to fetch patient data" });
    }
  });

  // ==================== STRIPE PAYMENT ROUTES ====================
  
  // Get subscription status
  app.get('/api/subscription/status', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const status = await StripeService.getSubscriptionStatus(userId);
      res.json(status);
    } catch (error) {
      console.error("Error getting subscription status:", error);
      res.status(500).json({ message: "Failed to get subscription status" });
    }
  });

  // Create premium subscription
  app.post('/api/subscription/create', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { priceId } = req.body;
      
      const subscription = await StripeService.createPremiumSubscription(userId, priceId);
      res.json(subscription);
    } catch (error) {
      console.error("Error creating subscription:", error);
      res.status(500).json({ message: "Failed to create subscription" });
    }
  });

  // Cancel subscription
  app.post('/api/subscription/cancel', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const success = await StripeService.cancelSubscription(userId);
      res.json({ success });
    } catch (error) {
      console.error("Error cancelling subscription:", error);
      res.status(500).json({ message: "Failed to cancel subscription" });
    }
  });

  // Get pricing plans
  app.get('/api/pricing', async (req, res) => {
    try {
      const plans = await StripeService.getPricingPlans();
      res.json(plans);
    } catch (error) {
      console.error("Error getting pricing plans:", error);
      res.status(500).json({ message: "Failed to get pricing plans" });
    }
  });

  // Create billing portal session
  app.post('/api/billing-portal', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { returnUrl } = req.body;
      
      const portalUrl = await StripeService.createBillingPortalSession(userId, returnUrl);
      res.json({ url: portalUrl });
    } catch (error) {
      console.error("Error creating billing portal:", error);
      res.status(500).json({ message: "Failed to create billing portal" });
    }
  });

  // Verify payment completion
  app.post('/api/verify-payment', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { clientSecret, subscriptionId } = req.body;
      
      // For now, simulate payment verification
      // In production, you'd verify with Stripe
      const user = await storage.getUser(userId);
      if (user?.stripeSubscriptionId === subscriptionId) {
        res.json({ success: true, verified: true });
      } else {
        res.status(400).json({ success: false, message: "Payment verification failed" });
      }
    } catch (error) {
      console.error("Error verifying payment:", error);
      res.status(500).json({ success: false, message: "Failed to verify payment" });
    }
  });

  // Stripe webhooks endpoint (public, no auth)
  app.post('/api/webhooks/stripe', async (req, res) => {
    const signature = req.headers['stripe-signature'] as string;
    const body = req.body;

    try {
      await StripeService.handleWebhook(body, signature);
      res.json({ received: true });
    } catch (error) {
      console.error("Webhook error:", error);
      res.status(400).json({ error: "Webhook handler failed" });
    }
  });

  // Gamification API endpoints
  app.get('/api/gamification/status', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const status = await rewardService.getUserGamificationStatus(userId);
      res.json(status);
    } catch (error) {
      console.error('Error fetching gamification status:', error);
      res.status(500).json({ message: 'Failed to fetch gamification status' });
    }
  });

  app.post('/api/gamification/award-points', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { activityType, activityData } = req.body;
      
      const success = await rewardService.awardActivityPoints(userId, activityType, activityData);
      if (success) {
        await rewardService.checkStreakBonus(userId);
        res.json({ success: true, message: 'Points awarded successfully' });
      } else {
        res.json({ success: false, message: 'No points awarded' });
      }
    } catch (error) {
      console.error('Error awarding points:', error);
      res.status(500).json({ message: 'Failed to award points' });
    }
  });

  app.get('/api/gamification/badges', isAuthenticated, async (req: any, res) => {
    try {
      const badges = await storage.getAllBadges();
      res.json(badges);
    } catch (error) {
      console.error('Error fetching badges:', error);
      res.status(500).json({ message: 'Failed to fetch badges' });
    }
  });

  app.get('/api/gamification/levels', isAuthenticated, async (req: any, res) => {
    try {
      const levels = await storage.getRewardLevels();
      res.json(levels);
    } catch (error) {
      console.error('Error fetching reward levels:', error);
      res.status(500).json({ message: 'Failed to fetch reward levels' });
    }
  });

  app.get('/api/gamification/leaderboard', isAuthenticated, async (req: any, res) => {
    try {
      // TODO: Implement leaderboard when user privacy settings allow
      res.json({ message: 'Leaderboard coming soon' });
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
      res.status(500).json({ message: 'Failed to fetch leaderboard' });
    }
  });

  // Referral system routes
  app.post('/api/referrals/generate', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const referralCode = await rewardService.generateReferralCode(userId);
      res.json({ referralCode });
    } catch (error) {
      console.error('Error generating referral code:', error);
      res.status(500).json({ message: 'Failed to generate referral code' });
    }
  });

  app.get('/api/referrals/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await rewardService.getReferralStats(userId);
      res.json(stats);
    } catch (error) {
      console.error('Error fetching referral stats:', error);
      res.status(500).json({ message: 'Failed to fetch referral stats' });
    }
  });

  app.post('/api/referrals/process-signup', async (req, res) => {
    try {
      const { referralCode, newUserId, email } = req.body;
      
      if (!referralCode || !newUserId || !email) {
        return res.status(400).json({ message: 'Missing required fields' });
      }

      await rewardService.processReferralSignup(referralCode, newUserId, email);
      res.json({ message: 'Referral signup processed successfully' });
    } catch (error) {
      console.error('Error processing referral signup:', error);
      res.status(500).json({ message: 'Failed to process referral signup' });
    }
  });

  app.post('/api/referrals/process-premium-conversion', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await rewardService.processReferralPremiumConversion(userId);
      res.json({ message: 'Premium conversion processed successfully' });
    } catch (error) {
      console.error('Error processing premium conversion:', error);
      res.status(500).json({ message: 'Failed to process premium conversion' });
    }
  });

  app.get('/api/referrals/premium-access', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const hasAccess = await rewardService.hasActivePremiumAccess(userId);
      const unlocks = await rewardService.getUserActivePremiumUnlocks(userId);
      
      res.json({ 
        hasAccess,
        activeUnlocks: unlocks,
        isPermanent: false // Will be true if user has paid subscription
      });
    } catch (error) {
      console.error('Error checking premium access:', error);
      res.status(500).json({ message: 'Failed to check premium access' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
