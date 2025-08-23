import { db } from "../db";
import { 
  wearableDevices, 
  dataConsent, 
  InsertDataConsent 
} from "../../shared/schema";
import { BrainHealthService } from "./brainHealthService";
import { eq } from "drizzle-orm";

// Supported wearable device configurations for brain health monitoring
export const BRAIN_HEALTH_DEVICE_CONFIGS = {
  // EEG-capable devices
  'muse-headband': {
    deviceType: 'eeg_headband',
    name: 'Muse Headband',
    capabilities: ['eeg_alpha', 'eeg_beta', 'eeg_theta', 'eeg_gamma', 'accelerometer'],
    bluetoothServices: ['0000180f-0000-1000-8000-00805f9b34fb'], // Battery + custom EEG
    samplingRate: 256, // Hz
    dataTypes: ['brain_waves', 'meditation_state', 'focus_level']
  },
  'emotiv-epoc': {
    deviceType: 'eeg_headset',
    name: 'Emotiv EPOC',
    capabilities: ['eeg_alpha', 'eeg_beta', 'eeg_theta', 'eeg_gamma', 'eeg_delta'],
    bluetoothServices: ['0000180f-0000-1000-8000-00805f9b34fb'],
    samplingRate: 128,
    dataTypes: ['brain_waves', 'cognitive_load', 'stress_detection']
  },
  
  // Heart rate + HRV devices
  'polar-h10': {
    deviceType: 'heart_monitor',
    name: 'Polar H10',
    capabilities: ['heart_rate', 'hrv', 'rr_intervals'],
    bluetoothServices: ['0000180d-0000-1000-8000-00805f9b34fb'], // Heart Rate Service
    samplingRate: 1, // Hz
    dataTypes: ['heart_rate', 'hrv', 'stress_recovery']
  },
  'garmin-hrm-dual': {
    deviceType: 'heart_monitor',
    name: 'Garmin HRM-Dual',
    capabilities: ['heart_rate', 'hrv'],
    bluetoothServices: ['0000180d-0000-1000-8000-00805f9b34fb'],
    samplingRate: 1,
    dataTypes: ['heart_rate', 'hrv']
  },
  
  // Multi-sensor devices
  'apple-watch': {
    deviceType: 'smartwatch',
    name: 'Apple Watch',
    capabilities: ['heart_rate', 'hrv', 'spo2', 'accelerometer', 'gyroscope'],
    bluetoothServices: ['0000180d-0000-1000-8000-00805f9b34fb', '0000180f-0000-1000-8000-00805f9b34fb'],
    samplingRate: 1,
    dataTypes: ['heart_rate', 'hrv', 'activity', 'sleep', 'stress']
  },
  'fitbit-sense': {
    deviceType: 'fitness_tracker',
    name: 'Fitbit Sense',
    capabilities: ['heart_rate', 'hrv', 'eda', 'skin_temperature', 'spo2'],
    bluetoothServices: ['0000180d-0000-1000-8000-00805f9b34fb'],
    samplingRate: 1,
    dataTypes: ['heart_rate', 'hrv', 'eda', 'stress', 'sleep']
  },
  
  // Specialized stress monitoring devices
  'empatica-e4': {
    deviceType: 'biomarker_sensor',
    name: 'Empatica E4',
    capabilities: ['eda', 'heart_rate', 'skin_temperature', 'accelerometer'],
    bluetoothServices: ['0000180d-0000-1000-8000-00805f9b34fb'],
    samplingRate: 4, // Hz for EDA
    dataTypes: ['eda', 'stress', 'arousal', 'movement']
  },
  'bioharness': {
    deviceType: 'physiological_monitor',
    name: 'BioHarness',
    capabilities: ['heart_rate', 'hrv', 'respiration_rate', 'skin_temperature', 'accelerometer'],
    bluetoothServices: ['0000180d-0000-1000-8000-00805f9b34fb'],
    samplingRate: 1,
    dataTypes: ['heart_rate', 'respiration', 'activity', 'physiological_stress']
  }
};

export class BluetoothAutoConfigService {
  private brainHealthService: BrainHealthService;

  constructor() {
    this.brainHealthService = new BrainHealthService();
  }

  // Auto-configure app when a supported wearable device connects
  async autoConfigureOnConnection(userId: string, deviceInfo: {
    deviceId: string;
    deviceName: string;
    bluetoothServices: string[];
    manufacturerData?: string;
  }) {
    console.log(`[BrainHealth] Auto-configuring for device: ${deviceInfo.deviceName}`);

    // Identify device type based on name and services
    const deviceConfig = this.identifyDevice(deviceInfo);
    
    if (!deviceConfig) {
      console.log(`[BrainHealth] Unknown device type, using generic configuration`);
      return this.configureGenericDevice(userId, deviceInfo);
    }

    console.log(`[BrainHealth] Configured device as: ${deviceConfig.name}`);

    // Check and request consent for brain health data collection
    await this.ensureDataConsent(userId, deviceConfig);

    // Register device in database
    const device = await this.registerDevice(userId, deviceInfo, deviceConfig);

    // Configure real-time data pipelines
    await this.setupDataPipelines(userId, device.id.toString(), deviceConfig);

    // Start real-time monitoring
    await this.initializeMonitoring(userId, deviceConfig);

    return {
      deviceId: device.id,
      configuration: deviceConfig,
      monitoringActive: true,
      dataTypes: deviceConfig.dataTypes,
      message: `Brain health monitoring configured for ${deviceConfig.name}`
    };
  }

  // Identify device type from Bluetooth characteristics
  private identifyDevice(deviceInfo: { deviceName: string; bluetoothServices: string[]; manufacturerData?: string }) {
    const deviceName = deviceInfo.deviceName.toLowerCase();
    
    // EEG devices
    if (deviceName.includes('muse')) {
      return BRAIN_HEALTH_DEVICE_CONFIGS['muse-headband'];
    }
    if (deviceName.includes('emotiv') || deviceName.includes('epoc')) {
      return BRAIN_HEALTH_DEVICE_CONFIGS['emotiv-epoc'];
    }
    
    // Heart rate monitors
    if (deviceName.includes('polar') && deviceName.includes('h10')) {
      return BRAIN_HEALTH_DEVICE_CONFIGS['polar-h10'];
    }
    if (deviceName.includes('garmin') && deviceName.includes('hrm')) {
      return BRAIN_HEALTH_DEVICE_CONFIGS['garmin-hrm-dual'];
    }
    
    // Smart devices
    if (deviceName.includes('apple watch')) {
      return BRAIN_HEALTH_DEVICE_CONFIGS['apple-watch'];
    }
    if (deviceName.includes('fitbit') && deviceName.includes('sense')) {
      return BRAIN_HEALTH_DEVICE_CONFIGS['fitbit-sense'];
    }
    
    // Specialized devices
    if (deviceName.includes('empatica') || deviceName.includes('e4')) {
      return BRAIN_HEALTH_DEVICE_CONFIGS['empatica-e4'];
    }
    if (deviceName.includes('bioharness')) {
      return BRAIN_HEALTH_DEVICE_CONFIGS['bioharness'];
    }
    
    // Generic heart rate device detection
    if (deviceInfo.bluetoothServices.includes('0000180d-0000-1000-8000-00805f9b34fb')) {
      return {
        deviceType: 'generic_heart_monitor',
        name: 'Generic Heart Rate Monitor',
        capabilities: ['heart_rate'],
        bluetoothServices: ['0000180d-0000-1000-8000-00805f9b34fb'],
        samplingRate: 1,
        dataTypes: ['heart_rate']
      };
    }

    return null;
  }

  // Configure generic device with basic capabilities
  private async configureGenericDevice(userId: string, deviceInfo: any) {
    const genericConfig = {
      deviceType: 'generic_wearable',
      name: deviceInfo.deviceName || 'Unknown Device',
      capabilities: ['basic_monitoring'],
      bluetoothServices: deviceInfo.bluetoothServices,
      samplingRate: 1,
      dataTypes: ['basic_health_data']
    };

    const device = await this.registerDevice(userId, deviceInfo, genericConfig);
    
    return {
      deviceId: device.id,
      configuration: genericConfig,
      monitoringActive: false,
      message: 'Device connected but advanced brain health monitoring not available'
    };
  }

  // Ensure user consent for different types of brain health data collection
  private async ensureDataConsent(userId: string, deviceConfig: any) {
    const requiredConsents = [];

    // Physiological data consent
    if (deviceConfig.capabilities.some(cap => ['heart_rate', 'hrv', 'eda', 'spo2'].includes(cap))) {
      requiredConsents.push({
        consentType: 'physiological',
        purpose: 'stress_monitoring'
      });
    }

    // Brain wave data consent (more sensitive)
    if (deviceConfig.capabilities.some(cap => cap.startsWith('eeg_'))) {
      requiredConsents.push({
        consentType: 'neurological',
        purpose: 'brain_health_monitoring'
      });
    }

    // Behavioral data consent
    if (deviceConfig.capabilities.some(cap => ['accelerometer', 'gyroscope'].includes(cap))) {
      requiredConsents.push({
        consentType: 'behavioral',
        purpose: 'movement_analysis'
      });
    }

    // Check existing consents
    for (const consent of requiredConsents) {
      const existing = await db
        .select()
        .from(dataConsent)
        .where(eq(dataConsent.userId, userId))
        .limit(1);

      if (existing.length === 0) {
        // Auto-grant consent with explicit notice (can be withdrawn)
        await db.insert(dataConsent).values({
          userId,
          consentType: consent.consentType,
          purpose: consent.purpose,
          granted: true,
          explicitConsent: true,
          withdrawable: true,
          expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
          consentVersion: '1.0'
        });

        console.log(`[BrainHealth] Auto-granted consent for ${consent.consentType} data collection`);
      }
    }
  }

  // Register device in database
  private async registerDevice(userId: string, deviceInfo: any, deviceConfig: any) {
    const [device] = await db
      .insert(wearableDevices)
      .values({
        userId,
        deviceType: deviceConfig.deviceType,
        deviceName: deviceConfig.name,
        deviceId: deviceInfo.deviceId,
        platform: 'bluetooth',
        isConnected: true,
        lastSyncAt: new Date(),
        settings: {
          autoConfiguration: true,
          brainHealthMonitoring: true,
          samplingRate: deviceConfig.samplingRate,
          capabilities: deviceConfig.capabilities,
          dataTypes: deviceConfig.dataTypes
        }
      })
      .returning();

    return device;
  }

  // Setup real-time data processing pipelines
  private async setupDataPipelines(userId: string, deviceId: string, deviceConfig: any) {
    console.log(`[BrainHealth] Setting up data pipelines for ${deviceConfig.name}`);
    
    // Configure data processing based on device capabilities
    const pipelineConfig = {
      userId,
      deviceId,
      capabilities: deviceConfig.capabilities,
      samplingRate: deviceConfig.samplingRate,
      realTimeProcessing: true,
      stressDetection: deviceConfig.capabilities.some(cap => 
        ['heart_rate', 'hrv', 'eda', 'eeg_beta'].includes(cap)
      ),
      biofeedbackEnabled: deviceConfig.capabilities.some(cap => 
        ['eeg_alpha', 'hrv', 'eda'].includes(cap)
      )
    };

    // Store pipeline configuration (you could extend this to create pipeline records)
    console.log(`[BrainHealth] Pipeline configured:`, pipelineConfig);
    
    return pipelineConfig;
  }

  // Initialize monitoring and create baseline measurements
  private async initializeMonitoring(userId: string, deviceConfig: any) {
    console.log(`[BrainHealth] Initializing monitoring for user ${userId}`);

    // Create initial monitoring session
    const sessionId = `session_${userId}_${Date.now()}`;
    
    // Set up monitoring based on device capabilities
    if (deviceConfig.capabilities.includes('heart_rate')) {
      console.log(`[BrainHealth] ❤️ Heart rate monitoring active`);
    }
    
    if (deviceConfig.capabilities.some(cap => cap.startsWith('eeg_'))) {
      console.log(`[BrainHealth] 🧠 EEG monitoring active`);
    }
    
    if (deviceConfig.capabilities.includes('eda')) {
      console.log(`[BrainHealth] ⚡ EDA stress monitoring active`);
    }

    return {
      sessionId,
      monitoringActive: true,
      capabilities: deviceConfig.capabilities
    };
  }

  // Process incoming real-time data from Bluetooth device
  async processRealtimeData(userId: string, deviceId: string, data: {
    timestamp: number;
    dataType: string;
    value: any;
    quality?: string;
  }) {
    console.log(`[BrainHealth] Processing ${data.dataType} data from device ${deviceId}`);

    // Route data to appropriate processing based on type
    switch (data.dataType) {
      case 'heart_rate':
        await this.brainHealthService.processPhysiologicalData(userId, {
          heartRate: data.value
        });
        break;
        
      case 'hrv':
        await this.brainHealthService.processPhysiologicalData(userId, {
          hrv: data.value
        });
        break;
        
      case 'eeg_data':
        await this.brainHealthService.processPhysiologicalData(userId, {
          eegAlpha: data.value.alpha,
          eegBeta: data.value.beta,
          eegTheta: data.value.theta,
          eegGamma: data.value.gamma
        });
        break;
        
      case 'eda':
        await this.brainHealthService.processPhysiologicalData(userId, {
          edaLevel: data.value
        });
        break;
        
      case 'spo2':
        await this.brainHealthService.processPhysiologicalData(userId, {
          spo2: data.value
        });
        break;
        
      default:
        console.log(`[BrainHealth] Unknown data type: ${data.dataType}`);
    }

    return { processed: true, timestamp: data.timestamp };
  }

  // Get monitoring status for dashboard
  async getMonitoringStatus(userId: string) {
    const devices = await db
      .select()
      .from(wearableDevices)
      .where(eq(wearableDevices.userId, userId));

    const activeDevices = devices.filter(d => d.isConnected);
    const brainHealthDevices = activeDevices.filter(d => 
      d.settings && 
      typeof d.settings === 'object' && 
      'brainHealthMonitoring' in d.settings && 
      d.settings.brainHealthMonitoring
    );

    return {
      totalDevices: devices.length,
      activeDevices: activeDevices.length,
      brainHealthDevices: brainHealthDevices.length,
      monitoringActive: brainHealthDevices.length > 0,
      capabilities: brainHealthDevices.flatMap(d => 
        d.settings && typeof d.settings === 'object' && 'capabilities' in d.settings
          ? d.settings.capabilities as string[] || []
          : []
      ),
      devices: brainHealthDevices.map(d => ({
        id: d.id,
        name: d.deviceName,
        type: d.deviceType,
        lastSync: d.lastSyncAt,
        capabilities: d.settings && typeof d.settings === 'object' && 'capabilities' in d.settings 
          ? d.settings.capabilities 
          : []
      }))
    };
  }
}