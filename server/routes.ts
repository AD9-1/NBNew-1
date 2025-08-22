import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { authRateLimit } from "./middleware/security";
import { csrfProtection, generateCSRFToken, provideCSRFToken } from "./middleware/csrf";
import { generateChatResponse, analyzeSentiment } from "./services/openai";
import { assessRisk } from "./services/riskAssessment";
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
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Fallback landing page for when React fails to load
  app.get('/simple', (req, res) => {
    res.send(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>NeuroBridge - Mental Health Support Platform</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { 
            font-family: 'Inter', sans-serif; 
            background: linear-gradient(135deg, #f0fdfa 0%, #dbeafe 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
          }
          .container { 
            max-width: 1000px;
            text-align: center;
            background: white;
            padding: 60px 40px;
            border-radius: 20px;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
          }
          .header { margin-bottom: 50px; }
          .logo { display: flex; align-items: center; justify-content: center; gap: 15px; margin-bottom: 25px; }
          .logo i { color: #0f766e; font-size: 50px; }
          h1 { color: #1f2937; font-size: 3.5rem; font-weight: 700; }
          .subtitle { color: #6b7280; font-size: 1.3rem; margin-bottom: 40px; max-width: 600px; margin-left: auto; margin-right: auto; }
          .features { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 30px; margin-bottom: 50px; }
          .feature { 
            background: #f8fafc;
            padding: 30px;
            border-radius: 15px;
            border: 2px solid rgba(15, 118, 110, 0.1);
            transition: transform 0.2s;
          }
          .feature:hover { transform: translateY(-5px); }
          .feature-icon { color: #0f766e; font-size: 24px; margin-bottom: 15px; }
          .feature h3 { color: #1f2937; font-size: 1.2rem; font-weight: 600; margin-bottom: 10px; }
          .feature p { color: #6b7280; line-height: 1.6; }
          .languages { 
            background: white;
            padding: 30px;
            border-radius: 15px;
            margin-bottom: 40px;
            border: 2px solid rgba(15, 118, 110, 0.1);
          }
          .languages h2 { color: #1f2937; font-size: 1.8rem; margin-bottom: 20px; }
          .languages p { color: #6b7280; margin-bottom: 25px; max-width: 700px; margin-left: auto; margin-right: auto; }
          .lang-badges { display: flex; justify-content: center; gap: 20px; flex-wrap: wrap; margin-bottom: 30px; }
          .lang-badge { 
            background: #e0f2fe;
            padding: 12px 20px;
            border-radius: 25px;
            font-weight: 500;
            color: #0f766e;
            display: flex;
            align-items: center;
            gap: 8px;
          }
          .login-btn { 
            background: #0f766e;
            color: white;
            padding: 18px 40px;
            border: none;
            border-radius: 12px;
            font-size: 1.2rem;
            font-weight: 600;
            cursor: pointer;
            text-decoration: none;
            display: inline-block;
            transition: all 0.2s;
            margin-bottom: 15px;
          }
          .login-btn:hover { background: #115e59; transform: translateY(-2px); }
          .security-note { color: #9ca3af; font-size: 0.9rem; }
          .crisis { 
            background: #fef2f2;
            border: 2px solid #fecaca;
            padding: 30px;
            border-radius: 15px;
            margin-top: 40px;
          }
          .crisis h3 { color: #dc2626; margin-bottom: 15px; display: flex; align-items: center; justify-content: center; gap: 10px; }
          .crisis p { color: #7f1d1d; margin-bottom: 20px; }
          .crisis-buttons { display: flex; justify-content: center; gap: 15px; flex-wrap: wrap; }
          .crisis-btn { 
            background: white;
            color: #dc2626;
            border: 2px solid #dc2626;
            padding: 10px 20px;
            border-radius: 8px;
            text-decoration: none;
            font-weight: 500;
            transition: all 0.2s;
          }
          .crisis-btn:hover { background: #dc2626; color: white; }
          @media (max-width: 768px) {
            .container { padding: 40px 20px; }
            h1 { font-size: 2.5rem; }
            .features { grid-template-columns: 1fr; }
            .lang-badges { flex-direction: column; align-items: center; }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">
              <i class="fas fa-brain"></i>
              <h1>NeuroBridge</h1>
            </div>
            <p class="subtitle">Mental Health Support Platform for Youth, Veterans, and Indigenous Communities</p>
          </div>

          <div class="features">
            <div class="feature">
              <div class="feature-icon"><i class="fas fa-comments"></i></div>
              <h3>AI Chat Support</h3>
              <p>Multilingual AI companion providing 24/7 emotional support and guidance</p>
            </div>
            <div class="feature">
              <div class="feature-icon"><i class="fas fa-clipboard-list"></i></div>
              <h3>Mental Health Assessments</h3>
              <p>Standardized screening tools including PHQ-9, GAD-7, and PC-PTSD-5</p>
            </div>
            <div class="feature">
              <div class="feature-icon"><i class="fas fa-chart-line"></i></div>
              <h3>Progress Tracking</h3>
              <p>Visual stress tracking and meditation progress with wearable integration</p>
            </div>
          </div>

          <div class="languages">
            <h2>Culturally Informed Mental Health Care</h2>
            <p>Our platform provides privacy-first, consent-driven mental health support with specialized resources for youth, veterans, and Indigenous communities. Access multilingual support, evidence-based assessments, and guided meditation tailored to your cultural background and needs.</p>
            
            <div class="lang-badges">
              <div class="lang-badge">
                <span>🇺🇸</span>
                <span>English</span>
              </div>
              <div class="lang-badge">
                <span>🇫🇷</span>
                <span>Français</span>
              </div>
              <div class="lang-badge">
                <span>🏔️</span>
                <span>Inuktitut</span>
              </div>
            </div>
          </div>

          <div>
            <a href="/api/login" class="login-btn">Get Started - Sign In</a>
            <div class="security-note">Secure authentication powered by privacy-first technology</div>
          </div>

          <div class="crisis">
            <h3>
              <i class="fas fa-phone"></i>
              Crisis Support
            </h3>
            <p>If you're experiencing a mental health emergency, please reach out immediately:</p>
            <div class="crisis-buttons">
              <a href="tel:988" class="crisis-btn">📞 Call 988</a>
              <a href="sms:741741" class="crisis-btn">💬 Text HOME to 741741</a>
            </div>
          </div>
        </div>
      </body>
      </html>
    `);
  });

  // Auth middleware
  await setupAuth(app);

  // Apply security middleware only in production
  if (process.env.NODE_ENV === 'production') {
    app.use('/api/login', authRateLimit);
    app.use('/api/auth/login', authRateLimit);
    app.use(generateCSRFToken);
    app.use('/api/', (req, res, next) => {
      if (req.method === 'GET' || req.path.includes('/auth/') || req.path.includes('/health')) {
        return next();
      }
      return csrfProtection(req, res, next);
    });
  }

  // CSRF token endpoint
  app.get('/api/csrf-token', provideCSRFToken);

  // Auth routes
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

      // Generate AI response
      const aiResponse = await generateChatResponse(message, chatHistory, language);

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
      switch (assessmentData.type.toLowerCase()) {
        case 'phq-9':
          result = scorePHQ9(assessmentData.responses as Record<string, number>);
          break;
        case 'gad-7':
          result = scoreGAD7(assessmentData.responses as Record<string, number>);
          break;
        case 'pc-ptsd-5':
          result = scorePCPTSD5(assessmentData.responses as Record<string, number>);
          break;
        case 'bdi-ii':
          result = scoreBDI2(assessmentData.responses as Record<string, number>);
          break;
        default:
          return res.status(400).json({ message: "Invalid assessment type" });
      }

      // Save assessment
      const assessment = await storage.createAssessment({
        ...assessmentData,
        score: result.score,
        riskLevel: result.riskLevel,
      });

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

  // Stress tracking routes
  app.post('/api/stress', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stressData = insertStressLevelSchema.parse({
        ...req.body,
        userId,
      });

      const stressLevel = await storage.createStressLevel(stressData);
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

  const httpServer = createServer(app);
  return httpServer;
}
