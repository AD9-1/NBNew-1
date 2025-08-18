import type { Express } from "express";
import { wearableIntegration, DEVICE_TYPES } from "../services/wearableIntegration";
import { isAuthenticated } from "../replitAuth";

export function registerWearableRoutes(app: Express) {
  
  // Get supported wearable devices
  app.get("/api/wearable/devices/supported", isAuthenticated, async (req, res) => {
    try {
      const supportedDevices = wearableIntegration.getSupportedDevices();
      res.json(supportedDevices);
    } catch (error) {
      console.error("Error fetching supported devices:", error);
      res.status(500).json({ message: "Failed to fetch supported devices" });
    }
  });

  // Get user's connected devices
  app.get("/api/wearable/devices", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const devices = await wearableIntegration.getUserDevices(userId);
      
      // Don't return sensitive tokens in the response
      const safeDevices = devices.map(device => ({
        ...device,
        accessToken: undefined,
        refreshToken: undefined,
      }));
      
      res.json(safeDevices);
    } catch (error) {
      console.error("Error fetching user devices:", error);
      res.status(500).json({ message: "Failed to fetch connected devices" });
    }
  });

  // Generate OAuth URL for device connection
  app.post("/api/wearable/connect/:deviceType", isAuthenticated, async (req: any, res) => {
    try {
      const { deviceType } = req.params;
      const userId = req.user.claims.sub;
      
      if (!Object.values(DEVICE_TYPES).includes(deviceType)) {
        return res.status(400).json({ message: "Unsupported device type" });
      }

      const redirectUri = `${req.protocol}://${req.get('host')}/api/wearable/callback/${deviceType}`;
      const authUrl = wearableIntegration.generateAuthUrl(deviceType, userId, redirectUri);
      
      res.json({ authUrl });
    } catch (error) {
      console.error("Error generating auth URL:", error);
      res.status(500).json({ message: "Failed to generate authentication URL" });
    }
  });

  // Handle OAuth callback from wearable devices
  app.get("/api/wearable/callback/:deviceType", async (req, res) => {
    try {
      const { deviceType } = req.params;
      const { code, state } = req.query;

      if (!code || !state) {
        return res.status(400).json({ message: "Missing authorization code or state" });
      }

      // Parse state to get user ID
      const [userId, device, timestamp] = (state as string).split(':');
      
      // Verify timestamp is recent (within 10 minutes)
      const stateTime = parseInt(timestamp);
      const currentTime = Date.now();
      if (currentTime - stateTime > 10 * 60 * 1000) {
        return res.status(400).json({ message: "Authorization request expired" });
      }

      // In a real implementation, you would exchange the code for access/refresh tokens
      // For now, we'll create a mock device connection
      const mockDevice = await wearableIntegration.connectDevice(userId, {
        userId,
        deviceType,
        deviceName: `My ${deviceType.replace('_', ' ').toUpperCase()}`,
        accessToken: `mock_access_token_${Date.now()}`,
        refreshToken: `mock_refresh_token_${Date.now()}`,
        tokenExpiry: new Date(Date.now() + 3600 * 1000), // 1 hour
        isActive: true,
        syncStatus: 'connected',
        permissionsGranted: ['heart_rate', 'steps', 'sleep'],
      });

      // Generate some mock data for demonstration
      await wearableIntegration.generateMockData(userId, deviceType);

      res.redirect(`/?connected=${deviceType}&device=${mockDevice.id}`);
    } catch (error) {
      console.error("Error handling OAuth callback:", error);
      res.status(500).json({ message: "Failed to connect device" });
    }
  });

  // Disconnect a wearable device
  app.delete("/api/wearable/devices/:deviceId", isAuthenticated, async (req: any, res) => {
    try {
      const { deviceId } = req.params;
      const userId = req.user.claims.sub;

      await wearableIntegration.updateDeviceStatus(
        parseInt(deviceId),
        'disconnected'
      );

      res.json({ message: "Device disconnected successfully" });
    } catch (error) {
      console.error("Error disconnecting device:", error);
      res.status(500).json({ message: "Failed to disconnect device" });
    }
  });

  // Trigger manual sync for a device
  app.post("/api/wearable/devices/:deviceId/sync", isAuthenticated, async (req: any, res) => {
    try {
      const { deviceId } = req.params;
      const { syncType = 'all' } = req.body;
      const userId = req.user.claims.sub;

      await wearableIntegration.startDataSync(parseInt(deviceId), userId, syncType);
      
      // In a real implementation, this would trigger background sync jobs
      // For now, we'll just update the last sync timestamp
      await wearableIntegration.updateDeviceStatus(parseInt(deviceId), 'syncing');
      
      setTimeout(async () => {
        await wearableIntegration.updateDeviceStatus(parseInt(deviceId), 'connected');
      }, 2000);

      res.json({ message: "Sync initiated successfully" });
    } catch (error) {
      console.error("Error initiating sync:", error);
      res.status(500).json({ message: "Failed to initiate sync" });
    }
  });

  // Get wearable data for stress correlation
  app.get("/api/wearable/stress-data", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { days = 7 } = req.query;

      // This would fetch actual wearable data and correlate with stress levels
      // For now, return mock correlation data
      const mockData = {
        correlations: {
          heartRate: 0.75,
          heartRateVariability: -0.68,
          sleepQuality: -0.82,
          activityLevel: -0.45,
        },
        trends: [
          { date: '2025-01-12', avgStress: 6.2, avgHeartRate: 82, sleepHours: 6.5 },
          { date: '2025-01-13', avgStress: 5.8, avgHeartRate: 78, sleepHours: 7.2 },
          { date: '2025-01-14', avgStress: 7.1, avgHeartRate: 89, sleepHours: 5.8 },
          { date: '2025-01-15', avgStress: 4.9, avgHeartRate: 75, sleepHours: 8.1 },
          { date: '2025-01-16', avgStress: 6.8, avgHeartRate: 85, sleepHours: 6.9 },
          { date: '2025-01-17', avgStress: 5.3, avgHeartRate: 79, sleepHours: 7.5 },
          { date: '2025-01-18', avgStress: 6.0, avgHeartRate: 81, sleepHours: 7.0 },
        ],
        recommendations: [
          "Your heart rate variability suggests improved stress management through meditation",
          "Sleep quality shows strong negative correlation with stress levels",
          "Consider increasing physical activity to reduce stress",
        ],
      };

      res.json(mockData);
    } catch (error) {
      console.error("Error fetching stress correlation data:", error);
      res.status(500).json({ message: "Failed to fetch stress correlation data" });
    }
  });

  // Generate mock data for testing (development only)
  if (process.env.NODE_ENV === 'development') {
    app.post("/api/wearable/mock-data/:deviceType", isAuthenticated, async (req: any, res) => {
      try {
        const { deviceType } = req.params;
        const userId = req.user.claims.sub;

        if (!Object.values(DEVICE_TYPES).includes(deviceType)) {
          return res.status(400).json({ message: "Unsupported device type" });
        }

        await wearableIntegration.generateMockData(userId, deviceType);
        
        res.json({ message: "Mock data generated successfully" });
      } catch (error) {
        console.error("Error generating mock data:", error);
        res.status(500).json({ message: "Failed to generate mock data" });
      }
    });
  }
}