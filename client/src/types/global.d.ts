// Global type definitions for NeuroBridge
interface Window {
  // Tab management
  showTab: (tabName: string) => void;
  
  // Brain health functions
  refreshMonitoringStatus: () => Promise<void>;
  loadStressDashboard: () => Promise<void>;
  connectEEGDevice: () => Promise<void>;
  connectStressSensor: () => Promise<void>;
  connectHRVMonitor: () => Promise<void>;
  
  // Chat functions
  sendMessage: () => void;
  
  // Device connections
  checkBluetoothSupport: () => void;
  scanBluetoothDevices: () => void;
  connectBluetoothHeartRate: () => void;
  connectBluetoothFitness: () => void;
  connectBluetoothSmartWatch: () => void;
  refreshConnections: () => void;
  
  // Platform integrations
  connectAppleWatch: () => void;
  connectiPhoneHealth: () => void;
  connectGoogleFit: () => void;
  connectWearOS: () => void;
  connectFitbit: () => void;
  connectGarmin: () => void;
  connectSamsungHealth: () => void;
  
  // Privacy and compliance
  showPrivacyCenter: () => void;
  showComplianceInfo: () => void;
  showAboutNeuroBridge: () => void;
  showHealthDataSummary: () => void;
  showAppleHealthKit: () => void;
  showCustomIntegration: () => void;
  showPrivacySettings: () => void;
  showDataExport: () => void;
  showDataRights: () => void;
  requestDataExport: () => void;
  requestDataDeletion: () => void;
  showConsentSettings: () => void;
  showDataBreachPolicy: () => void;
  
  // Modal functions
  closeModal: () => void;
  confirmConnection: () => void;
  configureDevice: (deviceType: string) => void;
  disconnectDevice: (button: HTMLElement) => void;
  
  // Utility functions
  detectPlatform: () => string;
}

// User interface
interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role?: string;
}

// Dashboard data
interface StressDashboard {
  currentStressLevel: number;
  averageStressLevel: number;
  stressTrend: 'increasing' | 'decreasing' | 'stable';
  activeInterventions: Array<{ id: number; title: string }>;
  recommendations: string[];
}

// Device configuration
interface DeviceConfig {
  deviceId: string;
  deviceName: string;
  bluetoothServices: string[];
  manufacturerData?: string;
}

// Monitoring status
interface MonitoringStatus {
  monitoringActive: boolean;
  brainHealthDevices: number;
  totalDevices: number;
  activeDevices: number;
  capabilities: string[];
}