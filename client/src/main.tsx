import './types/global.d.ts';
import { COLORS, TAB_STYLES, HOVER_EVENTS } from './styles/constants';

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

const safeGetElement = (id: string): HTMLElement | null => {
  return document.getElementById(id);
};

const safeQuerySelector = (selector: string): HTMLElement | null => {
  return document.querySelector(selector);
};

const createHoverHandler = (eventType: 'over' | 'out') => (event: Event): void => {
  const target = event.target as HTMLElement;
  if (!target) return;
  
  const isActive = target.style.background.includes('0d9488');
  
  if (eventType === 'over') {
    if (!isActive) {
      Object.assign(target.style, {
        transform: 'rotateX(-8deg) translateZ(15px) scale(1.02)',
        boxShadow: '0 6px 20px rgba(148, 163, 184, 0.4), 0 3px 12px rgba(148, 163, 184, 0.25), inset 0 2px 0 rgba(255,255,255,0.4), inset 0 -2px 0 rgba(0,0,0,0.08)'
      });
      const overlay = target.querySelector('div');
      if (overlay) overlay.style.opacity = '0.6';
    } else {
      Object.assign(target.style, {
        transform: 'rotateX(-8deg) translateZ(25px) scale(1.02)',
        boxShadow: '0 12px 30px rgba(13, 148, 136, 0.5), 0 6px 18px rgba(13, 148, 136, 0.3), inset 0 2px 0 rgba(255,255,255,0.3), inset 0 -2px 0 rgba(0,0,0,0.15)'
      });
    }
  } else {
    if (!isActive) {
      Object.assign(target.style, {
        transform: 'rotateX(-5deg) translateZ(8px)',
        boxShadow: '0 4px 15px rgba(148, 163, 184, 0.3), 0 2px 8px rgba(148, 163, 184, 0.15), inset 0 2px 0 rgba(255,255,255,0.3), inset 0 -2px 0 rgba(0,0,0,0.05)'
      });
      const overlay = target.querySelector('div');
      if (overlay) overlay.style.opacity = '0';
    } else {
      Object.assign(target.style, {
        transform: 'rotateX(-5deg) translateZ(20px)',
        boxShadow: '0 8px 25px rgba(13, 148, 136, 0.4), 0 4px 12px rgba(13, 148, 136, 0.2), inset 0 2px 0 rgba(255,255,255,0.2), inset 0 -2px 0 rgba(0,0,0,0.1)'
      });
    }
  }
};

const showNotification = (message: string, type: 'success' | 'error' | 'info' = 'info'): void => {
  console.log(`[${type.toUpperCase()}] ${message}`);
  alert(message); // Replace with proper notification system later
};

// =============================================================================
// API FUNCTIONS
// =============================================================================

const apiRequest = async (url: string, options: RequestInit = {}): Promise<any> => {
  try {
    const response = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
    
    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error(`API Error for ${url}:`, error);
    throw error;
  }
};

// =============================================================================
// BRAIN HEALTH FUNCTIONS
// =============================================================================

const brainHealthService = {
  async refreshMonitoringStatus(): Promise<void> {
    const statusElement = safeGetElement('monitoring-status');
    if (!statusElement) return;

    try {
      const status: MonitoringStatus = await apiRequest('/api/brain-health/monitoring-status');
      
      if (status.monitoringActive && status.brainHealthDevices > 0) {
        statusElement.innerHTML = '<span>🟢</span> Monitoring Active';
        statusElement.style.background = '#dcfce7';
        statusElement.style.color = '#166534';
      } else {
        statusElement.innerHTML = '<span>⭕</span> Monitoring Inactive';
        statusElement.style.background = '#fee2e2';
        statusElement.style.color = '#dc2626';
      }
    } catch (error) {
      console.error('[BrainHealth] Error checking monitoring status:', error);
      statusElement.innerHTML = '<span>⚠️</span> Status Unknown';
    }
  },

  async loadStressDashboard(): Promise<void> {
    try {
      const dashboard: StressDashboard = await apiRequest('/api/brain-health/stress-dashboard?hours=24');
      this.updateStressDashboard(dashboard);
    } catch (error) {
      console.error('[BrainHealth] Error loading stress dashboard:', error);
      showNotification('Failed to load stress dashboard', 'error');
    }
  },

  updateStressDashboard(dashboard: StressDashboard): void {
    const elements = {
      currentStress: safeGetElement('current-stress'),
      avgStress: safeGetElement('avg-stress'),
      activeInterventions: safeGetElement('active-interventions'),
      stressTrend: safeGetElement('stress-trend'),
      recommendationsList: safeGetElement('recommendations-list')
    };

    if (elements.currentStress) {
      elements.currentStress.textContent = dashboard.currentStressLevel?.toString() || '--';
    }
    
    if (elements.avgStress) {
      elements.avgStress.textContent = dashboard.averageStressLevel?.toString() || '--';
    }
    
    if (elements.activeInterventions) {
      elements.activeInterventions.textContent = dashboard.activeInterventions?.length?.toString() || '0';
    }

    if (elements.stressTrend) {
      const trendConfig = {
        increasing: { text: '📈 Rising', color: '#dc2626' },
        decreasing: { text: '📉 Falling', color: '#059669' },
        stable: { text: '➡️ Stable', color: '#0d9488' }
      };
      
      const config = trendConfig[dashboard.stressTrend] || trendConfig.stable;
      elements.stressTrend.innerHTML = config.text;
      elements.stressTrend.style.color = config.color;
    }

    if (elements.recommendationsList) {
      if (dashboard.recommendations && dashboard.recommendations.length > 0) {
        elements.recommendationsList.innerHTML = dashboard.recommendations
          .map(rec => `<li>${rec}</li>`)
          .join('');
      } else {
        elements.recommendationsList.innerHTML = '<li>Connect a wearable device to start receiving personalized stress insights</li>';
      }
    }
  },

  async connectDevice(deviceConfig: DeviceConfig, deviceType: string): Promise<void> {
    try {
      const response = await apiRequest('/api/brain-health/auto-configure', {
        method: 'POST',
        body: JSON.stringify(deviceConfig)
      });

      showNotification(`${deviceType} Connected!\n\n${response.message}\n\nMonitoring: ${response.dataTypes.join(', ')}`, 'success');
      await this.refreshMonitoringStatus();
    } catch (error) {
      console.error(`[BrainHealth] ${deviceType} connection error:`, error);
      throw error;
    }
  }
};

// =============================================================================
// BLUETOOTH FUNCTIONS
// =============================================================================

const bluetoothService = {
  checkSupport(): boolean {
    return 'bluetooth' in navigator;
  },

  async requestDevice(options: RequestDeviceOptions): Promise<BluetoothDevice> {
    if (!this.checkSupport()) {
      throw new Error('Bluetooth not supported in this browser');
    }
    
    return await navigator.bluetooth!.requestDevice(options);
  },

  async connectEEGDevice(): Promise<void> {
    try {
      const device = await this.requestDevice({
        acceptAllDevices: true,
        optionalServices: ['battery_service', 'device_information']
      });

      await brainHealthService.connectDevice({
        deviceId: device.id,
        deviceName: device.name || 'Unknown Device',
        bluetoothServices: ['battery_service'],
        manufacturerData: 'eeg_device'
      }, 'EEG Device');
      
    } catch (error) {
      showNotification(`EEG Connection Failed: ${error instanceof Error ? error.message : 'Unknown error'}\n\nPlease ensure your EEG device is powered on and in pairing mode.`, 'error');
    }
  },

  async connectStressSensor(): Promise<void> {
    try {
      const device = await this.requestDevice({
        acceptAllDevices: true,
        optionalServices: ['heart_rate', 'battery_service']
      });

      await brainHealthService.connectDevice({
        deviceId: device.id,
        deviceName: device.name || 'Unknown Device',
        bluetoothServices: ['heart_rate'],
        manufacturerData: 'stress_sensor'
      }, 'Stress Sensor');
      
    } catch (error) {
      showNotification(`Stress Sensor Connection Failed: ${error instanceof Error ? error.message : 'Unknown error'}\n\nEnsure device is on and ready for pairing.`, 'error');
    }
  },

  async connectHRVMonitor(): Promise<void> {
    try {
      const device = await this.requestDevice({
        filters: [
          { services: ['heart_rate'] },
          { namePrefix: 'Polar' },
          { namePrefix: 'Garmin' }
        ],
        optionalServices: ['heart_rate', 'battery_service', 'device_information']
      });

      await brainHealthService.connectDevice({
        deviceId: device.id,
        deviceName: device.name || 'Unknown Device',
        bluetoothServices: ['heart_rate'],
        manufacturerData: 'hrv_monitor'
      }, 'HRV Monitor');
      
    } catch (error) {
      showNotification(`HRV Monitor Connection Failed: ${error instanceof Error ? error.message : 'Unknown error'}\n\nMake sure your heart rate monitor is on and discoverable.`, 'error');
    }
  }
};

// =============================================================================
// TAB MANAGEMENT
// =============================================================================

const tabManager = {
  showTab(tabName: string): void {
    // Update all tab buttons to inactive state
    document.querySelectorAll('.tab-button-3d').forEach((btn: Element) => {
      const button = btn as HTMLElement;
      Object.assign(button.style, {
        background: `linear-gradient(145deg, ${COLORS.inactive}, ${COLORS.inactiveDark}, ${COLORS.inactiveDarker})`,
        color: COLORS.textInactive,
        transform: 'rotateX(-5deg) translateZ(8px)',
        boxShadow: '0 4px 15px rgba(148, 163, 184, 0.3), 0 2px 8px rgba(148, 163, 184, 0.15), inset 0 2px 0 rgba(255,255,255,0.3), inset 0 -2px 0 rgba(0,0,0,0.05)'
      });
      
      const overlay = button.querySelector('div');
      if (overlay) (overlay as HTMLElement).style.opacity = '0';
    });

    // Activate selected tab
    const activeTab = safeGetElement(`tab-${tabName}`);
    if (activeTab) {
      Object.assign(activeTab.style, {
        background: `linear-gradient(145deg, ${COLORS.primary}, ${COLORS.primaryDark}, ${COLORS.primaryDarker})`,
        color: 'white',
        transform: 'rotateX(-5deg) translateZ(20px)',
        boxShadow: '0 8px 25px rgba(13, 148, 136, 0.4), 0 4px 12px rgba(13, 148, 136, 0.2), inset 0 2px 0 rgba(255,255,255,0.2), inset 0 -2px 0 rgba(0,0,0,0.1)'
      });
      
      const overlay = activeTab.querySelector('div');
      if (overlay) {
        const overlayElement = overlay as HTMLElement;
        overlayElement.style.background = 'linear-gradient(145deg, transparent, rgba(255,255,255,0.1))';
        overlayElement.style.opacity = '0.3';
      }
    }

    // Update content
    const content = safeGetElement('tab-content');
    if (!content) return;

    const contentMap: Record<string, string> = {
      'home': this.renderHomeTab(),
      'brain-health': this.renderBrainHealthTab(),
      'chat': this.renderChatTab(),
      'assessments': this.renderAssessmentsTab(),
      'tracking': this.renderTrackingTab(),
      'meditation': this.renderMeditationTab(),
      'wearables': this.renderWearablesTab()
    };

    content.innerHTML = contentMap[tabName] || this.renderHomeTab();
    
    // Initialize tab-specific functionality
    this.initializeTabFeatures(tabName);
  },

  initializeTabFeatures(tabName: string): void {
    switch (tabName) {
      case 'wearables':
        bluetoothService.checkSupport();
        setTimeout(() => brainHealthService.refreshMonitoringStatus(), 100);
        break;
      case 'brain-health':
        setTimeout(() => brainHealthService.loadStressDashboard(), 100);
        break;
      // Add other tab initializations as needed
    }
  },

  renderHomeTab(): string {
    return `
      <div>
        <h2 style="color: ${COLORS.text}; margin-bottom: 1rem;">Welcome to NeuroBridge</h2>
        <p style="color: ${COLORS.textSecondary}; margin-bottom: 2rem;">Your comprehensive mental health support platform with AI-powered brain health monitoring.</p>
      </div>
    `;
  },

  renderBrainHealthTab(): string {
    return `<div><h2>🧠 Brain Health Education</h2><p>Learn about brain health and cognitive wellness.</p></div>`;
  },

  renderChatTab(): string {
    return `<div><h2>💬 AI Chat</h2><p>Chat with our AI assistant for mental health support.</p></div>`;
  },

  renderAssessmentsTab(): string {
    return `<div><h2>📋 Mental Health Assessments</h2><p>Complete standardized assessments for better insights.</p></div>`;
  },

  renderTrackingTab(): string {
    return `<div><h2>📊 Progress Tracking</h2><p>Monitor your mental health journey over time.</p></div>`;
  },

  renderMeditationTab(): string {
    return `<div><h2>🧘 Guided Meditation</h2><p>Practice mindfulness and meditation techniques.</p></div>`;
  },

  renderWearablesTab(): string {
    return `
      <div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
          <div>
            <h2 style="color: ${COLORS.text}; margin: 0;">🧠 Brain Health & Stress Monitoring</h2>
            <p style="color: ${COLORS.textSecondary}; margin: 0.5rem 0 0 0;">Real-time physiological monitoring with AI-powered stress detection</p>
          </div>
          <div style="display: flex; gap: 1rem; align-items: center;">
            <div id="monitoring-status" style="display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 1rem; background: #fee2e2; color: ${COLORS.danger}; border-radius: 6px; font-size: 14px; font-weight: 500;">
              <span>⭕</span> Monitoring Inactive
            </div>
            <button onclick="window.refreshMonitoringStatus()" style="background: ${COLORS.primary}; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer;">
              Refresh Status
            </button>
          </div>
        </div>
        
        <!-- Real-time Stress Dashboard -->
        <div id="stress-dashboard" style="background: linear-gradient(135deg, #f0fdfa, #ecfeff); border-radius: 16px; padding: 2rem; margin-bottom: 2rem; border: 2px solid #a7f3d0;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
            <h3 style="color: #065f46; margin: 0; font-size: 20px;">📊 Real-Time Stress Analysis</h3>
            <button onclick="window.loadStressDashboard()" style="background: ${COLORS.success}; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px;">
              Update Dashboard
            </button>
          </div>
          
          <div id="stress-metrics" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1.5rem; margin-bottom: 1.5rem;">
            <div style="background: white; padding: 1.5rem; border-radius: 12px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
              <div style="font-size: 32px; font-weight: 700; color: ${COLORS.primary}; margin-bottom: 0.5rem;" id="current-stress">--</div>
              <div style="color: ${COLORS.textSecondary}; font-size: 14px;">Current Stress Level</div>
            </div>
            <div style="background: white; padding: 1.5rem; border-radius: 12px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
              <div style="font-size: 32px; font-weight: 700; color: ${COLORS.secondary}; margin-bottom: 0.5rem;" id="avg-stress">--</div>
              <div style="color: ${COLORS.textSecondary}; font-size: 14px;">24hr Average</div>
            </div>
            <div style="background: white; padding: 1.5rem; border-radius: 12px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
              <div style="font-size: 18px; font-weight: 600; margin-bottom: 0.5rem;" id="stress-trend">--</div>
              <div style="color: ${COLORS.textSecondary}; font-size: 14px;">Trend</div>
            </div>
            <div style="background: white; padding: 1.5rem; border-radius: 12px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
              <div style="font-size: 18px; font-weight: 600; margin-bottom: 0.5rem;" id="active-interventions">--</div>
              <div style="color: ${COLORS.textSecondary}; font-size: 14px;">Active Interventions</div>
            </div>
          </div>
          
          <div id="stress-recommendations" style="background: white; padding: 1.5rem; border-radius: 12px; border-left: 4px solid ${COLORS.primary};">
            <h4 style="color: ${COLORS.primary}; margin: 0 0 1rem 0; font-size: 16px;">💡 Personalized Recommendations</h4>
            <ul id="recommendations-list" style="margin: 0; padding-left: 1.5rem; color: #374151; line-height: 1.6;">
              <li>Connect a wearable device to start receiving personalized stress insights</li>
            </ul>
          </div>
        </div>

        <!-- Device Connection Sections -->
        <div style="display: grid; gap: 1.5rem;">
          <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem;">
            <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 1rem;">
              <span style="font-size: 32px;">🔵</span>
              <h3 style="color: ${COLORS.text}; margin: 0;">Bluetooth Direct Connection</h3>
            </div>
            <p style="color: ${COLORS.textSecondary}; margin-bottom: 1rem;">Connect directly to Bluetooth Low Energy (BLE) devices for real-time health monitoring.</p>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem;">
              ${this.renderDeviceCard('🧠', 'EEG Brain Monitors', 'Muse Headband, Emotiv EPOC - Real-time brainwave analysis', 'connectEEGDevice', '#065f46')}
              ${this.renderDeviceCard('⚡', 'Stress Sensors', 'Empatica E4, EDA sensors - Sympathetic nervous system activity', 'connectStressSensor', '#92400e')}
              ${this.renderDeviceCard('❤️', 'HRV Monitors', 'Polar H10, Garmin HRM - Advanced heart rate variability', 'connectHRVMonitor', COLORS.danger)}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  renderDeviceCard(icon: string, title: string, description: string, connectFunction: string, color: string): string {
    return `
      <div style="border: 2px solid ${color}; border-radius: 12px; padding: 1rem; background: linear-gradient(135deg, #f0fdfa, #ecfeff);">
        <h4 style="color: ${color}; margin: 0 0 0.5rem 0; font-size: 16px; font-weight: 600;">${icon} ${title}</h4>
        <p style="color: ${color}; margin: 0 0 1rem 0; font-size: 14px;">${description}</p>
        <button onclick="window.${connectFunction}()" style="background: ${color}; color: white; border: none; padding: 10px 16px; border-radius: 8px; cursor: pointer; font-size: 14px; width: 100%; font-weight: 600;">
          ${icon} Connect ${title.split(' ')[0]} Device
        </button>
      </div>
    `;
  }
};

// =============================================================================
// INITIALIZATION AND GLOBAL ASSIGNMENTS
// =============================================================================

const initializeApp = async (): Promise<void> => {
  try {
    console.log('Loading NeuroBridge application...');
    
    // Check authentication
    const user: User = await apiRequest('/api/auth/user');
    console.log('User authenticated:', user);

    // Render main application
    document.body.innerHTML = renderMainApp(user);
    
    // Initialize default tab
    tabManager.showTab('home');
    
    // Setup global event listeners
    setupEventListeners();
    
    console.log('✅ NeuroBridge application loaded successfully');
  } catch (error) {
    console.error('❌ Failed to load NeuroBridge:', error);
    document.body.innerHTML = `
      <div style="padding: 2rem; text-align: center;">
        <h1>Authentication Required</h1>
        <p>Please <a href="/api/auth/login" style="color: ${COLORS.primary};">sign in</a> to access NeuroBridge.</p>
      </div>
    `;
  }
};

const setupEventListeners = (): void => {
  // Add tab hover effects
  document.querySelectorAll('.tab-button-3d').forEach(tab => {
    tab.addEventListener('mouseenter', createHoverHandler('over'));
    tab.addEventListener('mouseleave', createHoverHandler('out'));
  });

  // Add keyboard shortcuts
  document.addEventListener('keypress', (e: KeyboardEvent) => {
    if (e.key === 'Enter' && (e.target as HTMLElement)?.id === 'chat-input') {
      const sendButton = safeGetElement('send-chat-message');
      if (sendButton) sendButton.click();
    }
  });
};

const renderMainApp = (user: User): string => {
  return `
    <div style="min-height: 100vh; background: linear-gradient(135deg, #f0fdfa, #f0f9ff);">
      <!-- Header -->
      <header style="background: white; padding: 1rem 0; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
        <div style="max-width: 1200px; margin: 0 auto; padding: 0 2rem; display: flex; justify-content: space-between; align-items: center;">
          <div style="display: flex; align-items: center; gap: 1rem;">
            <div style="display: flex; flex-direction: column;">
              <h1 style="margin: 0; font-size: 24px; font-weight: 700; color: ${COLORS.primary}; cursor: pointer;">NeuroBridge</h1>
              <div style="font-size: 12px; color: ${COLORS.textSecondary};">
                powered by <a href="https://www.innovia-technologies.com" target="_blank" style="color: ${COLORS.primary}; text-decoration: none; font-weight: 600;">InnovIA Technology</a>
              </div>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 20px;">
            <span style="color: ${COLORS.textSecondary};">Welcome, ${user.firstName || user.email || 'User'}</span>
            <button onclick="window.location.href='/api/logout'" style="background: ${COLORS.danger}; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer;">
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <!-- Main Content -->
      <div style="max-width: 1200px; margin: 0 auto; padding: 2rem;">
        <!-- Navigation Tabs -->
        <div style="background: linear-gradient(135deg, #ffffff, #f8fafc); border-radius: 16px; padding: 2rem; margin-bottom: 2rem; box-shadow: 0 20px 40px rgba(0,0,0,0.1), 0 8px 16px rgba(0,0,0,0.06); perspective: 1000px;">
          <div style="display: flex; gap: 0.5rem; margin-bottom: 2rem; transform-style: preserve-3d;">
            ${renderTabButton('home', '🏠 Home', true)}
            ${renderTabButton('brain-health', '🧠 Brain Health')}
            ${renderTabButton('chat', '💬 AI Chat')}
            ${renderTabButton('assessments', '📋 Assessments')}
            ${renderTabButton('tracking', '📊 Progress')}
            ${renderTabButton('meditation', '🧘 Meditation')}
            ${renderTabButton('wearables', '⌚ Wearables')}
          </div>

          <!-- Tab Content -->
          <div id="tab-content"></div>
        </div>

        <!-- Crisis Support Banner -->
        <div style="background: linear-gradient(135deg, #fee2e2, #fef2f2); border: 2px solid #fca5a5; border-radius: 12px; padding: 1.5rem; text-align: center;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 8px; margin-bottom: 8px;">
            <span style="font-size: 24px;">🆘</span>
            <h3 style="margin: 0; color: ${COLORS.danger}; font-size: 18px;">Crisis Support Available 24/7</h3>
          </div>
          <p style="margin: 0 0 12px 0; color: #7f1d1d;">If you need immediate help, reach out now:</p>
          <div style="display: flex; justify-content: center; gap: 15px; flex-wrap: wrap;">
            <a href="tel:988" style="color: ${COLORS.danger}; text-decoration: none; border: 2px solid ${COLORS.danger}; padding: 8px 16px; border-radius: 6px; background: white; font-weight: 600;">
              📞 Call 988
            </a>
            <a href="sms:741741" style="color: ${COLORS.danger}; text-decoration: none; border: 2px solid ${COLORS.danger}; padding: 8px 16px; border-radius: 6px; background: white; font-weight: 600;">
              💬 Text HOME to 741741
            </a>
          </div>
        </div>
      </div>
    </div>
  `;
};

const renderTabButton = (tabName: string, label: string, active = false): string => {
  const styles = active ? TAB_STYLES.base + TAB_STYLES.active : TAB_STYLES.base + TAB_STYLES.inactive;
  
  return `
    <button onclick="window.showTab('${tabName}')" id="tab-${tabName}" class="tab-button-3d" style="${styles}">
      <span style="position: relative; z-index: 2;">${label}</span>
      <div style="
        position: absolute; 
        top: 0; left: 0; right: 0; bottom: 0; 
        background: linear-gradient(145deg, transparent, rgba(255,255,255,0.2)); 
        opacity: ${active ? '0.3' : '0'}; 
        transition: opacity 0.3s ease;
      "></div>
    </button>
  `;
};

// =============================================================================
// GLOBAL WINDOW ASSIGNMENTS
// =============================================================================

// Assign all functions to window for global access
Object.assign(window, {
  showTab: tabManager.showTab.bind(tabManager),
  refreshMonitoringStatus: brainHealthService.refreshMonitoringStatus.bind(brainHealthService),
  loadStressDashboard: brainHealthService.loadStressDashboard.bind(brainHealthService),
  connectEEGDevice: bluetoothService.connectEEGDevice.bind(bluetoothService),
  connectStressSensor: bluetoothService.connectStressSensor.bind(bluetoothService),
  connectHRVMonitor: bluetoothService.connectHRVMonitor.bind(bluetoothService),
});

// Initialize application when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}