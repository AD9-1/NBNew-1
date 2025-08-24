import './types/global.d.ts';
import { COLORS, TAB_STYLES, HOVER_EVENTS, SPACING, SHADOWS, RADIUS } from './styles/constants';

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
      case 'chat':
        // Load chat history when chat tab is opened
        setTimeout(() => window.loadChatHistory && window.loadChatHistory(), 100);
        break;
      case 'assessments':
        // Load assessments when assessments tab is opened
        setTimeout(() => window.loadAssessments && window.loadAssessments(), 100);
        break;
      // Add other tab initializations as needed
    }
  },

  renderHomeTab(): string {
    return `
      <div style="max-width: 900px; margin: 0 auto; padding: ${SPACING.xl};">
        <!-- Welcome Section with Breathing Animation -->
        <div style="text-align: center; margin-bottom: ${SPACING.xxl};">
          <div style="
            width: 120px; 
            height: 120px; 
            margin: 0 auto ${SPACING.xl} auto;
            border-radius: 50%;
            background: linear-gradient(135deg, ${COLORS.primary}, ${COLORS.secondary});
            display: flex;
            align-items: center;
            justify-content: center;
            animation: breathe 4s ease-in-out infinite;
            box-shadow: ${SHADOWS.xl};
          ">
            <span style="font-size: 56px; filter: drop-shadow(0 4px 8px rgba(255,255,255,0.3));">🌱</span>
          </div>
          <h1 style="color: ${COLORS.text}; margin: 0 0 ${SPACING.md} 0; font-size: 32px; font-weight: 300; letter-spacing: -1px;">Welcome to Your Wellness Journey</h1>
          <p style="color: ${COLORS.textSecondary}; font-size: 20px; margin: 0 0 ${SPACING.sm} 0; line-height: 1.6;">
            Take a deep breath. You're in a safe space designed to support your mental well-being.
          </p>
          <p style="color: ${COLORS.textSecondary}; font-size: 16px; margin: 0; opacity: 0.8; font-style: italic;">
            Your journey to better performance wellness starts with small, gentle steps.
          </p>
        </div>
        
        <!-- Wellness Check-in -->
        <div style="background: white; border-radius: ${RADIUS.xxl}; padding: ${SPACING.xl}; margin-bottom: ${SPACING.xl}; box-shadow: ${SHADOWS.medium}; text-align: center;">
          <h2 style="color: ${COLORS.text}; margin: 0 0 ${SPACING.lg} 0; font-size: 24px; font-weight: 400;">How are you feeling today?</h2>
          <div style="display: flex; justify-content: center; gap: ${SPACING.lg}; margin-bottom: ${SPACING.lg};">
            <div style="
              width: 80px; 
              height: 80px; 
              border-radius: 50%; 
              background: ${COLORS.stressLow}; 
              display: flex; 
              align-items: center; 
              justify-content: center; 
              cursor: pointer;
              transition: all 0.2s ease;
              box-shadow: ${SHADOWS.soft};
            " onclick="this.style.transform='scale(0.95)'; setTimeout(() => this.style.transform='scale(1)', 150);" onmouseover="this.style.transform='scale(1.1)'" onmouseout="this.style.transform='scale(1)'">
              <span style="font-size: 32px;">😌</span>
            </div>
            <div style="
              width: 80px; 
              height: 80px; 
              border-radius: 50%; 
              background: ${COLORS.stressMed}; 
              display: flex; 
              align-items: center; 
              justify-content: center; 
              cursor: pointer;
              transition: all 0.2s ease;
              box-shadow: ${SHADOWS.soft};
            " onclick="this.style.transform='scale(0.95)'; setTimeout(() => this.style.transform='scale(1)', 150);" onmouseover="this.style.transform='scale(1.1)'" onmouseout="this.style.transform='scale(1)'">
              <span style="font-size: 32px;">🤔</span>
            </div>
            <div style="
              width: 80px; 
              height: 80px; 
              border-radius: 50%; 
              background: ${COLORS.stressHigh}; 
              display: flex; 
              align-items: center; 
              justify-content: center; 
              cursor: pointer;
              transition: all 0.2s ease;
              box-shadow: ${SHADOWS.soft};
            " onclick="this.style.transform='scale(0.95)'; setTimeout(() => this.style.transform='scale(1)', 150);" onmouseover="this.style.transform='scale(1.1)'" onmouseout="this.style.transform='scale(1)'">
              <span style="font-size: 32px;">😰</span>
            </div>
          </div>
          <p style="color: ${COLORS.textSecondary}; margin: 0; font-size: 14px;">Your feelings are valid. We're here to support you.</p>
        </div>
        
        <!-- Gentle Action Cards -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: ${SPACING.xl}; margin-bottom: ${SPACING.xl};">
          <div onclick="window.showTab('chat')" style="
            background: linear-gradient(135deg, rgba(125, 211, 252, 0.1), rgba(125, 211, 252, 0.05)); 
            border: 2px solid ${COLORS.primary}; 
            border-radius: ${RADIUS.xl}; 
            padding: ${SPACING.xl}; 
            cursor: pointer; 
            transition: all 0.3s ease;
            text-align: center;
            box-shadow: ${SHADOWS.soft};
          " onmouseover="this.style.transform='translateY(-4px)'; this.style.boxShadow='${SHADOWS.large}'" onmouseout="this.style.transform='translateY(0px)'; this.style.boxShadow='${SHADOWS.soft}'">
            <div style="
              width: 60px; 
              height: 60px; 
              margin: 0 auto ${SPACING.md} auto; 
              border-radius: 50%; 
              background: ${COLORS.primary}; 
              display: flex; 
              align-items: center; 
              justify-content: center;
              animation: pulse 2s ease-in-out infinite;
            ">
              <span style="font-size: 28px; color: white;">💬</span>
            </div>
            <h3 style="margin: 0 0 ${SPACING.sm} 0; color: ${COLORS.text}; font-size: 18px; font-weight: 600;">Talk with AI Companion</h3>
            <p style="color: ${COLORS.textSecondary}; margin: 0; font-size: 14px; line-height: 1.5;">Share your thoughts and feelings in a judgment-free space</p>
          </div>
          

          <!-- Daily Mood Check-in Card -->
          <div onclick="window.showDailyMoodCheckIn && window.showDailyMoodCheckIn()" style="
            background: linear-gradient(135deg, rgba(251, 191, 36, 0.1), rgba(251, 191, 36, 0.05)); 
            border: 2px solid #fbbf24; 
            border-radius: ${RADIUS.xl}; 
            padding: ${SPACING.xl}; 
            cursor: pointer; 
            transition: all 0.3s ease;
            text-align: center;
            box-shadow: ${SHADOWS.soft};
          " onmouseover="this.style.transform='translateY(-4px)'; this.style.boxShadow='${SHADOWS.large}'" onmouseout="this.style.transform='translateY(0px)'; this.style.boxShadow='${SHADOWS.soft}'">
            <div style="
              width: 60px; 
              height: 60px; 
              margin: 0 auto ${SPACING.md} auto; 
              border-radius: 50%; 
              background: #fbbf24; 
              display: flex; 
              align-items: center; 
              justify-content: center;
              animation: pulse 2s ease-in-out infinite 0.3s;
            ">
              <span style="font-size: 28px; color: white;">😊</span>
            </div>
            <h3 style="margin: 0 0 ${SPACING.sm} 0; color: ${COLORS.text}; font-size: 18px; font-weight: 600;">Daily Mood Check-In</h3>
            <p style="color: ${COLORS.textSecondary}; margin: 0; font-size: 14px; line-height: 1.5;">Track your mood, energy, and stress levels daily</p>
          </div>
          
          <div onclick="window.showTab('wearables')" style="
            background: linear-gradient(135deg, rgba(196, 181, 253, 0.1), rgba(196, 181, 253, 0.05)); 
            border: 2px solid ${COLORS.accent}; 
            border-radius: ${RADIUS.xl}; 
            padding: ${SPACING.xl}; 
            cursor: pointer; 
            transition: all 0.3s ease;
            text-align: center;
            box-shadow: ${SHADOWS.soft};
          " onmouseover="this.style.transform='translateY(-4px)'; this.style.boxShadow='${SHADOWS.large}'" onmouseout="this.style.transform='translateY(0px)'; this.style.boxShadow='${SHADOWS.soft}'">
            <div style="
              width: 60px; 
              height: 60px; 
              margin: 0 auto ${SPACING.md} auto; 
              border-radius: 50%; 
              background: ${COLORS.accent}; 
              display: flex; 
              align-items: center; 
              justify-content: center;
              animation: pulse 2s ease-in-out infinite 1s;
            ">
              <span style="font-size: 28px; color: white;">⌚</span>
            </div>
            <h3 style="margin: 0 0 ${SPACING.sm} 0; color: ${COLORS.text}; font-size: 18px; font-weight: 600;">Connect Your Devices</h3>
            <p style="color: ${COLORS.textSecondary}; margin: 0; font-size: 14px; line-height: 1.5;">Sync with wearables for personalized insights</p>
          </div>
        </div>

        <!-- Daily Affirmation -->
        <div style="background: linear-gradient(135deg, ${COLORS.accent}, rgba(196, 181, 253, 0.6)); border-radius: ${RADIUS.xl}; padding: ${SPACING.xl}; text-align: center; border: 1px solid rgba(196, 181, 253, 0.2);">
          <div style="font-size: 32px; margin-bottom: ${SPACING.md};">✨</div>
          <h3 style="color: white; margin: 0 0 ${SPACING.sm} 0; font-size: 18px; font-weight: 600;">Today's Wellness Reminder</h3>
          <p style="color: rgba(255,255,255,0.95); margin: 0; font-size: 16px; font-style: italic; line-height: 1.5;">\"You are capable of managing stress and finding peace within yourself. Every breath is a new opportunity for calm.\"</p>
        </div>
      </div>
    `;
  },


  renderChatTab(): string {
    return `
      <div style="max-width: 900px; margin: 0 auto; padding: ${SPACING.xl};">
        <!-- Important Disclaimer -->
        <div style="
          background: linear-gradient(135deg, rgba(248, 113, 113, 0.1), rgba(248, 113, 113, 0.05)); 
          border: 2px solid rgba(248, 113, 113, 0.3); 
          border-radius: ${RADIUS.xl}; 
          padding: ${SPACING.lg}; 
          margin-bottom: ${SPACING.xl};
          text-align: center;
        ">
          <div style="font-size: 24px; margin-bottom: ${SPACING.sm};">⚠️</div>
          <h3 style="color: ${COLORS.text}; margin: 0 0 ${SPACING.sm} 0; font-size: 18px; font-weight: 600;">Important Notice</h3>
          <p style="color: ${COLORS.text}; margin: 0; font-size: 14px; line-height: 1.5;">
            <strong>I am not a professional assessment device or consultant.</strong> I provide wellness support through breathing exercises, mindfulness, and work-life balance awareness. 
            For professional advice, assessment, or crisis support, please consult a licensed consultant. 
            In emergencies, call your local emergency number or crisis hotline such as 988 (U.S.).
          </p>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: ${SPACING.xl};">
          <h2 style="color: ${COLORS.text}; margin: 0; font-size: 28px; font-weight: 300;">💬 Wellness Support Chat</h2>
          <div style="font-size: 14px; color: ${COLORS.textSecondary}; display: flex; align-items: center; gap: ${SPACING.sm};">
            <span style="width: 8px; height: 8px; background: ${COLORS.success}; border-radius: 50%; animation: pulse 2s ease-in-out infinite;"></span>
            AI Wellness Assistant Available
          </div>
        </div>
        
        <!-- Chat Interface -->
        <div style="background: white; border-radius: ${RADIUS.xl}; height: 600px; display: flex; flex-direction: column; border: 1px solid ${COLORS.inactive}; box-shadow: ${SHADOWS.medium}; overflow: hidden;">
          <!-- Chat Messages -->
          <div id="chat-messages" style="flex: 1; padding: ${SPACING.xl}; overflow-y: auto; background: linear-gradient(135deg, #fefefe, rgba(125, 211, 252, 0.02));">
            <div style="background: linear-gradient(135deg, ${COLORS.primary}, ${COLORS.primaryDark}); color: white; padding: ${SPACING.lg}; border-radius: ${RADIUS.lg} ${RADIUS.lg} ${RADIUS.lg} ${RADIUS.sm}; margin-bottom: ${SPACING.lg}; max-width: 85%; box-shadow: ${SHADOWS.soft};">
              <div style="font-size: 14px; opacity: 0.9; margin-bottom: ${SPACING.sm}; display: flex; align-items: center; gap: ${SPACING.sm};">
                🤖 <span>NeuroBridge Wellness Assistant</span>
              </div>
              <div style="line-height: 1.6;">Hello! I'm here to support your mental wellness through mindfulness, breathing exercises, and stress awareness techniques. How are you feeling today?</div>
              <div style="margin-top: ${SPACING.md}; padding-top: ${SPACING.md}; border-top: 1px solid rgba(255,255,255,0.2); font-size: 13px; opacity: 0.8;">
                I am not a professional assessment device or consultant. For professional advice, please consult a licensed consultant.
              </div>
            </div>
            
            <div style="text-align: center; margin: ${SPACING.xl} 0; padding: ${SPACING.lg}; background: rgba(134, 239, 172, 0.1); border-radius: ${RADIUS.lg}; border: 1px solid rgba(134, 239, 172, 0.2);">
              <div style="color: ${COLORS.textSecondary}; font-size: 14px; line-height: 1.5;">
                <strong style="color: ${COLORS.text};">I can help with:</strong><br>
                🧘 Mindfulness & meditation • 🫁 Breathing exercises • 😌 Stress awareness<br>
                💤 Sleep hygiene • 📝 Journaling prompts • 🌱 Relaxation techniques
              </div>
            </div>
          </div>
          
          <!-- Chat Input -->
          <div style="padding: 1.5rem; background: white; border-top: 1px solid #e2e8f0;">
            <div style="display: flex; gap: 1rem;">
              <input id="chat-input" type="text" placeholder="Type your message here..." 
                style="flex: 1; padding: 12px 16px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 14px;"
                onkeypress="if(event.key==='Enter') document.getElementById('send-chat-message').click()">
              <button id="send-chat-message" onclick="window.sendMessage && window.sendMessage()" 
                style="background: ${COLORS.primary}; color: white; border: none; padding: 12px 20px; border-radius: 8px; cursor: pointer; font-weight: 600; white-space: nowrap;">
                Send 📤
              </button>
            </div>
            <div style="margin-top: 0.75rem; font-size: 12px; color: ${COLORS.textSecondary}; text-align: center;">
              🔒 Your conversations are private and encrypted • Crisis support: Call 988
            </div>
          </div>
        </div>
      </div>
    `;
  },

  renderAssessmentsTab(): string {
    return `
      <div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
          <div>
            <h2 style="color: ${COLORS.text}; margin: 0;">📋 Wellness Performance Assessments</h2>
            <p style="color: ${COLORS.textSecondary}; margin: 0.5rem 0 0 0;">Professional tools and AI-powered analysis for comprehensive wellness performance evaluation</p>
          </div>
          <button id="generate-chat-report" onclick="window.generateChatReport && window.generateChatReport()" 
            style="background: ${COLORS.primary}; color: white; border: none; padding: 12px 20px; border-radius: 8px; cursor: pointer; font-weight: 600; white-space: nowrap;">
            📊 Generate Chat Report
          </button>
        </div>

        <!-- Recent Assessments -->
        <div style="background: white; border-radius: 12px; padding: 1.5rem; border: 1px solid #e2e8f0; margin-bottom: 2rem;">
          <div style="display: flex; justify-content: between; align-items: center; margin-bottom: 1rem;">
            <h3 style="color: ${COLORS.text}; margin: 0;">📈 Performance History</h3>
            <button onclick="window.loadAssessments && window.loadAssessments()" 
              style="background: ${COLORS.secondary}; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px;">
              Refresh
            </button>
          </div>
          
          <div id="assessments-list" style="min-height: 200px;">
            <div style="text-align: center; padding: 3rem; color: ${COLORS.textSecondary};">
              <div style="font-size: 48px; margin-bottom: 1rem;">📋</div>
              <div style="font-size: 16px; margin-bottom: 0.5rem;">No assessments completed yet</div>
              <div style="font-size: 14px;">Start your first assessment above to begin tracking your mental health</div>
            </div>
          </div>
        </div>

        <!-- Chat-Based Analysis Section -->
        <div style="background: linear-gradient(135deg, #fef7ff, #fdf4ff); border-radius: 12px; padding: 1.5rem; border: 2px solid #a855f7;">
          <h3 style="color: #7c3aed; margin: 0 0 1rem 0;">🤖 AI-Powered Performance Analysis</h3>
          <p style="color: #581c87; margin: 0 0 1rem 0; line-height: 1.6;">
            Our AI analyzes your conversations with NeuroBuddy to generate insights about your wellness performance patterns, productivity trends, and provide personalized recommendations.
          </p>
          
          <div id="chat-analysis-results" style="background: white; border-radius: 8px; padding: 1rem; border: 1px solid #d8b4fe;">
            <div style="text-align: center; color: #6b7280; padding: 2rem;">
              <div style="font-size: 32px; margin-bottom: 0.5rem;">💬</div>
              <div style="font-size: 14px;">Start chatting with NeuroBuddy to generate your first performance analysis report</div>
              <button onclick="window.location.reload()" style="background: #7c3aed; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; margin-top: 12px;">🔄 Refresh Reports</button>
              <button onclick="window.showTab('chat')" style="background: #7c3aed; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; margin-top: 1rem; font-weight: 600;">
                Start Conversation
              </button>
            </div>
          </div>
        </div>

        <!-- Assessment Information -->
        <div style="background: white; border-radius: 12px; padding: 1.5rem; border: 1px solid #e2e8f0; margin-top: 2rem;">
          <h3 style="color: ${COLORS.text}; margin: 0 0 1rem 0;">ℹ️ About These Performance Assessments</h3>
          <div style="display: grid; gap: 1rem;">
            <div style="padding: 1rem; background: #fef2f2; border-radius: 8px; border-left: 4px solid #dc2626;">
              <strong style="color: #dc2626;">Productivity Assessment:</strong> <span style="color: #7f1d1d;">Questions about your work engagement and motivation (9 questions)</span>
            </div>
            <div style="padding: 1rem; background: #fffbeb; border-radius: 8px; border-left: 4px solid #f59e0b;">
              <strong style="color: #f59e0b;">Focus Assessment:</strong> <span style="color: #92400e;">Questions about concentration and attention patterns (7 questions)</span>
            </div>
            <div style="padding: 1rem; background: #faf5ff; border-radius: 8px; border-left: 4px solid #7c3aed;">
              <strong style="color: #7c3aed;">Resilience Assessment:</strong> <span style="color: #581c87;">Questions about adaptability to challenging situations (5 questions)</span>
            </div>
            <div style="padding: 1rem; background: #f0f9ff; border-radius: 8px; border-left: 4px solid #0ea5e9;">
              <strong style="color: #0ea5e9;">Comprehensive Performance Assessment:</strong> <span style="color: #0c4a6e;">Detailed questions about your overall professional wellness (21 questions)</span>
            </div>
          </div>
          
          <div style="margin-top: 1.5rem; padding: 1rem; background: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0;">
            <p style="margin: 0; font-size: 14px; color: ${COLORS.textSecondary}; line-height: 1.6;">
              <strong>Privacy Notice:</strong> All assessment data is encrypted and stored securely. Only you and authorized performance consultants (if you choose to share) can access your results. 
              These tools are for performance tracking purposes and do not replace professional consultation.
            </p>
          </div>
        </div>
      </div>
    `;
  },

  renderTrackingTab(): string {
    return `
      <div>
        <h2 style="color: ${COLORS.text}; margin-bottom: 1.5rem;">📊 Progress Tracking</h2>
        <p style="color: ${COLORS.textSecondary}; margin-bottom: 2rem;">Monitor your performance wellness journey with comprehensive tracking and insights.</p>
        
        <!-- Progress Overview -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; margin-bottom: 2rem;">
          <div style="background: linear-gradient(135deg, #f0fdfa, #ecfeff); border-radius: 12px; padding: 1.5rem; text-center;">
            <div style="font-size: 32px; font-weight: 700; color: ${COLORS.primary}; margin-bottom: 0.5rem;">0</div>
            <div style="color: ${COLORS.textSecondary}; font-size: 14px;">Days Tracked</div>
          </div>
          <div style="background: linear-gradient(135deg, #fef7ff, #fdf4ff); border-radius: 12px; padding: 1.5rem; text-center;">
            <div style="font-size: 32px; font-weight: 700; color: #7c3aed; margin-bottom: 0.5rem;">0</div>
            <div style="color: ${COLORS.textSecondary}; font-size: 14px;">Assessments</div>
          </div>
          <div style="background: linear-gradient(135deg, #f0f9ff, #e0f2fe); border-radius: 12px; padding: 1.5rem; text-center;">
            <div style="font-size: 32px; font-weight: 700; color: #0ea5e9; margin-bottom: 0.5rem;">0</div>
            <div style="color: ${COLORS.textSecondary}; font-size: 14px;">Chat Sessions</div>
          </div>
          <div style="background: linear-gradient(135deg, #f0fdf4, #ecfdf5); border-radius: 12px; padding: 1.5rem; text-center;">
            <div style="font-size: 32px; font-weight: 700; color: #10b981; margin-bottom: 0.5rem;">0</div>
            <div style="color: ${COLORS.textSecondary}; font-size: 14px;">Meditation Minutes</div>
          </div>
        </div>
        
        <!-- Mood & Stress Trends -->
        <div style="background: white; border-radius: 12px; padding: 1.5rem; border: 1px solid #e2e8f0; margin-bottom: 1.5rem;">
          <h3 style="color: ${COLORS.text}; margin: 0 0 1rem 0;">📈 Mood & Stress Trends</h3>
          <div style="text-align: center; padding: 3rem; color: ${COLORS.textSecondary}; background: #f8fafc; border-radius: 8px;">
            <div style="font-size: 48px; margin-bottom: 1rem;">📊</div>
            <div style="font-size: 16px; margin-bottom: 0.5rem;">Start tracking to see your progress</div>
            <div style="font-size: 14px;">Complete assessments and log your daily mood to generate personalized insights</div>
            <button onclick="window.showTab('chat')" style="background: ${COLORS.primary}; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; margin-top: 1rem; font-weight: 600;">
              Start AI Chat Session
            </button>
          </div>
        </div>
        
        <!-- Wellness Metrics -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem;">
          <div style="background: white; border-radius: 12px; padding: 1.5rem; border: 1px solid #e2e8f0;">
            <h3 style="color: ${COLORS.text}; margin: 0 0 1rem 0; font-size: 16px;">🧘 Mindfulness Practice</h3>
            <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 0.5rem;">
              <div style="flex: 1; height: 8px; background: #e2e8f0; border-radius: 4px;">
                <div style="width: 0%; height: 100%; background: ${COLORS.primary}; border-radius: 4px;"></div>
              </div>
              <span style="font-size: 14px; color: ${COLORS.textSecondary};">0/7 days</span>
            </div>
            <p style="font-size: 14px; color: ${COLORS.textSecondary}; margin: 0;">Weekly mindfulness goal progress</p>
          </div>
          
          <div style="background: white; border-radius: 12px; padding: 1.5rem; border: 1px solid #e2e8f0;">
            <h3 style="color: ${COLORS.text}; margin: 0 0 1rem 0; font-size: 16px;">💪 Coping Strategies Used</h3>
            <div style="text-align: center; color: ${COLORS.textSecondary};">
              <div style="font-size: 24px; margin-bottom: 0.5rem;">🎯</div>
              <div style="font-size: 14px;">Log your coping strategies to track what works best for you</div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  renderMeditationTab(): string {
    return `
      <div>
        <h2 style="color: ${COLORS.text}; margin-bottom: 1.5rem;">🧘 Guided Meditation & Mindfulness</h2>
        <p style="color: ${COLORS.textSecondary}; margin-bottom: 2rem;">Reduce stress and improve mental well-being through guided meditation and mindfulness exercises.</p>
        
        <!-- Quick Start Options -->
        <div style="background: linear-gradient(135deg, #f0fdf4, #ecfdf5); border-radius: 12px; padding: 1.5rem; margin-bottom: 2rem; border: 2px solid ${COLORS.success};">
          <h3 style="color: ${COLORS.success}; margin: 0 0 1rem 0;">🌟 Quick Start Sessions</h3>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 1rem;">
            <button style="background: white; border: 2px solid ${COLORS.success}; color: ${COLORS.success}; padding: 12px; border-radius: 8px; cursor: pointer; text-align: center; font-weight: 600;">
              3 min<br><small style="font-weight: 400;">Breathing</small>
            </button>
            <button style="background: white; border: 2px solid ${COLORS.success}; color: ${COLORS.success}; padding: 12px; border-radius: 8px; cursor: pointer; text-align: center; font-weight: 600;">
              5 min<br><small style="font-weight: 400;">Relaxation</small>
            </button>
            <button style="background: white; border: 2px solid ${COLORS.success}; color: ${COLORS.success}; padding: 12px; border-radius: 8px; cursor: pointer; text-align: center; font-weight: 600;">
              10 min<br><small style="font-weight: 400;">Mindfulness</small>
            </button>
            <button style="background: white; border: 2px solid ${COLORS.success}; color: ${COLORS.success}; padding: 12px; border-radius: 8px; cursor: pointer; text-align: center; font-weight: 600;">
              15 min<br><small style="font-weight: 400;">Sleep</small>
            </button>
          </div>
        </div>
        
        <!-- Meditation Programs -->
        <div style="display: grid; gap: 1.5rem; margin-bottom: 2rem;">
          <div style="background: white; border-radius: 12px; padding: 1.5rem; border-left: 4px solid #0ea5e9;">
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
              <h3 style="color: #0ea5e9; margin: 0; font-size: 18px;">🧘‍♀️ Stress Relief Program</h3>
              <span style="background: #e0f2fe; color: #0369a1; padding: 4px 12px; border-radius: 6px; font-size: 12px; font-weight: 600;">7 Days</span>
            </div>
            <p style="color: ${COLORS.textSecondary}; margin: 0 0 1rem 0; line-height: 1.6;">A week-long guided program to build stress management skills through progressive meditation techniques.</p>
            <div style="display: flex; gap: 1rem; align-items: center;">
              <button style="background: #0ea5e9; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; font-weight: 600;">Start Program</button>
              <span style="font-size: 14px; color: ${COLORS.textSecondary};">🎯 Reduces stress by 40% on average</span>
            </div>
          </div>
          
          <div style="background: white; border-radius: 12px; padding: 1.5rem; border-left: 4px solid #7c3aed;">
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
              <h3 style="color: #7c3aed; margin: 0; font-size: 18px;">🌙 Better Sleep Series</h3>
              <span style="background: #faf5ff; color: #7c3aed; padding: 4px 12px; border-radius: 6px; font-size: 12px; font-weight: 600;">10 Sessions</span>
            </div>
            <p style="color: ${COLORS.textSecondary}; margin: 0 0 1rem 0; line-height: 1.6;">Improve sleep quality with bedtime meditations, body scans, and relaxation techniques.</p>
            <div style="display: flex; gap: 1rem; align-items: center;">
              <button style="background: #7c3aed; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; font-weight: 600;">Start Series</button>
              <span style="font-size: 14px; color: ${COLORS.textSecondary};">😴 Fall asleep 60% faster</span>
            </div>
          </div>
          
          <div style="background: white; border-radius: 12px; padding: 1.5rem; border-left: 4px solid ${COLORS.primary};">
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
              <h3 style="color: ${COLORS.primary}; margin: 0; font-size: 18px;">🎯 Focus & Clarity</h3>
              <span style="background: #f0fdfa; color: ${COLORS.primary}; padding: 4px 12px; border-radius: 6px; font-size: 12px; font-weight: 600;">14 Days</span>
            </div>
            <p style="color: ${COLORS.textSecondary}; margin: 0 0 1rem 0; line-height: 1.6;">Enhance concentration and mental clarity with focused attention and mindfulness practices.</p>
            <div style="display: flex; gap: 1rem; align-items: center;">
              <button style="background: ${COLORS.primary}; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; font-weight: 600;">Start Program</button>
              <span style="font-size: 14px; color: ${COLORS.textSecondary};">🧠 Improves focus by 35%</span>
            </div>
          </div>
        </div>
        
        <!-- Meditation Stats -->
        <div style="background: white; border-radius: 12px; padding: 1.5rem; border: 1px solid #e2e8f0;">
          <h3 style="color: ${COLORS.text}; margin: 0 0 1rem 0;">📈 Your Meditation Journey</h3>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem;">
            <div style="text-align: center; padding: 1rem;">
              <div style="font-size: 24px; font-weight: 700; color: ${COLORS.primary}; margin-bottom: 0.5rem;">0</div>
              <div style="font-size: 14px; color: ${COLORS.textSecondary};">Total Minutes</div>
            </div>
            <div style="text-align: center; padding: 1rem;">
              <div style="font-size: 24px; font-weight: 700; color: #7c3aed; margin-bottom: 0.5rem;">0</div>
              <div style="font-size: 14px; color: ${COLORS.textSecondary};">Sessions</div>
            </div>
            <div style="text-align: center; padding: 1rem;">
              <div style="font-size: 24px; font-weight: 700; color: ${COLORS.success}; margin-bottom: 0.5rem;">0</div>
              <div style="font-size: 14px; color: ${COLORS.textSecondary};">Day Streak</div>
            </div>
            <div style="text-align: center; padding: 1rem;">
              <div style="font-size: 24px; font-weight: 700; color: #f59e0b; margin-bottom: 0.5rem;">--</div>
              <div style="font-size: 14px; color: ${COLORS.textSecondary};">Avg Stress Reduction</div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  renderWearablesTab(): string {
    return `
      <div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
          <div>
            <h2 style="color: ${COLORS.text}; margin: 0;">🧠 Performance Optimization & Wellness Support</h2>
            <p style="color: ${COLORS.textSecondary}; margin: 0.5rem 0 0 0;">Advanced Bluetooth wearable integration with digital biomarker analysis for work pressure, focus patterns, engagement levels, and resilience tracking</p>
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
        
        <!-- Core Biomarker Dashboard -->
        <div style="background: white; border-radius: 16px; padding: 2rem; margin-bottom: 2rem; border: 1px solid #e2e8f0;">
          <h3 style="color: ${COLORS.text}; margin: 0 0 1.5rem 0; font-size: 20px;">📊 Digital Biomarker Tracking</h3>
          <p style="color: ${COLORS.textSecondary}; margin: 0 0 2rem 0;">Real-time physiological and behavioral signals for performance wellness assessment</p>
          
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 2rem;">
            <div style="background: linear-gradient(135deg, #fef2f2, #fde8e8); border-radius: 12px; padding: 1.5rem; border-left: 4px solid #dc2626;">
              <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                <span style="font-size: 20px;">❤️</span>
                <h4 style="color: #dc2626; margin: 0; font-size: 14px; font-weight: 600;">Heart Rate & HRV</h4>
              </div>
              <div style="font-size: 24px; font-weight: 700; color: #dc2626; margin-bottom: 0.25rem;">--</div>
              <div style="font-size: 12px; color: #7f1d1d;">Stress • Burnout • Recovery</div>
            </div>
            
            <div style="background: linear-gradient(135deg, #f0f9ff, #dbeafe); border-radius: 12px; padding: 1.5rem; border-left: 4px solid #0ea5e9;">
              <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                <span style="font-size: 20px;">😴</span>
                <h4 style="color: #0ea5e9; margin: 0; font-size: 14px; font-weight: 600;">Sleep Stages</h4>
              </div>
              <div style="font-size: 24px; font-weight: 700; color: #0ea5e9; margin-bottom: 0.25rem;">--</div>
              <div style="font-size: 12px; color: #0c4a6e;">REM • Deep Sleep Quality</div>
            </div>
            
            <div style="background: linear-gradient(135deg, #f0fdf4, #dcfce7); border-radius: 12px; padding: 1.5rem; border-left: 4px solid #16a34a;">
              <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                <span style="font-size: 20px;">⚡</span>
                <h4 style="color: #16a34a; margin: 0; font-size: 14px; font-weight: 600;">EDA Activity</h4>
              </div>
              <div style="font-size: 24px; font-weight: 700; color: #16a34a; margin-bottom: 0.25rem;">--</div>
              <div style="font-size: 12px; color: #14532d;">Stress Spikes • Arousal</div>
            </div>
            
            <div style="background: linear-gradient(135deg, #fef7ff, #fae8ff); border-radius: 12px; padding: 1.5rem; border-left: 4px solid #a855f7;">
              <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                <span style="font-size: 20px;">🚶</span>
                <h4 style="color: #a855f7; margin: 0; font-size: 14px; font-weight: 600;">Movement Patterns</h4>
              </div>
              <div style="font-size: 24px; font-weight: 700; color: #a855f7; margin-bottom: 0.25rem;">--</div>
              <div style="font-size: 12px; color: #581c87;">Activity • Inactivity Markers</div>
            </div>
            
            <div style="background: linear-gradient(135deg, #fffbeb, #fef3c7); border-radius: 12px; padding: 1.5rem; border-left: 4px solid #f59e0b;">
              <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                <span style="font-size: 20px;">🫁</span>
                <h4 style="color: #f59e0b; margin: 0; font-size: 14px; font-weight: 600;">Respiratory Rate</h4>
              </div>
              <div style="font-size: 24px; font-weight: 700; color: #f59e0b; margin-bottom: 0.25rem;">--</div>
              <div style="font-size: 12px; color: #92400e;">Breathing • Panic Signals</div>
            </div>
            
            <div style="background: linear-gradient(135deg, #ecfdf5, #d1fae5); border-radius: 12px; padding: 1.5rem; border-left: 4px solid ${COLORS.primary};">
              <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                <span style="font-size: 20px;">🩸</span>
                <h4 style="color: ${COLORS.primary}; margin: 0; font-size: 14px; font-weight: 600;">SpO₂ Levels</h4>
              </div>
              <div style="font-size: 24px; font-weight: 700; color: ${COLORS.primary}; margin-bottom: 0.25rem;">--</div>
              <div style="font-size: 12px; color: #134e4a;">Oxygen Saturation</div>
            </div>
          </div>
          
          <!-- Early Warning Signals ---->
          <div style="background: linear-gradient(135deg, #fef7ff, #fae8ff); border-radius: 12px; padding: 1.5rem; border: 2px solid #a855f7;">
            <h4 style="color: #7c3aed; margin: 0 0 1rem 0; font-size: 16px;">🚨 Early Warning Detection</h4>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1rem;">
              <div style="background: white; padding: 1rem; border-radius: 8px; border-left: 3px solid #dc2626;">
                <div style="font-weight: 600; color: #dc2626; font-size: 14px; margin-bottom: 0.25rem;">⚠️ Focus/Energy Risk</div>
                <div style="font-size: 12px; color: #6b7280;">Low HRV + Frequent Stress Spikes</div>
              </div>
              <div style="background: white; padding: 1rem; border-radius: 8px; border-left: 3px solid #0ea5e9;">
                <div style="font-weight: 600; color: #0ea5e9; font-size: 14px; margin-bottom: 0.25rem;">😔 Engagement/Resilience Risk</div>
                <div style="font-size: 12px; color: #6b7280;">Fragmented Sleep + Poor REM</div>
              </div>
              <div style="background: white; padding: 1rem; border-radius: 8px; border-left: 3px solid #f59e0b;">
                <div style="font-weight: 600; color: #f59e0b; font-size: 14px; margin-bottom: 0.25rem;">🧠 Performance Decline Risk</div>
                <div style="font-size: 12px; color: #6b7280;">Slowdown + Irregular Activity</div>
              </div>
            </div>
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

        <!-- Brand-Specific Device Integration -->
        <div style="background: white; border-radius: 16px; padding: 2rem; margin-bottom: 2rem; border: 1px solid #e2e8f0;">
          <h3 style="color: ${COLORS.text}; margin: 0 0 1rem 0; font-size: 20px;">🔗 Premium Wearable Integration</h3>
          <p style="color: ${COLORS.textSecondary}; margin: 0 0 2rem 0;">Connect with leading wearable brands via OAuth authentication and vendor APIs</p>
          
          <div style="display: grid; gap: 1.5rem; margin-bottom: 2rem;">
            <!-- Fitbit Integration -->
            <div style="background: linear-gradient(135deg, #f0f9ff, #dbeafe); border-radius: 12px; padding: 1.5rem; border: 2px solid #0ea5e9;">
              <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
                <div style="display: flex; align-items: center; gap: 1rem;">
                  <div style="background: #0ea5e9; border-radius: 12px; padding: 12px;">
                    <span style="font-size: 24px; color: white;">⌚</span>
                  </div>
                  <div>
                    <h4 style="color: #0369a1; margin: 0; font-size: 18px; font-weight: 700;">Fitbit (Sense, Versa, Charge)</h4>
                    <div style="color: #0c4a6e; font-size: 12px; margin-top: 2px;">OAuth 2.0 • Fitbit Web API • Premium Insights</div>
                  </div>
                </div>
                <span style="background: #dbeafe; color: #0369a1; padding: 4px 12px; border-radius: 6px; font-size: 12px; font-weight: 600;">EDA Enabled</span>
              </div>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.75rem; margin-bottom: 1rem;">
                <div style="background: white; padding: 8px 12px; border-radius: 6px; font-size: 13px; color: #0369a1; text-align: center;">⚡ EDA Stress Score</div>
                <div style="background: white; padding: 8px 12px; border-radius: 6px; font-size: 13px; color: #0369a1; text-align: center;">😴 Sleep Staging</div>
                <div style="background: white; padding: 8px 12px; border-radius: 6px; font-size: 13px; color: #0369a1; text-align: center;">🧘 Mindfulness Prompts</div>
                <div style="background: white; padding: 8px 12px; border-radius: 6px; font-size: 13px; color: #0369a1; text-align: center;">❤️ HRV Analysis</div>
              </div>
              <button onclick="window.connectFitbit && window.connectFitbit()" style="background: #0ea5e9; color: white; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-weight: 600; width: 100%;">
                🔗 Connect Fitbit Account
              </button>
            </div>

            <!-- Apple Watch Integration -->
            <div style="background: linear-gradient(135deg, #f9fafb, #f3f4f6); border-radius: 12px; padding: 1.5rem; border: 2px solid #6b7280;">
              <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
                <div style="display: flex; align-items: center; gap: 1rem;">
                  <div style="background: #1f2937; border-radius: 12px; padding: 12px; display: flex; align-items: center; justify-content: center;">
                    <i class="fas fa-watch" style="font-size: 24px; color: white;"></i>
                  </div>
                  <div>
                    <h4 style="color: #1f2937; margin: 0; font-size: 18px; font-weight: 700;">Apple Watch (Series, Ultra, SE)</h4>
                    <div style="color: #6b7280; font-size: 12px; margin-top: 2px;">HealthKit API • iOS Integration • Behavioral Analytics</div>
                  </div>
                </div>
                <span style="background: #f3f4f6; color: #1f2937; padding: 4px 12px; border-radius: 6px; font-size: 12px; font-weight: 600;">iOS Required</span>
              </div>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.75rem; margin-bottom: 1rem;">
                <div style="background: white; padding: 8px 12px; border-radius: 6px; font-size: 13px; color: #1f2937; text-align: center;">❤️ HR/HRV Monitoring</div>
                <div style="background: white; padding: 8px 12px; border-radius: 6px; font-size: 13px; color: #1f2937; text-align: center;">😴 Sleep Tracking</div>
                <div style="background: white; padding: 8px 12px; border-radius: 6px; font-size: 13px; color: #1f2937; text-align: center;">🧘 Mindfulness App</div>
                <div style="background: white; padding: 8px 12px; border-radius: 6px; font-size: 13px; color: #1f2937; text-align: center;">⌨️ Typing Speed Analysis</div>
              </div>
              <button onclick="window.connectAppleWatch && window.connectAppleWatch()" style="background: #1f2937; color: white; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-weight: 600; width: 100%; display: flex; align-items: center; justify-content: center; gap: 12px;">
                <i class="fas fa-watch" style="font-size: 16px; color: white;"></i>
                Connect Apple HealthKit
              </button>
            </div>

            <!-- Garmin Integration -->
            <div style="background: linear-gradient(135deg, #fef7ff, #fae8ff); border-radius: 12px; padding: 1.5rem; border: 2px solid #a855f7;">
              <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
                <div style="display: flex; align-items: center; gap: 1rem;">
                  <div style="background: #a855f7; border-radius: 12px; padding: 12px;">
                    <span style="font-size: 24px; color: white;">🏃</span>
                  </div>
                  <div>
                    <h4 style="color: #7c3aed; margin: 0; font-size: 18px; font-weight: 700;">Garmin (Venu, Fenix, Forerunner)</h4>
                    <div style="color: #a855f7; font-size: 12px; margin-top: 2px;">Connect IQ • Garmin Health API • Body Battery™</div>
                  </div>
                </div>
                <span style="background: #fae8ff; color: #7c3aed; padding: 4px 12px; border-radius: 6px; font-size: 12px; font-weight: 600;">Body Battery™</span>
              </div>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.75rem; margin-bottom: 1rem;">
                <div style="background: white; padding: 8px 12px; border-radius: 6px; font-size: 13px; color: #7c3aed; text-align: center;">🔋 Body Battery™</div>
                <div style="background: white; padding: 8px 12px; border-radius: 6px; font-size: 13px; color: #7c3aed; text-align: center;">😤 Stress Tracking</div>
                <div style="background: white; padding: 8px 12px; border-radius: 6px; font-size: 13px; color: #7c3aed; text-align: center;">🫁 Respiration Rate</div>
                <div style="background: white; padding: 8px 12px; border-radius: 6px; font-size: 13px; color: #7c3aed; text-align: center;">🩸 Pulse Ox</div>
              </div>
              <button onclick="window.connectGarmin && window.connectGarmin()" style="background: #a855f7; color: white; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-weight: 600; width: 100%;">
                🔗 Connect Garmin Account
              </button>
            </div>

            <!-- Google Pixel Watch Integration -->
            <div style="background: linear-gradient(135deg, #f0fdf4, #dcfce7); border-radius: 12px; padding: 1.5rem; border: 2px solid #16a34a;">
              <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
                <div style="display: flex; align-items: center; gap: 1rem;">
                  <div style="background: #16a34a; border-radius: 12px; padding: 12px;">
                    <span style="font-size: 24px; color: white;">🤖</span>
                  </div>
                  <div>
                    <h4 style="color: #15803d; margin: 0; font-size: 18px; font-weight: 700;">Google Pixel Watch</h4>
                    <div style="color: #16a34a; font-size: 12px; margin-top: 2px;">Google Fit API • Fitbit Backend • AI Ecosystem</div>
                  </div>
                </div>
                <span style="background: #dcfce7; color: #15803d; padding: 4px 12px; border-radius: 6px; font-size: 12px; font-weight: 600;">AI Enhanced</span>
              </div>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.75rem; margin-bottom: 1rem;">
                <div style="background: white; padding: 8px 12px; border-radius: 6px; font-size: 13px; color: #15803d; text-align: center;">🤖 Google AI Insights</div>
                <div style="background: white; padding: 8px 12px; border-radius: 6px; font-size: 13px; color: #15803d; text-align: center;">⚡ Fitbit Premium</div>
                <div style="background: white; padding: 8px 12px; border-radius: 6px; font-size: 13px; color: #15803d; text-align: center;">😤 Stress Insights</div>
                <div style="background: white; padding: 8px 12px; border-radius: 6px; font-size: 13px; color: #15803d; text-align: center;">🏃 Activity Tracking</div>
              </div>
              <button onclick="window.connectGoogleFit && window.connectGoogleFit()" style="background: #16a34a; color: white; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-weight: 600; width: 100%;">
                🔗 Connect Google Fit
              </button>
            </div>
          </div>
        </div>

        <!-- Biofeedback Interventions -->
        <div style="background: linear-gradient(135deg, #f0fdfa, #ecfeff); border-radius: 16px; padding: 2rem; margin-bottom: 2rem; border: 2px solid ${COLORS.primary};">
          <h3 style="color: ${COLORS.primary}; margin: 0 0 1rem 0; font-size: 20px;">🎯 Biofeedback Interventions</h3>
          <p style="color: ${COLORS.text}; margin: 0 0 1.5rem 0;">Real-time interventions based on your physiological data</p>
          
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem;">
            <div style="background: white; padding: 1.5rem; border-radius: 12px; border-left: 4px solid #06b6d4;">
              <h4 style="color: #0891b2; margin: 0 0 0.5rem 0; font-size: 16px;">🫁 Breathing Guidance</h4>
              <p style="color: ${COLORS.textSecondary}; font-size: 14px; margin: 0 0 1rem 0;">Triggered by elevated stress or irregular HRV patterns</p>
              <button style="background: #06b6d4; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px;">Start 4-7-8 Breathing</button>
            </div>
            
            <div style="background: white; padding: 1.5rem; border-radius: 12px; border-left: 4px solid #8b5cf6;">
              <h4 style="color: #7c3aed; margin: 0 0 0.5rem 0; font-size: 16px;">🧘 Mindfulness Alerts</h4>
              <p style="color: ${COLORS.textSecondary}; font-size: 14px; margin: 0 0 1rem 0;">Smart notifications during high-stress detection periods</p>
              <button style="background: #8b5cf6; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px;">Enable Smart Alerts</button>
            </div>
            
            <div style="background: white; padding: 1.5rem; border-radius: 12px; border-left: 4px solid #10b981;">
              <h4 style="color: #059669; margin: 0 0 0.5rem 0; font-size: 16px;">🚶 Activity Reminders</h4>
              <p style="color: ${COLORS.textSecondary}; font-size: 14px; margin: 0 0 1rem 0;">Movement prompts during prolonged inactivity periods</p>
              <button style="background: #10b981; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px;">Set Movement Goals</button>
            </div>
            
            <div style="background: white; padding: 1.5rem; border-radius: 12px; border-left: 4px solid #f59e0b;">
              <h4 style="color: #d97706; margin: 0 0 0.5rem 0; font-size: 16px;">🎵 Meditation Nudges</h4>
              <p style="color: ${COLORS.textSecondary}; font-size: 14px; margin: 0 0 1rem 0;">Personalized meditation recommendations based on stress patterns</p>
              <button onclick="window.showTab && window.showTab('meditation')" style="background: #f59e0b; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px;">View Meditations</button>
            </div>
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
        
        <!-- Privacy, Security & Compliance -->
        <div style="background: white; border-radius: 16px; padding: 2rem; margin-bottom: 2rem; border: 2px solid #dc2626;">
          <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1.5rem;">
            <div style="background: #dc2626; border-radius: 12px; padding: 12px;">
              <span style="font-size: 24px; color: white;">🔒</span>
            </div>
            <div>
              <h3 style="color: #dc2626; margin: 0; font-size: 20px;">Privacy, Security & Compliance</h3>
              <p style="color: #7f1d1d; font-size: 14px; margin: 2px 0 0 0;">GDPR • HIPAA • Quebec Law 25 • End-to-End Encryption</p>
            </div>
          </div>
          
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
            <div style="background: linear-gradient(135deg, #fef2f2, #fde8e8); padding: 1.5rem; border-radius: 12px; border-left: 4px solid #dc2626;">
              <h4 style="color: #dc2626; margin: 0 0 0.5rem 0; font-size: 16px;">🔐 Data Encryption</h4>
              <p style="color: #7f1d1d; font-size: 14px; margin: 0;">All Bluetooth and cloud data encrypted with AES-256. Zero-knowledge architecture ensures only you can access your health data.</p>
            </div>
            
            <div style="background: linear-gradient(135deg, #f0f9ff, #dbeafe); padding: 1.5rem; border-radius: 12px; border-left: 4px solid #0ea5e9;">
              <h4 style="color: #0ea5e9; margin: 0 0 0.5rem 0; font-size: 16px;">📋 User Consent</h4>
              <p style="color: #0c4a6e; font-size: 14px; margin: 0;">Granular consent management. Control exactly what data is collected, how it's used, and when it's shared.</p>
            </div>
            
            <div style="background: linear-gradient(135deg, #f0fdf4, #dcfce7); padding: 1.5rem; border-radius: 12px; border-left: 4px solid #16a34a;">
              <h4 style="color: #16a34a; margin: 0 0 0.5rem 0; font-size: 16px;">🗂️ Data Rights</h4>
              <p style="color: #14532d; font-size: 14px; margin: 0;">Full GDPR compliance with data portability, right to erasure, and transparent processing activities.</p>
            </div>
          </div>
          
          <div style="background: #fef7ff; border: 2px solid #a855f7; border-radius: 12px; padding: 1.5rem; margin-bottom: 1rem;">
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.75rem;">
              <span style="font-size: 20px;">⚕️</span>
              <h4 style="color: #7c3aed; margin: 0; font-size: 16px; font-weight: 700;">Professional Tool Compliance</h4>
            </div>
            <p style="color: #7c3aed; font-size: 14px; margin: 0 0 1rem 0; line-height: 1.5;">
              <strong>Important:</strong> This app is not a professional assessment tool. Digital biomarker insights are for wellness monitoring and should be validated with a licensed performance consultant. 
              Regulatory approval pending for professional assessment features.
            </p>
            <div style="display: flex; gap: 1rem; flex-wrap: wrap;">
              <button onclick="window.showPrivacyCenter && window.showPrivacyCenter()" style="background: #7c3aed; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px; font-weight: 600;">
                Privacy Center
              </button>
              <button onclick="window.showComplianceInfo && window.showComplianceInfo()" style="background: white; border: 2px solid #7c3aed; color: #7c3aed; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px; font-weight: 600;">
                Compliance Info
              </button>
              <button onclick="window.showDataRights && window.showDataRights()" style="background: white; border: 2px solid #7c3aed; color: #7c3aed; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px; font-weight: 600;">
                Your Data Rights
              </button>
            </div>
          </div>
          
          <!-- Integration API for Future Use -->
          <div style="background: linear-gradient(135deg, #fffbeb, #fef3c7); border: 2px solid #f59e0b; border-radius: 12px; padding: 1.5rem;">
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.75rem;">
              <span style="font-size: 20px;">🔌</span>
              <h4 style="color: #d97706; margin: 0; font-size: 16px; font-weight: 700;">API Integration Layer</h4>
            </div>
            <p style="color: #92400e; font-size: 14px; margin: 0 0 1rem 0;">
              Configurable API endpoints ready for future integration with research institutions, healthcare providers, and insurance partners. 
              All integrations require explicit user consent and follow strict data governance protocols.
            </p>
            <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; font-size: 12px;">
              <span style="background: white; padding: 4px 8px; border-radius: 4px; color: #92400e; border: 1px solid #fed7aa;">Research Integration</span>
              <span style="background: white; padding: 4px 8px; border-radius: 4px; color: #92400e; border: 1px solid #fed7aa;">Performance Metrics</span>
              <span style="background: white; padding: 4px 8px; border-radius: 4px; color: #92400e; border: 1px solid #fed7aa;">Insurance API</span>
              <span style="background: white; padding: 4px 8px; border-radius: 4px; color: #92400e; border: 1px solid #fed7aa;">Data Standards Compliance</span>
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
        <p>Please <a href="/api/login" style="color: ${COLORS.primary};">sign in</a> to access NeuroBridge.</p>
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
    <div style="min-height: 100vh; background: linear-gradient(135deg, rgba(125, 211, 252, 0.1), rgba(134, 239, 172, 0.1), rgba(196, 181, 253, 0.1)); font-family: -apple-system, BlinkMacSystemFont, 'Inter', sans-serif;">
      <!-- Header -->
      <header style="background: rgba(255, 255, 255, 0.95); backdrop-filter: blur(10px); padding: ${SPACING.lg} 0; box-shadow: ${SHADOWS.soft};">
        <div style="max-width: 1200px; margin: 0 auto; padding: 0 ${SPACING.xl}; display: flex; justify-content: space-between; align-items: center;">
          <div style="display: flex; align-items: center; gap: ${SPACING.lg};">
            <div style="
              width: 50px; 
              height: 50px; 
              border-radius: ${RADIUS.lg}; 
              background: linear-gradient(135deg, ${COLORS.primary}, ${COLORS.secondary}); 
              display: flex; 
              align-items: center; 
              justify-content: center;
              animation: float 6s ease-in-out infinite;
              box-shadow: ${SHADOWS.medium};
            ">
              <span style="font-size: 24px; filter: drop-shadow(0 2px 4px rgba(255,255,255,0.3));">🧠</span>
            </div>
            <div style="display: flex; flex-direction: column;">
              <h1 onclick="window.showAboutNeuroBridge && window.showAboutNeuroBridge()" style="margin: 0; font-size: 28px; font-weight: 300; color: ${COLORS.text}; cursor: pointer; letter-spacing: -0.5px; display: flex; align-items: center; gap: 8px;">
                NeuroBridge 
                <span style="display: flex; align-items: center; gap: 4px;">
                  <i class="fas fa-heart" style="color: #dc2626; font-size: 20px;"></i>
                  <i class="fas fa-plus" style="color: #dc2626; font-size: 16px;"></i>
                </span>
              </h1>
              <div style="font-size: 13px; color: ${COLORS.textSecondary}; font-weight: 500;">
                Mental Wellness Platform · powered by <a href="https://www.innovia-technologies.com" target="_blank" style="color: ${COLORS.primary}; text-decoration: none; font-weight: 600;">InnovIA Technology</a>
              </div>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: ${SPACING.lg};">
            <!-- Subscription Status Badge -->
            <div style="
              background: ${(user.subscriptionTier === 'premium') ? 'linear-gradient(135deg, #fbbf24, #f59e0b)' : 'linear-gradient(135deg, ' + COLORS.primary + ', ' + COLORS.primaryDark + ')'}; 
              color: white; 
              padding: ${SPACING.sm} ${SPACING.md}; 
              border-radius: ${RADIUS.lg}; 
              font-size: 12px; 
              font-weight: 600; 
              text-transform: uppercase;
              box-shadow: ${SHADOWS.soft};
              cursor: pointer;
              transition: all 0.2s ease;
            " onclick="window.showSubscriptionModal && window.showSubscriptionModal()" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
              ${(user.subscriptionTier === 'premium') ? '✨ Premium' : '🆓 Free Plan'}
            </div>
            <div style="text-align: right;">
              <div style="color: ${COLORS.text}; font-weight: 600; font-size: 16px;">Hello, ${user.firstName || 'Friend'}</div>
              <div style="color: ${COLORS.textSecondary}; font-size: 14px;">Your wellness journey continues</div>
            </div>
            <button onclick="window.location.href='/api/logout'" style="
              background: linear-gradient(135deg, ${COLORS.danger}, rgba(248, 113, 113, 0.8)); 
              color: white; 
              border: none; 
              padding: ${SPACING.md} ${SPACING.lg}; 
              border-radius: ${RADIUS.lg}; 
              cursor: pointer;
              font-weight: 600;
              box-shadow: ${SHADOWS.soft};
              transition: all 0.2s ease;
            " onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='${SHADOWS.medium}'" onmouseout="this.style.transform='translateY(0px)'; this.style.boxShadow='${SHADOWS.soft}'">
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

// About NeuroBridge Modal Function
window.showAboutNeuroBridge = (): void => {
  // Create modal overlay
  const modalOverlay = document.createElement('div');
  modalOverlay.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.75);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
    backdrop-filter: blur(4px);
  `;

  // Create modal content
  modalOverlay.innerHTML = `
    <div style="
      background: white;
      border-radius: 20px;
      padding: 3rem;
      max-width: 700px;
      max-height: 90vh;
      overflow-y: auto;
      margin: 2rem;
      box-shadow: 0 25px 50px rgba(0, 0, 0, 0.25);
      position: relative;
      animation: slideIn 0.3s ease-out;
    ">
      <button onclick="this.closest('div[style*=\"position: fixed\"]').remove()" 
              style="position: absolute; top: 1rem; right: 1rem; background: none; border: none; font-size: 24px; cursor: pointer; color: #6b7280; padding: 8px;">
        ×
      </button>
      
      <!-- Header -->
      <div style="text-align: center; margin-bottom: 2rem;">
        <div style="background: linear-gradient(135deg, ${COLORS.primary}, #0d9488); background-clip: text; -webkit-background-clip: text; color: transparent;">
          <h1 style="font-size: 36px; font-weight: 800; margin: 0 0 0.5rem 0;">NeuroBridge</h1>
        </div>
        <p style="color: ${COLORS.textSecondary}; font-size: 18px; margin: 0;">Mental Health Early Detection & Wellness Support Platform</p>
      </div>

      <!-- About Section -->
      <div style="background: linear-gradient(135deg, #f0fdfa, #ecfeff); padding: 2rem; border-radius: 16px; margin-bottom: 2rem; border-left: 4px solid ${COLORS.primary};">
        <h2 style="color: ${COLORS.primary}; font-size: 20px; margin: 0 0 1rem 0; display: flex; align-items: center; gap: 0.5rem;">
          <span style="font-size: 24px;">🧠</span> What is NeuroBridge?
        </h2>
        <p style="color: ${COLORS.text}; line-height: 1.7; margin: 0;">
          NeuroBridge is a privacy-first, AI-powered mental health platform that revolutionizes early detection and intervention for anxiety, depression, and PTSD. 
          By integrating advanced wearable technologies with conversational AI, we provide personalized, real-time mental health support while maintaining the highest standards of privacy and clinical oversight.
        </p>
      </div>

      <!-- Vision Section -->
      <div style="background: linear-gradient(135deg, #fef7ff, #fae8ff); padding: 2rem; border-radius: 16px; margin-bottom: 2rem; border-left: 4px solid #a855f7;">
        <h2 style="color: #7c3aed; font-size: 20px; margin: 0 0 1rem 0; display: flex; align-items: center; gap: 0.5rem;">
          <span style="font-size: 24px;">🔮</span> Our Vision
        </h2>
        <p style="color: ${COLORS.text}; line-height: 1.7; margin: 0 0 1rem 0;">
          <strong>A world where mental health challenges are detected early and addressed proactively, before they become crises.</strong>
        </p>
        <p style="color: ${COLORS.textSecondary}; line-height: 1.7; margin: 0; font-style: italic;">
          We envision a future where technology serves as a compassionate bridge between individuals and mental wellness, empowering people to understand their mental health patterns and take proactive steps toward healing.
        </p>
      </div>

      <!-- Mission Section -->
      <div style="background: linear-gradient(135deg, #f0f9ff, #dbeafe); padding: 2rem; border-radius: 16px; margin-bottom: 2rem; border-left: 4px solid #0ea5e9;">
        <h2 style="color: #0369a1; font-size: 20px; margin: 0 0 1rem 0; display: flex; align-items: center; gap: 0.5rem;">
          <span style="font-size: 24px;">🎯</span> Our Mission
        </h2>
        <div style="color: ${COLORS.text}; line-height: 1.7;">
          <p style="margin: 0 0 1rem 0;">
            <strong>To democratize access to performance wellness support through innovative technology while preserving human dignity and privacy.</strong>
          </p>
          <ul style="margin: 0; padding-left: 1.5rem; color: ${COLORS.textSecondary};">
            <li style="margin-bottom: 0.5rem;"><strong>Early Detection:</strong> Identify performance patterns before they escalate into issues</li>
            <li style="margin-bottom: 0.5rem;"><strong>Personalized Care:</strong> Provide tailored interventions based on individual physiological and behavioral data</li>
            <li style="margin-bottom: 0.5rem;"><strong>Privacy Protection:</strong> Maintain the highest standards of data security and user consent</li>
            <li style="margin-bottom: 0.5rem;"><strong>Professional Integration:</strong> Bridge the gap between personal wellness and professional consultation</li>
            <li><strong>Global Accessibility:</strong> Make performance wellness support available across languages and cultures</li>
          </ul>
        </div>
      </div>

      <!-- Societal Impact Section -->
      <div style="background: linear-gradient(135deg, #f0fdf4, #dcfce7); padding: 2rem; border-radius: 16px; margin-bottom: 2rem; border-left: 4px solid #16a34a;">
        <h2 style="color: #15803d; font-size: 20px; margin: 0 0 1rem 0; display: flex; align-items: center; gap: 0.5rem;">
          <span style="font-size: 24px;">🌍</span> Creating Societal Impact
        </h2>
        <div style="color: ${COLORS.text}; line-height: 1.7;">
          <div style="display: grid; gap: 1rem; margin-bottom: 1.5rem;">
            <div style="background: white; padding: 1rem; border-radius: 8px; border-left: 3px solid #16a34a;">
              <h4 style="color: #15803d; margin: 0 0 0.5rem 0; font-size: 16px;">🏥 Support System Relief</h4>
              <p style="margin: 0; color: ${COLORS.textSecondary}; font-size: 14px;">Reducing crisis interventions through early detection and prevention, alleviating pressure on wellness support services.</p>
            </div>
            <div style="background: white; padding: 1rem; border-radius: 8px; border-left: 3px solid #16a34a;">
              <h4 style="color: #15803d; margin: 0 0 0.5rem 0; font-size: 16px;">👥 Community Empowerment</h4>
              <p style="margin: 0; color: ${COLORS.textSecondary}; font-size: 14px;">Serving underserved populations including Indigenous communities, veterans, and youth with culturally sensitive support.</p>
            </div>
            <div style="background: white; padding: 1rem; border-radius: 8px; border-left: 3px solid #16a34a;">
              <h4 style="color: #15803d; margin: 0 0 0.5rem 0; font-size: 16px;">💼 Workplace Wellness</h4>
              <p style="margin: 0; color: ${COLORS.textSecondary}; font-size: 14px;">Supporting employers in creating mentally healthy work environments through data-driven insights and interventions.</p>
            </div>
          </div>
          
          <div style="background: #ecfdf5; padding: 1.5rem; border-radius: 12px; border: 2px solid #16a34a;">
            <h4 style="color: #15803d; margin: 0 0 1rem 0; font-size: 16px; text-align: center;">🏆 Our Commitment to Change</h4>
            <p style="margin: 0; color: #14532d; text-align: center; font-weight: 600; font-style: italic;">
              "We believe that performance wellness is a fundamental human right. Through innovative technology and compassionate design, 
              NeuroBridge is building a future where no one struggles in silence, and everyone has access to the support they need to thrive."
            </p>
          </div>
        </div>
      </div>

      <!-- Powered By -->
      <div style="text-align: center; padding-top: 1rem; border-top: 1px solid #e5e7eb;">
        <p style="color: ${COLORS.textSecondary}; font-size: 14px; margin: 0;">
          Proudly developed by <a href="https://www.innovia-technologies.com" target="_blank" style="color: ${COLORS.primary}; font-weight: 600; text-decoration: none;">InnovIA Technology</a>
        </p>
      </div>
    </div>
  `;

  // Add modal to document
  document.body.appendChild(modalOverlay);

  // Close modal when clicking outside
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) {
      modalOverlay.remove();
    }
  });

  // Add wellness animations CSS
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn {
      from {
        opacity: 0;
        transform: translateY(-30px) scale(0.95);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }
    @keyframes breathe {
      0%, 100% {
        transform: scale(1);
        opacity: 0.8;
      }
      50% {
        transform: scale(1.1);
        opacity: 1;
      }
    }
    @keyframes pulse {
      0%, 100% {
        transform: scale(1);
      }
      50% {
        transform: scale(1.05);
      }
    }
    @keyframes float {
      0%, 100% {
        transform: translateY(0px);
      }
      50% {
        transform: translateY(-10px);
      }
    }
  `;
  document.head.appendChild(style);
};

// Subscription modal functionality
window.showSubscriptionModal = (): void => {
  const modalOverlay = document.createElement('div');
  modalOverlay.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.7);
    backdrop-filter: blur(8px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
    opacity: 0;
    transition: opacity 0.3s ease;
  `;

  // Get user subscription tier (default to 'free' if not available)
  const userTier = (window as any).currentUser?.subscriptionTier || 'free';
  const isPremium = userTier === 'premium';

  modalOverlay.innerHTML = `
    <div style="
      background: linear-gradient(135deg, #ffffff, #fafafa);
      border-radius: 20px;
      padding: 2.5rem;
      width: 90%;
      max-width: 700px;
      max-height: 80vh;
      overflow-y: auto;
      box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);
      transform: scale(0.9);
      transition: transform 0.3s ease;
      border: 1px solid rgba(255, 255, 255, 0.2);
    ">
      <div style="text-align: center; margin-bottom: 2rem;">
        <h2 style="
          margin: 0 0 1rem 0;
          font-size: 2rem;
          font-weight: 300;
          color: #1f2937;
          letter-spacing: -0.5px;
        ">Choose Your Plan</h2>
        <p style="
          margin: 0;
          color: #6b7280;
          font-size: 1.1rem;
          line-height: 1.6;
        ">Unlock your full wellness potential with personalized AI coaching</p>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin-bottom: 2rem;">
        
        <!-- Free Plan -->
        <div style="
          background: ${isPremium ? '#f3f4f6' : 'linear-gradient(135deg, #3b82f6, #1d4ed8)'};
          color: ${isPremium ? '#374151' : 'white'};
          border-radius: 16px;
          padding: 2rem;
          text-align: center;
          position: relative;
          border: ${isPremium ? '2px solid #e5e7eb' : '3px solid #60a5fa'};
          opacity: ${isPremium ? '0.7' : '1'};
        ">
          ${!isPremium ? '<div style="position: absolute; top: -12px; left: 50%; transform: translateX(-50%); background: #10b981; color: white; padding: 6px 16px; border-radius: 20px; font-size: 12px; font-weight: 600; text-transform: uppercase;">Current Plan</div>' : ''}
          
          <div style="font-size: 2rem; margin-bottom: 1rem;">🆓</div>
          <h3 style="margin: 0 0 0.5rem 0; font-size: 1.5rem; font-weight: 600;">Free Plan</h3>
          <div style="font-size: 2rem; font-weight: 300; margin-bottom: 1.5rem;">
            $0<span style="font-size: 1rem; opacity: 0.8;">/month</span>
          </div>
          
          <div style="text-align: left; margin-bottom: 2rem; font-size: 0.95rem; line-height: 1.8;">
            <div style="display: flex; align-items: center; margin-bottom: 0.5rem;">
              <span style="color: #10b981; margin-right: 0.5rem;">✓</span>
              Basic chatbot access
            </div>
            <div style="display: flex; align-items: center; margin-bottom: 0.5rem;">
              <span style="color: #10b981; margin-right: 0.5rem;">✓</span>
              Daily mood tracking
            </div>
            <div style="display: flex; align-items: center; margin-bottom: 0.5rem;">
              <span style="color: #10b981; margin-right: 0.5rem;">✓</span>
              Wellness check-ins
            </div>
            <div style="display: flex; align-items: center; margin-bottom: 0.5rem;">
              <span style="color: #10b981; margin-right: 0.5rem;">✓</span>
              Basic mindfulness exercises
            </div>
          </div>
        </div>

        <!-- Premium Plan -->
        <div style="
          background: ${isPremium ? 'linear-gradient(135deg, #fbbf24, #f59e0b)' : 'linear-gradient(135deg, #fbbf24, #f59e0b)'};
          color: white;
          border-radius: 16px;
          padding: 2rem;
          text-align: center;
          position: relative;
          border: 3px solid #fcd34d;
          transform: ${isPremium ? 'scale(1.05)' : 'scale(1)'};
          box-shadow: 0 10px 25px rgba(251, 191, 36, 0.3);
        ">
          ${isPremium ? '<div style="position: absolute; top: -12px; left: 50%; transform: translateX(-50%); background: #10b981; color: white; padding: 6px 16px; border-radius: 20px; font-size: 12px; font-weight: 600; text-transform: uppercase;">Current Plan</div>' : '<div style="position: absolute; top: -12px; left: 50%; transform: translateX(-50%); background: #ef4444; color: white; padding: 6px 16px; border-radius: 20px; font-size: 12px; font-weight: 600; text-transform: uppercase;">Most Popular</div>'}
          
          <div style="font-size: 2rem; margin-bottom: 1rem;">✨</div>
          <h3 style="margin: 0 0 0.5rem 0; font-size: 1.5rem; font-weight: 600;">Premium Plan</h3>
          <div style="font-size: 2rem; font-weight: 300; margin-bottom: 1.5rem;">
            $9.99<span style="font-size: 1rem; opacity: 0.8;">/month</span>
          </div>
          
          <div style="text-align: left; margin-bottom: 2rem; font-size: 0.95rem; line-height: 1.8;">
            <div style="display: flex; align-items: center; margin-bottom: 0.5rem;">
              <span style="color: #ffffff; margin-right: 0.5rem;">✓</span>
              Everything in Free Plan
            </div>
            <div style="display: flex; align-items: center; margin-bottom: 0.5rem;">
              <span style="color: #ffffff; margin-right: 0.5rem;">✨</span>
              Personalized AI coaching
            </div>
            <div style="display: flex; align-items: center; margin-bottom: 0.5rem;">
              <span style="color: #ffffff; margin-right: 0.5rem;">⌚</span>
              Wearable device integration
            </div>
            <div style="display: flex; align-items: center; margin-bottom: 0.5rem;">
              <span style="color: #ffffff; margin-right: 0.5rem;">📊</span>
              PDF wellness reports
            </div>
            <div style="display: flex; align-items: center; margin-bottom: 0.5rem;">
              <span style="color: #ffffff; margin-right: 0.5rem;">👨‍👩‍👧</span>
              Family monitoring dashboard
            </div>
            <div style="display: flex; align-items: center; margin-bottom: 0.5rem;">
              <span style="color: #ffffff; margin-right: 0.5rem;">🎯</span>
              Advanced analytics & insights
            </div>
          </div>

          ${!isPremium ? `
            <button onclick="window.upgradeToPremium && window.upgradeToPremium()" style="
              background: rgba(255, 255, 255, 0.2);
              color: white;
              border: 2px solid rgba(255, 255, 255, 0.3);
              padding: 12px 24px;
              border-radius: 8px;
              cursor: pointer;
              font-weight: 600;
              font-size: 1rem;
              width: 100%;
              backdrop-filter: blur(10px);
              transition: all 0.2s ease;
            " onmouseover="this.style.background='rgba(255, 255, 255, 0.3)'" onmouseout="this.style.background='rgba(255, 255, 255, 0.2)'">
              Upgrade to Premium
            </button>
          ` : `
            <div style="
              background: rgba(255, 255, 255, 0.2);
              color: white;
              padding: 12px 24px;
              border-radius: 8px;
              font-weight: 600;
              font-size: 1rem;
              border: 2px solid rgba(255, 255, 255, 0.3);
            ">
              ✅ Active Premium Member
            </div>
          `}
        </div>
      </div>

      <div style="text-align: center; padding: 1.5rem; background: #f8fafc; border-radius: 12px; margin-bottom: 2rem;">
        <p style="margin: 0; color: #64748b; font-size: 0.9rem; line-height: 1.6;">
          <strong style="color: #1f2937;">⚠️ Important:</strong> NeuroBridge is a wellness tool, not a professional assessment device. 
          Always consult performance consultants for specific concerns. Crisis support available 24/7.
        </p>
      </div>

      <div style="text-align: center;">
        <button onclick="document.body.removeChild(this.closest('.modal-overlay'))" style="
          background: #6b7280;
          color: white;
          border: none;
          padding: 12px 32px;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.2s ease;
        " onmouseover="this.style.background='#4b5563'" onmouseout="this.style.background='#6b7280'">
          Close
        </button>
      </div>
    </div>
  `;

  modalOverlay.className = 'modal-overlay';
  document.body.appendChild(modalOverlay);

  // Animate in
  requestAnimationFrame(() => {
    modalOverlay.style.opacity = '1';
    const modal = modalOverlay.querySelector('div') as HTMLElement;
    if (modal) modal.style.transform = 'scale(1)';
  });

  // Close on background click
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) {
      document.body.removeChild(modalOverlay);
    }
  });
};

// Upgrade to premium functionality
window.upgradeToPremium = (): void => {
  // Close existing modal
  const existingModal = document.querySelector('.modal-overlay');
  if (existingModal) {
    document.body.removeChild(existingModal);
  }

  // In a real app, this would integrate with a payment processor like Stripe
  // For now, we'll show a coming soon message
  const upgradeModal = document.createElement('div');
  upgradeModal.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.7);
    backdrop-filter: blur(8px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
    opacity: 0;
    transition: opacity 0.3s ease;
  `;

  upgradeModal.innerHTML = `
    <div style="
      background: linear-gradient(135deg, #ffffff, #fafafa);
      border-radius: 20px;
      padding: 2.5rem;
      width: 90%;
      max-width: 500px;
      text-align: center;
      box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);
      transform: scale(0.9);
      transition: transform 0.3s ease;
    ">
      <div style="font-size: 4rem; margin-bottom: 1rem;">🚧</div>
      <h2 style="margin: 0 0 1rem 0; font-size: 1.8rem; font-weight: 600; color: #1f2937;">
        Payment Integration Coming Soon!
      </h2>
      <p style="margin: 0 0 2rem 0; color: #6b7280; line-height: 1.6;">
        We're working on integrating secure payment processing with Stripe. 
        Premium features will be available soon with subscription management.
      </p>
      <button onclick="document.body.removeChild(this.closest('div').parentElement)" style="
        background: linear-gradient(135deg, #3b82f6, #1d4ed8);
        color: white;
        border: none;
        padding: 12px 32px;
        border-radius: 8px;
        cursor: pointer;
        font-weight: 600;
        font-size: 1rem;
      ">
        Got It
      </button>
    </div>
  `;

  upgradeModal.className = 'modal-overlay';
  document.body.appendChild(upgradeModal);

  requestAnimationFrame(() => {
    upgradeModal.style.opacity = '1';
    const modal = upgradeModal.querySelector('div') as HTMLElement;
    if (modal) modal.style.transform = 'scale(1)';
  });
};

// Daily mood check-in functionality
window.showDailyMoodCheckIn = (): void => {
  const modalOverlay = document.createElement('div');
  modalOverlay.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.7);
    backdrop-filter: blur(8px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
    opacity: 0;
    transition: opacity 0.3s ease;
  `;

  let selectedMood = 0;
  let selectedEnergy = 0;
  let selectedStress = 0;

  modalOverlay.innerHTML = `
    <div style="
      background: linear-gradient(135deg, #ffffff, #fafafa);
      border-radius: 20px;
      padding: 2.5rem;
      width: 90%;
      max-width: 600px;
      max-height: 80vh;
      overflow-y: auto;
      box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);
      transform: scale(0.9);
      transition: transform 0.3s ease;
    ">
      <div style="text-align: center; margin-bottom: 2rem;">
        <h2 style="margin: 0 0 0.5rem 0; font-size: 1.8rem; font-weight: 600; color: #1f2937;">
          Daily Wellness Check-In
        </h2>
        <p style="margin: 0; color: #6b7280; font-size: 1rem;">
          How are you feeling today? Your input helps personalize your wellness journey.
        </p>
      </div>

      <div style="margin-bottom: 2rem;">
        <h3 style="margin: 0 0 1rem 0; font-size: 1.2rem; font-weight: 600; color: #374151;">
          Overall Mood 😊
        </h3>
        <div id="mood-selector" style="display: flex; justify-content: space-between; gap: 0.5rem;">
          ${[1,2,3,4,5].map(i => `
            <button onclick="window.selectMood(${i})" data-mood="${i}" style="
              flex: 1;
              padding: 1rem;
              border: 2px solid #e5e7eb;
              border-radius: 12px;
              background: white;
              cursor: pointer;
              text-align: center;
              transition: all 0.2s ease;
              font-size: 1.5rem;
            " onmouseover="this.style.borderColor='#3b82f6'" onmouseout="if(!this.classList.contains('selected')) this.style.borderColor='#e5e7eb'">
              ${['😢','😐','🙂','😊','😄'][i-1]}
            </button>
          `).join('')}
        </div>
      </div>

      <div style="margin-bottom: 2rem;">
        <h3 style="margin: 0 0 1rem 0; font-size: 1.2rem; font-weight: 600; color: #374151;">
          Energy Level ⚡
        </h3>
        <div id="energy-selector" style="display: flex; justify-content: space-between; gap: 0.5rem;">
          ${[1,2,3,4,5].map(i => `
            <button onclick="window.selectEnergy(${i})" data-energy="${i}" style="
              flex: 1;
              padding: 1rem;
              border: 2px solid #e5e7eb;
              border-radius: 12px;
              background: white;
              cursor: pointer;
              text-align: center;
              transition: all 0.2s ease;
              font-size: 1.2rem;
              font-weight: 600;
            " onmouseover="this.style.borderColor='#10b981'" onmouseout="if(!this.classList.contains('selected')) this.style.borderColor='#e5e7eb'">
              ${i}
            </button>
          `).join('')}
        </div>
        <div style="display: flex; justify-content: space-between; margin-top: 0.5rem; font-size: 0.8rem; color: #6b7280;">
          <span>Very Low</span>
          <span>Very High</span>
        </div>
      </div>

      <div style="margin-bottom: 2rem;">
        <h3 style="margin: 0 0 1rem 0; font-size: 1.2rem; font-weight: 600; color: #374151;">
          Stress Level 😰
        </h3>
        <div id="stress-selector" style="display: flex; justify-content: space-between; gap: 0.5rem;">
          ${[1,2,3,4,5].map(i => `
            <button onclick="window.selectStress(${i})" data-stress="${i}" style="
              flex: 1;
              padding: 1rem;
              border: 2px solid #e5e7eb;
              border-radius: 12px;
              background: white;
              cursor: pointer;
              text-align: center;
              transition: all 0.2s ease;
              font-size: 1.2rem;
              font-weight: 600;
            " onmouseover="this.style.borderColor='#ef4444'" onmouseout="if(!this.classList.contains('selected')) this.style.borderColor='#e5e7eb'">
              ${i}
            </button>
          `).join('')}
        </div>
        <div style="display: flex; justify-content: space-between; margin-top: 0.5rem; font-size: 0.8rem; color: #6b7280;">
          <span>Very Low</span>
          <span>Very High</span>
        </div>
      </div>

      <div style="margin-bottom: 2rem;">
        <h3 style="margin: 0 0 1rem 0; font-size: 1.2rem; font-weight: 600; color: #374151;">
          Optional Reflection
        </h3>
        <textarea id="reflection-note" placeholder="How are you feeling today? What's on your mind? (Optional)" style="
          width: 100%;
          min-height: 100px;
          padding: 1rem;
          border: 2px solid #e5e7eb;
          border-radius: 12px;
          font-family: inherit;
          font-size: 1rem;
          resize: vertical;
          box-sizing: border-box;
        "></textarea>
      </div>

      <div style="display: flex; gap: 1rem; justify-content: center;">
        <button onclick="document.body.removeChild(this.closest('.modal-overlay'))" style="
          background: #6b7280;
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
        ">
          Cancel
        </button>
        <button onclick="window.submitMoodCheckIn()" style="
          background: linear-gradient(135deg, #3b82f6, #1d4ed8);
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
        ">
          Submit Check-In
        </button>
      </div>
    </div>
  `;

  modalOverlay.className = 'modal-overlay';
  document.body.appendChild(modalOverlay);

  requestAnimationFrame(() => {
    modalOverlay.style.opacity = '1';
    const modal = modalOverlay.querySelector('div') as HTMLElement;
    if (modal) modal.style.transform = 'scale(1)';
  });
};

// Helper functions for mood check-in
window.selectMood = (mood: number): void => {
  document.querySelectorAll('#mood-selector button').forEach((btn, index) => {
    btn.classList.remove('selected');
    (btn as HTMLElement).style.borderColor = '#e5e7eb';
    (btn as HTMLElement).style.background = 'white';
  });
  
  const selectedBtn = document.querySelector(`[data-mood="${mood}"]`) as HTMLElement;
  if (selectedBtn) {
    selectedBtn.classList.add('selected');
    selectedBtn.style.borderColor = '#3b82f6';
    selectedBtn.style.background = '#eff6ff';
    (window as any).selectedMood = mood;
  }
};

window.selectEnergy = (energy: number): void => {
  document.querySelectorAll('#energy-selector button').forEach((btn) => {
    btn.classList.remove('selected');
    (btn as HTMLElement).style.borderColor = '#e5e7eb';
    (btn as HTMLElement).style.background = 'white';
  });
  
  const selectedBtn = document.querySelector(`[data-energy="${energy}"]`) as HTMLElement;
  if (selectedBtn) {
    selectedBtn.classList.add('selected');
    selectedBtn.style.borderColor = '#10b981';
    selectedBtn.style.background = '#ecfdf5';
    (window as any).selectedEnergy = energy;
  }
};

window.selectStress = (stress: number): void => {
  document.querySelectorAll('#stress-selector button').forEach((btn) => {
    btn.classList.remove('selected');
    (btn as HTMLElement).style.borderColor = '#e5e7eb';
    (btn as HTMLElement).style.background = 'white';
  });
  
  const selectedBtn = document.querySelector(`[data-stress="${stress}"]`) as HTMLElement;
  if (selectedBtn) {
    selectedBtn.classList.add('selected');
    selectedBtn.style.borderColor = '#ef4444';
    selectedBtn.style.background = '#fef2f2';
    (window as any).selectedStress = stress;
  }
};

window.submitMoodCheckIn = async (): Promise<void> => {
  const mood = (window as any).selectedMood;
  const energy = (window as any).selectedEnergy;
  const stress = (window as any).selectedStress;
  const note = (document.getElementById('reflection-note') as HTMLTextAreaElement)?.value;

  if (!mood || !energy || !stress) {
    alert('Please rate your mood, energy, and stress levels before submitting.');
    return;
  }

  // Submit mood data (in a real app, this would go to the backend)
  console.log('Mood check-in submitted:', { mood, energy, stress, note });
  
  // Close modal and show success
  const modal = document.querySelector('.modal-overlay');
  if (modal) {
    document.body.removeChild(modal);
  }

  // Show success message
  const successDiv = document.createElement('div');
  successDiv.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: #10b981;
    color: white;
    padding: 1rem 1.5rem;
    border-radius: 8px;
    z-index: 10000;
    font-weight: 600;
    box-shadow: 0 10px 25px rgba(16, 185, 129, 0.3);
  `;
  successDiv.textContent = '✅ Daily check-in completed! Keep up the great work.';
  document.body.appendChild(successDiv);

  setTimeout(() => {
    if (document.body.contains(successDiv)) {
      document.body.removeChild(successDiv);
    }
  }, 3000);
};

// Chat functionality
window.sendMessage = async (): Promise<void> => {
  const input = document.getElementById('chat-input') as HTMLInputElement;
  const messagesContainer = document.getElementById('chat-messages');
  
  if (!input || !messagesContainer) return;
  
  const message = input.value.trim();
  if (!message) return;
  
  // Clear input
  input.value = '';
  
  // Show user message
  const userMessageDiv = document.createElement('div');
  userMessageDiv.style.cssText = `
    display: flex;
    justify-content: flex-end;
    margin-bottom: 1rem;
  `;
  userMessageDiv.innerHTML = `
    <div style="
      background: ${COLORS.primary};
      color: white;
      padding: 0.75rem 1rem;
      border-radius: 18px 18px 4px 18px;
      max-width: 70%;
      word-wrap: break-word;
    ">
      ${message}
    </div>
  `;
  messagesContainer.appendChild(userMessageDiv);
  
  // Show typing indicator
  const typingDiv = document.createElement('div');
  typingDiv.id = 'typing-indicator';
  typingDiv.style.cssText = `
    display: flex;
    justify-content: flex-start;
    margin-bottom: 1rem;
  `;
  typingDiv.innerHTML = `
    <div style="
      background: #f1f5f9;
      color: ${COLORS.text};
      padding: 0.75rem 1rem;
      border-radius: 18px 18px 18px 4px;
      max-width: 70%;
      border: 1px solid #e2e8f0;
    ">
      <div style="display: flex; align-items: center; gap: 0.5rem;">
        <div style="
          width: 8px;
          height: 8px;
          background: ${COLORS.primary};
          border-radius: 50%;
          animation: pulse 1s ease-in-out infinite;
        "></div>
        <span style="color: ${COLORS.textSecondary};">AI is thinking...</span>
      </div>
    </div>
  `;
  messagesContainer.appendChild(typingDiv);
  
  // Scroll to bottom
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
  
  try {
    // Send message to backend
    const response = await fetch('/api/chat/message', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to send message');
    }
    
    const data = await response.json();
    
    // Remove typing indicator
    const indicator = document.getElementById('typing-indicator');
    if (indicator) indicator.remove();
    
    // Show AI response
    const aiMessageDiv = document.createElement('div');
    aiMessageDiv.style.cssText = `
      display: flex;
      justify-content: flex-start;
      margin-bottom: 1rem;
    `;
    aiMessageDiv.innerHTML = `
      <div style="
        background: #f1f5f9;
        color: ${COLORS.text};
        padding: 0.75rem 1rem;
        border-radius: 18px 18px 18px 4px;
        max-width: 70%;
        border: 1px solid #e2e8f0;
        line-height: 1.5;
      ">
        ${data.message.content.replace(/\n/g, '<br>')}
      </div>
    `;
    messagesContainer.appendChild(aiMessageDiv);
    
    // Show risk warning if needed
    if (data.riskAssessment?.requiresEscalation) {
      const warningDiv = document.createElement('div');
      warningDiv.style.cssText = `
        background: rgba(248, 113, 113, 0.1);
        border: 2px solid rgba(248, 113, 113, 0.3);
        border-radius: 8px;
        padding: 1rem;
        margin: 1rem 0;
        text-align: center;
      `;
      warningDiv.innerHTML = `
        <div style="color: #dc2626; font-weight: 600; margin-bottom: 0.5rem;">
          ⚠️ Important: Crisis Support Available
        </div>
        <div style="color: #374151; font-size: 14px;">
          If you're experiencing a crisis, please contact emergency services or call 988 (U.S. Crisis Hotline) immediately.
        </div>
      `;
      messagesContainer.appendChild(warningDiv);
    }
    
  } catch (error) {
    // Remove typing indicator
    const indicator = document.getElementById('typing-indicator');
    if (indicator) indicator.remove();
    
    // Show error message
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
      display: flex;
      justify-content: flex-start;
      margin-bottom: 1rem;
    `;
    errorDiv.innerHTML = `
      <div style="
        background: rgba(248, 113, 113, 0.1);
        color: #dc2626;
        padding: 0.75rem 1rem;
        border-radius: 18px 18px 18px 4px;
        max-width: 70%;
        border: 1px solid rgba(248, 113, 113, 0.3);
      ">
        Sorry, I'm having trouble responding right now. Please try again.
      </div>
    `;
    messagesContainer.appendChild(errorDiv);
  }
  
  // Scroll to bottom
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
};

// Load chat history
window.loadChatHistory = async (): Promise<void> => {
  const messagesContainer = document.getElementById('chat-messages');
  if (!messagesContainer) return;
  
  try {
    const response = await fetch('/api/chat/messages');
    if (!response.ok) return;
    
    const messages = await response.json();
    
    messagesContainer.innerHTML = '';
    
    messages.forEach((msg: any) => {
      const isUser = msg.role === 'user';
      const messageDiv = document.createElement('div');
      messageDiv.style.cssText = `
        display: flex;
        justify-content: ${isUser ? 'flex-end' : 'flex-start'};
        margin-bottom: 1rem;
      `;
      messageDiv.innerHTML = `
        <div style="
          background: ${isUser ? COLORS.primary : '#f1f5f9'};
          color: ${isUser ? 'white' : COLORS.text};
          padding: 0.75rem 1rem;
          border-radius: ${isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px'};
          max-width: 70%;
          word-wrap: break-word;
          ${!isUser ? 'border: 1px solid #e2e8f0;' : ''}
          line-height: 1.5;
        ">
          ${msg.content.replace(/\n/g, '<br>')}
        </div>
      `;
      messagesContainer.appendChild(messageDiv);
    });
    
    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  } catch (error) {
    console.log('Could not load chat history');
  }
};

// Assessment Functions
window.generateChatReport = async (): Promise<void> => {
  const button = document.getElementById('generate-chat-report');
  const resultsContainer = document.getElementById('chat-analysis-results');
  
  if (button) {
    button.innerHTML = '⏳ Generating...';
    (button as HTMLButtonElement).disabled = true;
  }
  
  try {
    const response = await fetch('/api/chat/generate-report', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ days: 7 }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to generate chat report');
    }
    
    const data = await response.json();
    const analysis = data.report;
    
    if (resultsContainer) {
      resultsContainer.innerHTML = `
        <div style="background: white; border-radius: 8px; padding: 1.5rem;">
          <div style="display: flex; justify-content: between; align-items: center; margin-bottom: 1rem;">
            <h4 style="color: #7c3aed; margin: 0; font-size: 16px;">📊 Chat Analysis Report</h4>
            <span style="background: #d8b4fe; color: #581c87; padding: 4px 12px; border-radius: 6px; font-size: 12px; font-weight: 600;">
              ${analysis.riskLevel.toUpperCase()}
            </span>
          </div>
          
          <div style="margin-bottom: 1.5rem;">
            <p style="margin: 0 0 1rem 0; color: #374151; line-height: 1.6; font-size: 14px;">
              ${analysis.conversationSummary}
            </p>
            
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 1rem; margin-bottom: 1rem;">
              <div style="text-align: center; padding: 0.75rem; background: #fef2f2; border-radius: 8px;">
                <div style="font-size: 18px; font-weight: 600; color: #dc2626;">${analysis.emotionalPatterns.anxiety}/10</div>
                <div style="font-size: 12px; color: #7f1d1d;">Focus Level</div>
              </div>
              <div style="text-align: center; padding: 0.75rem; background: #f0f9ff; border-radius: 8px;">
                <div style="font-size: 18px; font-weight: 600; color: #0ea5e9;">${analysis.emotionalPatterns.depression}/10</div>
                <div style="font-size: 12px; color: #0c4a6e;">Engagement</div>
              </div>
              <div style="text-align: center; padding: 0.75rem; background: #fffbeb; border-radius: 8px;">
                <div style="font-size: 18px; font-weight: 600; color: #f59e0b;">${analysis.emotionalPatterns.stress}/10</div>
                <div style="font-size: 12px; color: #92400e;">Work Pressure</div>
              </div>
              <div style="text-align: center; padding: 0.75rem; background: #f0fdf4; border-radius: 8px;">
                <div style="font-size: 18px; font-weight: 600; color: #10b981;">${analysis.emotionalPatterns.resilience}/10</div>
                <div style="font-size: 12px; color: #14532d;">Adaptability</div>
              </div>
            </div>
          </div>
          
          <div style="background: #f8fafc; border-radius: 8px; padding: 1rem; margin-bottom: 1rem;">
            <h5 style="color: #374151; margin: 0 0 0.5rem 0; font-size: 14px;">🔍 Performance Insights:</h5>
            <ul style="margin: 0; padding-left: 1.25rem; color: #6b7280; font-size: 13px; line-height: 1.6;">
              ${analysis.insights.map(insight => `<li>${insight}</li>`).join('')}
            </ul>
          </div>
          
          <div style="background: #f0f9ff; border-radius: 8px; padding: 1rem;">
            <h5 style="color: #0369a1; margin: 0 0 0.5rem 0; font-size: 14px;">💡 Recommendations:</h5>
            <ul style="margin: 0; padding-left: 1.25rem; color: #0c4a6e; font-size: 13px; line-height: 1.6;">
              ${analysis.recommendations.map(rec => `<li>${rec}</li>`).join('')}
            </ul>
          </div>
          
          <div style="text-align: center; margin-top: 1rem; padding-top: 1rem; border-top: 1px solid #e2e8f0;">
            <div style="font-size: 24px; font-weight: 600; color: #7c3aed; margin-bottom: 0.25rem;">${analysis.score}/100</div>
            <div style="font-size: 12px; color: #6b7280;">Overall Performance Score</div>
          </div>
        </div>
      `;
    }
    
    // Refresh assessments list to show the new chat analysis
    setTimeout(() => window.loadAssessments && window.loadAssessments(), 500);
    
  } catch (error) {
    console.error('Error generating chat report:', error);
    if (resultsContainer) {
      resultsContainer.innerHTML = `
        <div style="text-align: center; color: #dc2626; padding: 2rem;">
          <div style="font-size: 32px; margin-bottom: 0.5rem;">⚠️</div>
          <div style="font-size: 14px;">Failed to generate chat analysis report. Please try again.</div>
        </div>
      `;
    }
  } finally {
    if (button) {
      button.innerHTML = '📊 Generate Chat Report';
      (button as HTMLButtonElement).disabled = false;
    }
  }
};

window.loadAssessments = async (): Promise<void> => {
  const container = document.getElementById('assessments-list');
  if (!container) return;
  
  try {
    const response = await fetch('/api/assessments');
    if (!response.ok) {
      throw new Error('Failed to load assessments');
    }
    
    const assessments = await response.json();
    
    if (assessments.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 3rem; color: #6b7280;">
          <div style="font-size: 48px; margin-bottom: 1rem;">📋</div>
          <div style="font-size: 16px; margin-bottom: 0.5rem;">No assessments completed yet</div>
          <div style="font-size: 14px;">Start your first assessment above to begin tracking your wellness performance</div>
          <button onclick="window.location.href='/api/login'" style="background: #0ea5e9; color: white; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; margin-top: 16px; display: flex; align-items: center; gap: 8px;">🔐 Re-authenticate Access</button>
        </div>
      `;
      return;
    }
    
    const assessmentItems = assessments.map((assessment: any) => {
      const isChat = assessment.type === 'CHAT_ANALYSIS';
      const date = new Date(assessment.completedAt).toLocaleDateString();
      const time = new Date(assessment.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      
      const riskColors = {
        none: '#10b981',
        mild: '#f59e0b',
        moderate: '#f97316',
        high: '#dc2626'
      };
      
      const typeColors = {
        'PHQ-9': '#dc2626',
        'GAD-7': '#f59e0b',
        'PC-PTSD-5': '#7c3aed',
        'BDI-II': '#0ea5e9',
        'CHAT_ANALYSIS': '#a855f7'
      };

      const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      };
      
      return `
        <div style="background: white; border-radius: 8px; padding: 1rem; border-left: 4px solid ${typeColors[assessment.type] || '#6b7280'}; margin-bottom: 1rem;">
          <div style="display: flex; justify-content: between; align-items: start; margin-bottom: 0.5rem;">
            <div>
              <h4 style="margin: 0; color: ${typeColors[assessment.type] || '#6b7280'}; font-size: 16px;">
                ${isChat ? '🤖 Assessment Report (' + formatDate(assessment.completedAt) + ')' : `📋 Assessment Report (${formatDate(assessment.completedAt)})`}
              </h4>
              <div style="font-size: 12px; color: #6b7280; margin-top: 2px;">${date} at ${time}</div>
            </div>
            <div style="text-align: right;">
              <div style="background: ${riskColors[assessment.riskLevel]}; color: white; padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: 600; margin-bottom: 4px;">
                ${assessment.riskLevel.toUpperCase()}
              </div>
              <div style="font-size: 14px; font-weight: 600; color: #374151; margin-bottom: 8px;">Score: ${assessment.score}</div>
              <button onclick="downloadAssessmentPDF(${assessment.id})" style="background: #7c3aed; color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px; display: flex; align-items: center; gap: 4px;">
                📄 Download PDF
              </button>
            </div>
          </div>
          
          ${isChat ? `
            <div style="background: #faf5ff; border-radius: 6px; padding: 0.75rem; font-size: 13px; color: #581c87;">
              💬 Analysis based on conversation patterns and performance indicators from chat interactions
            </div>
          ` : `
            <div style="background: #f8fafc; border-radius: 6px; padding: 0.75rem; font-size: 13px; color: #4b5563;">
              📝 Performance assessment with ${Object.keys(assessment.responses).length} questions answered
            </div>
          `}
        </div>
      `;
    }).join('');
    
    container.innerHTML = assessmentItems;
    
  } catch (error) {
    console.error('Error loading assessments:', error);
    container.innerHTML = `
      <div style="text-align: center; padding: 3rem; color: #dc2626;">
        <div style="font-size: 48px; margin-bottom: 1rem;">⚠️</div>
        <div style="font-size: 16px; margin-bottom: 0.5rem;">Failed to load assessments</div>
        <div style="font-size: 14px;">Please try refreshing the page</div>
      </div>
    `;
  }
};

window.startAssessment = (type: string): void => {
  // This would open the assessment modal - for now, show a notification
  if (window.showNotification) {
    window.showNotification(`Starting ${type} assessment...`, 'info');
  } else {
    alert(`Starting ${type} assessment - this feature is integrated with the existing assessment modal system.`);
  }
};

window.downloadAssessmentPDF = async (assessmentId: number): Promise<void> => {
  try {
    const button = document.querySelector(`button[onclick="downloadAssessmentPDF(${assessmentId})"]`) as HTMLButtonElement;
    if (button) {
      button.innerHTML = '⏳ Generating...';
      button.disabled = true;
    }
    
    const response = await fetch(`/api/assessments/${assessmentId}/pdf`);
    
    if (!response.ok) {
      throw new Error('Failed to download PDF');
    }
    
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    
    // Get assessment date for filename
    const assessmentResponse = await fetch(`/api/assessments`);
    if (assessmentResponse.ok) {
      const assessments = await assessmentResponse.json();
      const assessment = assessments.find((a: any) => a.id === assessmentId);
      if (assessment) {
        const date = new Date(assessment.completedAt).toISOString().split('T')[0];
        const type = assessment.type === 'CHAT_ANALYSIS' ? 'Chat-Analysis' : assessment.type;
        link.download = `Performance-Wellness-Report-${type}-${date}.pdf`;
      } else {
        link.download = `Performance-Wellness-Report-${assessmentId}.pdf`;
      }
    } else {
      link.download = `Performance-Wellness-Report-${assessmentId}.pdf`;
    }
    
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    
    if (button) {
      button.innerHTML = '✅ Downloaded!';
      setTimeout(() => {
        button.innerHTML = '📄 Download PDF';
        button.disabled = false;
      }, 2000);
    }
    
  } catch (error) {
    console.error('Error downloading PDF:', error);
    alert('Failed to download PDF report. Please try again.');
    
    const button = document.querySelector(`button[onclick="downloadAssessmentPDF(${assessmentId})"]`) as HTMLButtonElement;
    if (button) {
      button.innerHTML = '📄 Download PDF';
      button.disabled = false;
    }
  }
};

// Assign all functions to window for global access
Object.assign(window, {
  showTab: tabManager.showTab.bind(tabManager),
  showAboutNeuroBridge: window.showAboutNeuroBridge,
  showSubscriptionModal: window.showSubscriptionModal,
  upgradeToPremium: window.upgradeToPremium,
  showDailyMoodCheckIn: window.showDailyMoodCheckIn,
  selectMood: window.selectMood,
  selectEnergy: window.selectEnergy,
  selectStress: window.selectStress,
  submitMoodCheckIn: window.submitMoodCheckIn,
  sendMessage: window.sendMessage,
  loadChatHistory: window.loadChatHistory,
  // Assessment functions
  generateChatReport: window.generateChatReport,
  loadAssessments: window.loadAssessments,
  startAssessment: window.startAssessment,
  downloadAssessmentPDF: window.downloadAssessmentPDF,
  refreshMonitoringStatus: brainHealthService.refreshMonitoringStatus.bind(brainHealthService),
  loadStressDashboard: brainHealthService.loadStressDashboard.bind(brainHealthService),
  connectEEGDevice: bluetoothService.connectEEGDevice.bind(bluetoothService),
  connectStressSensor: bluetoothService.connectStressSensor.bind(bluetoothService),
  connectHRVMonitor: bluetoothService.connectHRVMonitor.bind(bluetoothService),
  connectAppleWatch: async () => {
    try {
      const response = await apiRequest('/api/wearables/auth/apple', { method: 'GET' });
      if (response.authUrl) {
        window.open(response.authUrl, '_blank', 'width=600,height=700');
      } else {
        showNotification('Apple HealthKit connection will be available once authentication is set up.', 'info');
      }
    } catch (error) {
      showNotification('Unable to connect to Apple HealthKit. Please try again later.', 'error');
    }
  },
  connectGarmin: async () => {
    try {
      const response = await apiRequest('/api/wearables/auth/garmin', { method: 'GET' });
      if (response.authUrl) {
        window.open(response.authUrl, '_blank', 'width=600,height=700');
      } else {
        showNotification('Garmin connection will be available once authentication is set up.', 'info');
      }
    } catch (error) {
      showNotification('Unable to connect to Garmin. Please try again later.', 'error');
    }
  },
  connectGoogleFit: async () => {
    try {
      const response = await apiRequest('/api/wearables/auth/google', { method: 'GET' });
      if (response.authUrl) {
        window.open(response.authUrl, '_blank', 'width=600,height=700');
      } else {
        showNotification('Google Fit connection will be available once authentication is set up.', 'info');
      }
    } catch (error) {
      showNotification('Unable to connect to Google Fit. Please try again later.', 'error');
    }
  },
  connectFitbit: async () => {
    try {
      const response = await apiRequest('/api/wearables/auth/fitbit', { method: 'GET' });
      if (response.authUrl) {
        window.open(response.authUrl, '_blank', 'width=600,height=700');
      } else {
        showNotification('Fitbit connection will be available once authentication is set up.', 'info');
      }
    } catch (error) {
      showNotification('Unable to connect to Fitbit. Please try again later.', 'error');
    }
  },
});

// Initialize application when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}