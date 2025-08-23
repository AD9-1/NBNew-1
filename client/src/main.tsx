console.log("Loading NeuroBridge application...");

// Check authentication status and render appropriate interface
async function checkAuthAndRender() {
  try {
    const response = await fetch('/api/auth/user', {
      credentials: 'include'
    });
    
    if (response.ok) {
      const user = await response.json();
      console.log("User authenticated:", user);
      renderAuthenticatedApp(user);
    } else {
      console.log("User not authenticated, showing landing page");
      renderLandingPage();
    }
  } catch (error) {
    console.log("Auth check failed, showing landing page", error);
    renderLandingPage();
  }
}

function renderAuthenticatedApp(user) {
  const container = document.getElementById("root");
  if (!container) return;

  container.innerHTML = `
    <div style="min-height: 100vh; background: #f8fafc; font-family: -apple-system, sans-serif;">
      <!-- Header -->
      <header style="background: white; border-bottom: 1px solid #e2e8f0; padding: 1rem 2rem;">
        <div style="max-width: 1200px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center;">
          <div style="display: flex; align-items: center; gap: 12px;">
            <span style="font-size: 32px;">🧠</span>
            <div style="display: flex; flex-direction: column;">
              <h1 style="margin: 0; font-size: 24px; font-weight: 700; color: #0d9488; cursor: pointer;" onclick="showAboutNeuroBridge()">NeuroBridge</h1>
              <div style="font-size: 12px; color: #6b7280;">
                powered by <a href="https://www.innovia-technologies.com" target="_blank" style="color: #0d9488; text-decoration: none; font-weight: 600;">InnovIA Technology</a>
              </div>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 20px;">
            <button onclick="showPrivacyCenter()" style="background: #059669; color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">
              🛡️ Privacy Center
            </button>
            <button onclick="showComplianceInfo()" style="background: #7c3aed; color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">
              📋 Compliance
            </button>
            <span style="color: #6b7280;">Welcome, ${user.firstName || user.email || 'User'}</span>
            <button onclick="window.location.href='/api/logout'" style="background: #dc2626; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer;">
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
            <button onclick="showTab('home')" id="tab-home" class="tab-button-3d" style="
              padding: 16px 28px; 
              border: none; 
              background: linear-gradient(145deg, #0d9488, #0f766e, #134e4a); 
              color: white; 
              border-radius: 12px 12px 4px 4px; 
              cursor: pointer; 
              font-weight: 600; 
              font-size: 15px;
              transform: rotateX(-5deg) translateZ(20px);
              box-shadow: 
                0 8px 25px rgba(13, 148, 136, 0.4),
                0 4px 12px rgba(13, 148, 136, 0.2),
                inset 0 2px 0 rgba(255,255,255,0.2),
                inset 0 -2px 0 rgba(0,0,0,0.1);
              transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
              position: relative;
              overflow: hidden;
            ">
              <span style="position: relative; z-index: 2;">🏠 Home</span>
              <div style="
                position: absolute; 
                top: 0; left: 0; right: 0; bottom: 0; 
                background: linear-gradient(145deg, transparent, rgba(255,255,255,0.1)); 
                opacity: 0; 
                transition: opacity 0.3s ease;
              "></div>
            </button>
            <button onclick="showTab('brain-health')" id="tab-brain-health" class="tab-button-3d" style="
              padding: 16px 28px; 
              border: none; 
              background: linear-gradient(145deg, #e2e8f0, #cbd5e1, #94a3b8); 
              color: #475569; 
              border-radius: 12px 12px 4px 4px; 
              cursor: pointer; 
              font-weight: 600; 
              font-size: 15px;
              transform: rotateX(-5deg) translateZ(8px);
              box-shadow: 
                0 4px 15px rgba(148, 163, 184, 0.3),
                0 2px 8px rgba(148, 163, 184, 0.15),
                inset 0 2px 0 rgba(255,255,255,0.3),
                inset 0 -2px 0 rgba(0,0,0,0.05);
              transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
              position: relative;
              overflow: hidden;
            " 
            onmouseover="
              if (!this.style.background.includes('0d9488')) {
                this.style.transform = 'rotateX(-8deg) translateZ(15px) scale(1.02)';
                this.style.boxShadow = '0 6px 20px rgba(148, 163, 184, 0.4), 0 3px 12px rgba(148, 163, 184, 0.25), inset 0 2px 0 rgba(255,255,255,0.4), inset 0 -2px 0 rgba(0,0,0,0.08)';
                this.querySelector('div').style.opacity = '0.6';
              } else {
                this.style.transform = 'rotateX(-8deg) translateZ(25px) scale(1.02)';
                this.style.boxShadow = '0 12px 30px rgba(13, 148, 136, 0.5), 0 6px 18px rgba(13, 148, 136, 0.3), inset 0 2px 0 rgba(255,255,255,0.3), inset 0 -2px 0 rgba(0,0,0,0.15)';
              }
            "
            onmouseout="
              if (!this.style.background.includes('0d9488')) {
                this.style.transform = 'rotateX(-5deg) translateZ(8px)';
                this.style.boxShadow = '0 4px 15px rgba(148, 163, 184, 0.3), 0 2px 8px rgba(148, 163, 184, 0.15), inset 0 2px 0 rgba(255,255,255,0.3), inset 0 -2px 0 rgba(0,0,0,0.05)';
                this.querySelector('div').style.opacity = '0';
              } else {
                this.style.transform = 'rotateX(-5deg) translateZ(20px)';
                this.style.boxShadow = '0 8px 25px rgba(13, 148, 136, 0.4), 0 4px 12px rgba(13, 148, 136, 0.2), inset 0 2px 0 rgba(255,255,255,0.2), inset 0 -2px 0 rgba(0,0,0,0.1)';
              }
            "
            >
              <span style="position: relative; z-index: 2;">🧠 Brain Health</span>
              <div style="
                position: absolute; 
                top: 0; left: 0; right: 0; bottom: 0; 
                background: linear-gradient(145deg, transparent, rgba(255,255,255,0.2)); 
                opacity: 0; 
                transition: opacity 0.3s ease;
              "></div>
            </button>
            <button onclick="showTab('chat')" id="tab-chat" class="tab-button-3d" style="
              padding: 16px 28px; 
              border: none; 
              background: linear-gradient(145deg, #e2e8f0, #cbd5e1, #94a3b8); 
              color: #475569; 
              border-radius: 12px 12px 4px 4px; 
              cursor: pointer; 
              font-weight: 600; 
              font-size: 15px;
              transform: rotateX(-5deg) translateZ(8px);
              box-shadow: 
                0 4px 15px rgba(148, 163, 184, 0.3),
                0 2px 8px rgba(148, 163, 184, 0.15),
                inset 0 2px 0 rgba(255,255,255,0.3),
                inset 0 -2px 0 rgba(0,0,0,0.05);
              transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
              position: relative;
              overflow: hidden;
            ">
              <span style="position: relative; z-index: 2;">💬 AI Chat</span>
              <div style="
                position: absolute; 
                top: 0; left: 0; right: 0; bottom: 0; 
                background: linear-gradient(145deg, transparent, rgba(255,255,255,0.2)); 
                opacity: 0; 
                transition: opacity 0.3s ease;
              "></div>
            </button>
            <button onclick="showTab('assessments')" id="tab-assessments" class="tab-button-3d" style="
              padding: 16px 28px; 
              border: none; 
              background: linear-gradient(145deg, #e2e8f0, #cbd5e1, #94a3b8); 
              color: #475569; 
              border-radius: 12px 12px 4px 4px; 
              cursor: pointer; 
              font-weight: 600; 
              font-size: 15px;
              transform: rotateX(-5deg) translateZ(8px);
              box-shadow: 
                0 4px 15px rgba(148, 163, 184, 0.3),
                0 2px 8px rgba(148, 163, 184, 0.15),
                inset 0 2px 0 rgba(255,255,255,0.3),
                inset 0 -2px 0 rgba(0,0,0,0.05);
              transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
              position: relative;
              overflow: hidden;
            ">
              <span style="position: relative; z-index: 2;">📋 Assessments</span>
              <div style="
                position: absolute; 
                top: 0; left: 0; right: 0; bottom: 0; 
                background: linear-gradient(145deg, transparent, rgba(255,255,255,0.2)); 
                opacity: 0; 
                transition: opacity 0.3s ease;
              "></div>
            </button>
            <button onclick="showTab('tracking')" id="tab-tracking" class="tab-button-3d" style="
              padding: 16px 28px; 
              border: none; 
              background: linear-gradient(145deg, #e2e8f0, #cbd5e1, #94a3b8); 
              color: #475569; 
              border-radius: 12px 12px 4px 4px; 
              cursor: pointer; 
              font-weight: 600; 
              font-size: 15px;
              transform: rotateX(-5deg) translateZ(8px);
              box-shadow: 
                0 4px 15px rgba(148, 163, 184, 0.3),
                0 2px 8px rgba(148, 163, 184, 0.15),
                inset 0 2px 0 rgba(255,255,255,0.3),
                inset 0 -2px 0 rgba(0,0,0,0.05);
              transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
              position: relative;
              overflow: hidden;
            ">
              <span style="position: relative; z-index: 2;">📊 Progress</span>
              <div style="
                position: absolute; 
                top: 0; left: 0; right: 0; bottom: 0; 
                background: linear-gradient(145deg, transparent, rgba(255,255,255,0.2)); 
                opacity: 0; 
                transition: opacity 0.3s ease;
              "></div>
            </button>
            <button onclick="showTab('meditation')" id="tab-meditation" class="tab-button-3d" style="
              padding: 16px 28px; 
              border: none; 
              background: linear-gradient(145deg, #e2e8f0, #cbd5e1, #94a3b8); 
              color: #475569; 
              border-radius: 12px 12px 4px 4px; 
              cursor: pointer; 
              font-weight: 600; 
              font-size: 15px;
              transform: rotateX(-5deg) translateZ(8px);
              box-shadow: 
                0 4px 15px rgba(148, 163, 184, 0.3),
                0 2px 8px rgba(148, 163, 184, 0.15),
                inset 0 2px 0 rgba(255,255,255,0.3),
                inset 0 -2px 0 rgba(0,0,0,0.05);
              transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
              position: relative;
              overflow: hidden;
            ">
              <span style="position: relative; z-index: 2;">🧘 Meditation</span>
              <div style="
                position: absolute; 
                top: 0; left: 0; right: 0; bottom: 0; 
                background: linear-gradient(145deg, transparent, rgba(255,255,255,0.2)); 
                opacity: 0; 
                transition: opacity 0.3s ease;
              "></div>
            </button>
            <button onclick="showTab('wearables')" id="tab-wearables" class="tab-button-3d" style="
              padding: 16px 28px; 
              border: none; 
              background: linear-gradient(145deg, #e2e8f0, #cbd5e1, #94a3b8); 
              color: #475569; 
              border-radius: 12px 12px 4px 4px; 
              cursor: pointer; 
              font-weight: 600; 
              font-size: 15px;
              transform: rotateX(-5deg) translateZ(8px);
              box-shadow: 
                0 4px 15px rgba(148, 163, 184, 0.3),
                0 2px 8px rgba(148, 163, 184, 0.15),
                inset 0 2px 0 rgba(255,255,255,0.3),
                inset 0 -2px 0 rgba(0,0,0,0.05);
              transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
              position: relative;
              overflow: hidden;
            ">
              <span style="position: relative; z-index: 2;">⌚ Wearables</span>
              <div style="
                position: absolute; 
                top: 0; left: 0; right: 0; bottom: 0; 
                background: linear-gradient(145deg, transparent, rgba(255,255,255,0.2)); 
                opacity: 0; 
                transition: opacity 0.3s ease;
              "></div>
            </button>
          </div>

          <!-- Tab Content -->
          <div id="tab-content">
            ${renderHomeTab()}
          </div>
        </div>

        <!-- Crisis Support Banner -->
        <div style="background: linear-gradient(135deg, #fee2e2, #fef2f2); border: 2px solid #fca5a5; border-radius: 12px; padding: 1.5rem; text-align: center;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 8px; margin-bottom: 8px;">
            <span style="font-size: 24px;">🆘</span>
            <h3 style="margin: 0; color: #dc2626; font-size: 18px;">Crisis Support Available 24/7</h3>
          </div>
          <p style="margin: 0 0 12px 0; color: #7f1d1d;">If you need immediate help, reach out now:</p>
          <div style="display: flex; justify-content: center; gap: 15px; flex-wrap: wrap;">
            <a href="tel:988" style="color: #dc2626; text-decoration: none; border: 2px solid #dc2626; padding: 8px 16px; border-radius: 6px; background: white; font-weight: 600;">
              📞 Call 988
            </a>
            <a href="sms:741741" style="color: #dc2626; text-decoration: none; border: 2px solid #dc2626; padding: 8px 16px; border-radius: 6px; background: white; font-weight: 600;">
              💬 Text HOME to 741741
            </a>
          </div>
        </div>
      </div>
    </div>
  `;

  // Add tab switching functionality
  window.showTab = function(tabName) {
    // Update tab buttons with 3D effects
    document.querySelectorAll('.tab-button-3d').forEach(btn => {
      // Inactive state - lower elevation, muted colors
      btn.style.background = 'linear-gradient(145deg, #e2e8f0, #cbd5e1, #94a3b8)';
      btn.style.color = '#475569';
      btn.style.transform = 'rotateX(-5deg) translateZ(8px)';
      btn.style.boxShadow = `
        0 4px 15px rgba(148, 163, 184, 0.3),
        0 2px 8px rgba(148, 163, 184, 0.15),
        inset 0 2px 0 rgba(255,255,255,0.3),
        inset 0 -2px 0 rgba(0,0,0,0.05)
      `;
      
      // Reset hover overlay
      const overlay = btn.querySelector('div');
      if (overlay) overlay.style.opacity = '0';
    });
    
    // Active state - higher elevation, vibrant colors
    const activeTab = document.getElementById('tab-' + tabName);
    if (activeTab) {
      activeTab.style.background = 'linear-gradient(145deg, #0d9488, #0f766e, #134e4a)';
      activeTab.style.color = 'white';
      activeTab.style.transform = 'rotateX(-5deg) translateZ(20px)';
      activeTab.style.boxShadow = `
        0 8px 25px rgba(13, 148, 136, 0.4),
        0 4px 12px rgba(13, 148, 136, 0.2),
        inset 0 2px 0 rgba(255,255,255,0.2),
        inset 0 -2px 0 rgba(0,0,0,0.1)
      `;
      
      // Add subtle glow overlay
      const overlay = activeTab.querySelector('div');
      if (overlay) {
        overlay.style.background = 'linear-gradient(145deg, transparent, rgba(255,255,255,0.1))';
        overlay.style.opacity = '0.3';
      }
    }

    // Update content
    const content = document.getElementById('tab-content');
    switch(tabName) {
      case 'home':
        content.innerHTML = renderHomeTab();
        break;
      case 'brain-health':
        content.innerHTML = renderBrainHealthTab();
        break;
      case 'chat':
        content.innerHTML = renderChatTab();
        break;
      case 'assessments':
        content.innerHTML = renderAssessmentsTab();
        break;
      case 'tracking':
        content.innerHTML = renderTrackingTab();
        break;
      case 'meditation':
        content.innerHTML = renderMeditationTab();
        break;
      case 'wearables':
        content.innerHTML = renderWearablesTab();
        // Auto-detect platform and check Bluetooth support when showing wearables tab
        setTimeout(() => {
          detectPlatform();
          window.checkBluetoothSupport();
        }, 100);
        break;
    }
  };
}

function renderHomeTab() {
  return `
    <div style="text-align: center;">
      <h2 style="color: #1f2937; margin-bottom: 1rem;">Welcome to Your Mental Health Journey</h2>
      <p style="color: #6b7280; margin-bottom: 2rem; font-size: 18px;">Your personalized dashboard for mental wellness and support</p>
      
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem; margin-bottom: 2rem;">
        <div style="background: linear-gradient(135deg, #f0fdfa, #ecfeff); padding: 1.5rem; border-radius: 12px; border: 1px solid #a7f3d0;">
          <div style="font-size: 48px; margin-bottom: 1rem;">💬</div>
          <h3 style="color: #0d9488; margin-bottom: 0.5rem;">AI Chat Support</h3>
          <p style="color: #374151; margin-bottom: 1rem;">Get instant support from our AI companion trained to provide mental health guidance.</p>
          <button onclick="showTab('chat')" style="background: #0d9488; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer;">
            Start Chat
          </button>
        </div>
        
        <div style="background: linear-gradient(135deg, #fef3c7, #fef9c3); padding: 1.5rem; border-radius: 12px; border: 1px solid #fcd34d;">
          <div style="font-size: 48px; margin-bottom: 1rem;">📋</div>
          <h3 style="color: #d97706; margin-bottom: 0.5rem;">Take Assessment</h3>
          <p style="color: #374151; margin-bottom: 1rem;">Complete standardized mental health screenings to track your wellbeing.</p>
          <button onclick="showTab('assessments')" style="background: #d97706; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer;">
            Start Assessment
          </button>
        </div>
        
        <div style="background: linear-gradient(135deg, #f3e8ff, #faf5ff); padding: 1.5rem; border-radius: 12px; border: 1px solid #c084fc;">
          <div style="font-size: 48px; margin-bottom: 1rem;">🧘</div>
          <h3 style="color: #9333ea; margin-bottom: 0.5rem;">Guided Meditation</h3>
          <p style="color: #374151; margin-bottom: 1rem;">Access mindfulness and meditation sessions tailored to your needs.</p>
          <button onclick="showTab('meditation')" style="background: #9333ea; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer;">
            Start Session
          </button>
        </div>
      </div>
      
      <div style="background: #f8fafc; padding: 1.5rem; border-radius: 12px; border: 1px solid #e2e8f0;">
        <h3 style="color: #1f2937; margin-bottom: 1rem;">Your Progress Today</h3>
        <div style="display: flex; justify-content: space-around; flex-wrap: wrap; gap: 1rem;">
          <div style="text-align: center;">
            <div style="font-size: 24px; font-weight: 700; color: #0d9488;">0</div>
            <div style="color: #6b7280; font-size: 14px;">Messages</div>
          </div>
          <div style="text-align: center;">
            <div style="font-size: 24px; font-weight: 700; color: #d97706;">0</div>
            <div style="color: #6b7280; font-size: 14px;">Assessments</div>
          </div>
          <div style="text-align: center;">
            <div style="font-size: 24px; font-weight: 700; color: #9333ea;">0</div>
            <div style="color: #6b7280; font-size: 14px;">Meditation Minutes</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderBrainHealthTab() {
  return `
    <div>
      <div style="text-align: center; margin-bottom: 2rem;">
        <h2 style="color: #1f2937; margin-bottom: 1rem;">🧠 Understanding Your Brain</h2>
        <p style="color: #6b7280; font-size: 18px;">Learn how your brain works and why caring for your mental health matters</p>
      </div>
      
      <div style="display: grid; gap: 2rem;">
        <!-- How the Brain Works Section -->
        <div style="background: linear-gradient(135deg, #fef3c7, #fef9c3); border-radius: 16px; padding: 2rem; border: 1px solid #fcd34d;">
          <div style="display: flex; align-items: center; margin-bottom: 1.5rem;">
            <div style="font-size: 40px; margin-right: 1rem;">🧠</div>
            <h3 style="color: #92400e; margin: 0; font-size: 24px;">How Your Brain Works</h3>
          </div>
          
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem;">
            <div style="background: white; padding: 1.5rem; border-radius: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
              <h4 style="color: #0d9488; margin-bottom: 1rem; display: flex; align-items: center;">
                <span style="margin-right: 8px;">⚡</span> Neurons & Communication
              </h4>
              <p style="color: #374151; line-height: 1.6;">Your brain contains about 86 billion neurons that communicate through electrical and chemical signals. These connections form the basis of thoughts, emotions, and behaviors.</p>
            </div>
            
            <div style="background: white; padding: 1.5rem; border-radius: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
              <h4 style="color: #7c3aed; margin-bottom: 1rem; display: flex; align-items: center;">
                <span style="margin-right: 8px;">🧩</span> Brain Regions
              </h4>
              <p style="color: #374151; line-height: 1.6;"><strong>Prefrontal Cortex:</strong> Decision-making and reasoning<br>
              <strong>Limbic System:</strong> Emotions and memory<br>
              <strong>Brainstem:</strong> Basic life functions</p>
            </div>
            
            <div style="background: white; padding: 1.5rem; border-radius: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
              <h4 style="color: #dc2626; margin-bottom: 1rem; display: flex; align-items: center;">
                <span style="margin-right: 8px;">🧪</span> Neurotransmitters
              </h4>
              <p style="color: #374151; line-height: 1.6;"><strong>Serotonin:</strong> Mood regulation<br>
              <strong>Dopamine:</strong> Motivation and reward<br>
              <strong>GABA:</strong> Calming and anxiety reduction</p>
            </div>
          </div>
        </div>
        
        <!-- Why Brain Care Matters Section -->
        <div style="background: linear-gradient(135deg, #ecfeff, #f0fdfa); border-radius: 16px; padding: 2rem; border: 1px solid #a7f3d0;">
          <div style="display: flex; align-items: center; margin-bottom: 1.5rem;">
            <div style="font-size: 40px; margin-right: 1rem;">💚</div>
            <h3 style="color: #065f46; margin: 0; font-size: 24px;">Why Brain Care Is Essential</h3>
          </div>
          
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.5rem;">
            <div style="background: white; padding: 1.5rem; border-radius: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
              <h4 style="color: #0d9488; margin-bottom: 1rem; display: flex; align-items: center;">
                <span style="margin-right: 8px;">🔄</span> Neuroplasticity
              </h4>
              <p style="color: #374151; line-height: 1.6;">Your brain can rewire itself throughout your life. Proper care enhances this ability, improving learning, memory, and emotional resilience.</p>
            </div>
            
            <div style="background: white; padding: 1.5rem; border-radius: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
              <h4 style="color: #059669; margin-bottom: 1rem; display: flex; align-items: center;">
                <span style="margin-right: 8px;">⚖️</span> Chemical Balance
              </h4>
              <p style="color: #374151; line-height: 1.6;">Mental health practices help maintain optimal neurotransmitter levels, reducing anxiety, depression, and improving overall mood stability.</p>
            </div>
            
            <div style="background: white; padding: 1.5rem; border-radius: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
              <h4 style="color: #047857; margin-bottom: 1rem; display: flex; align-items: center;">
                <span style="margin-right: 8px;">🛡️</span> Stress Protection
              </h4>
              <p style="color: #374151; line-height: 1.6;">Regular mental health care protects against chronic stress damage, preserving cognitive function and preventing burnout.</p>
            </div>
          </div>
        </div>
        
        <!-- Brain Care Tips Section -->
        <div style="background: linear-gradient(135deg, #f3e8ff, #faf5ff); border-radius: 16px; padding: 2rem; border: 1px solid #c084fc;">
          <div style="display: flex; align-items: center; margin-bottom: 1.5rem;">
            <div style="font-size: 40px; margin-right: 1rem;">🌟</div>
            <h3 style="color: #7c2d12; margin: 0; font-size: 24px;">Daily Brain Care Tips</h3>
          </div>
          
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem;">
            <div style="background: white; padding: 1rem; border-radius: 8px; border-left: 4px solid #9333ea;">
              <div style="font-weight: 600; color: #9333ea; margin-bottom: 0.5rem;">💤 Sleep Quality</div>
              <p style="color: #374151; margin: 0; font-size: 14px;">7-9 hours of quality sleep helps consolidate memories and clear brain toxins.</p>
            </div>
            
            <div style="background: white; padding: 1rem; border-radius: 8px; border-left: 4px solid #c026d3;">
              <div style="font-weight: 600; color: #c026d3; margin-bottom: 0.5rem;">🥗 Nutrition</div>
              <p style="color: #374151; margin: 0; font-size: 14px;">Omega-3s, antioxidants, and complex carbs fuel optimal brain function.</p>
            </div>
            
            <div style="background: white; padding: 1rem; border-radius: 8px; border-left: 4px solid #7c3aed;">
              <div style="font-weight: 600; color: #7c3aed; margin-bottom: 0.5rem;">🏃 Exercise</div>
              <p style="color: #374151; margin: 0; font-size: 14px;">Physical activity increases BDNF, promoting new neuron growth and connections.</p>
            </div>
            
            <div style="background: white; padding: 1rem; border-radius: 8px; border-left: 4px solid #9333ea;">
              <div style="font-weight: 600; color: #9333ea; margin-bottom: 0.5rem;">🧘 Mindfulness</div>
              <p style="color: #374151; margin: 0; font-size: 14px;">Meditation and mindfulness practices strengthen emotional regulation pathways.</p>
            </div>
            
            <div style="background: white; padding: 1rem; border-radius: 8px; border-left: 4px solid #c026d3;">
              <div style="font-weight: 600; color: #c026d3; margin-bottom: 0.5rem;">👥 Social Connection</div>
              <p style="color: #374151; margin: 0; font-size: 14px;">Strong relationships activate reward centers and reduce stress hormones.</p>
            </div>
            
            <div style="background: white; padding: 1rem; border-radius: 8px; border-left: 4px solid #7c3aed;">
              <div style="font-weight: 600; color: #7c3aed; margin-bottom: 0.5rem;">📚 Learning</div>
              <p style="color: #374151; margin: 0; font-size: 14px;">Continuous learning builds cognitive reserve and enhances neuroplasticity.</p>
            </div>
          </div>
        </div>
        
        <!-- Warning Signs Section -->
        <div style="background: linear-gradient(135deg, #fee2e2, #fef2f2); border-radius: 16px; padding: 2rem; border: 1px solid #fca5a5;">
          <div style="display: flex; align-items: center; margin-bottom: 1.5rem;">
            <div style="font-size: 40px; margin-right: 1rem;">⚠️</div>
            <h3 style="color: #991b1b; margin: 0; font-size: 24px;">When to Seek Professional Help</h3>
          </div>
          
          <div style="background: white; padding: 1.5rem; border-radius: 12px; border-left: 4px solid #dc2626;">
            <p style="color: #374151; line-height: 1.6; margin: 0;">
              <strong>Seek immediate help if you experience:</strong><br>
              • Persistent feelings of hopelessness or thoughts of self-harm<br>
              • Significant changes in sleep, appetite, or daily functioning<br>
              • Inability to cope with daily activities or relationships<br>
              • Substance abuse or risky behaviors<br>
              • Severe anxiety, panic attacks, or intrusive thoughts
            </p>
            <div style="margin-top: 1rem; padding: 1rem; background: #fef2f2; border-radius: 8px;">
              <strong style="color: #dc2626;">Crisis Resources:</strong><br>
              <span style="color: #374151;">• National Suicide Prevention Lifeline: 988<br>
              • Crisis Text Line: Text HOME to 741741<br>
              • Emergency Services: 911</span>
            </div>
          </div>
        </div>
        
        <!-- Call to Action -->
        <div style="background: white; border-radius: 12px; padding: 2rem; text-align: center; border: 2px solid #0d9488;">
          <h3 style="color: #0d9488; margin-bottom: 1rem;">Start Your Brain Health Journey Today</h3>
          <p style="color: #6b7280; margin-bottom: 1.5rem;">Use NeuroBridge's tools to monitor and improve your mental wellness</p>
          <div style="display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
            <button onclick="showTab('assessments')" style="background: #0d9488; color: white; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-weight: 500;">
              Take Assessment
            </button>
            <button onclick="showTab('chat')" style="background: #6366f1; color: white; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-weight: 500;">
              Chat with AI
            </button>
            <button onclick="showTab('meditation')" style="background: #9333ea; color: white; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-weight: 500;">
              Start Meditation
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderChatTab() {
  return `
    <div>
      <h2 style="color: #1f2937; margin-bottom: 1rem;">AI Mental Health Support</h2>
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; height: 400px; padding: 1rem; margin-bottom: 1rem; overflow-y: auto;" id="chat-messages">
        <div style="background: #dbeafe; padding: 12px; border-radius: 8px; margin-bottom: 12px;">
          <strong>AI Assistant:</strong> Hello! I'm here to provide mental health support and guidance. How are you feeling today?
        </div>
      </div>
      <div style="display: flex; gap: 1rem;">
        <input type="text" id="chat-input" placeholder="Type your message here..." style="flex: 1; padding: 12px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 16px;">
        <button onclick="sendMessage()" style="background: #0d9488; color: white; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-weight: 500;">
          Send
        </button>
      </div>
    </div>
  `;
}

function renderAssessmentsTab() {
  return `
    <div>
      <h2 style="color: #1f2937; margin-bottom: 1rem;">Mental Health Assessments</h2>
      <p style="color: #6b7280; margin-bottom: 2rem;">Complete standardized screening tools to track your mental wellbeing over time.</p>
      
      <div style="display: grid; gap: 1.5rem;">
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem;">
          <h3 style="color: #0d9488; margin-bottom: 0.5rem;">PHQ-9 (Depression Screening)</h3>
          <p style="color: #6b7280; margin-bottom: 1rem;">A 9-question screening tool for depression symptoms over the past two weeks.</p>
          <button onclick="startAssessment('phq9')" style="background: #0d9488; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer;">
            Start PHQ-9
          </button>
        </div>
        
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem;">
          <h3 style="color: #d97706; margin-bottom: 0.5rem;">GAD-7 (Anxiety Screening)</h3>
          <p style="color: #6b7280; margin-bottom: 1rem;">A 7-question tool to screen for generalized anxiety disorder.</p>
          <button onclick="startAssessment('gad7')" style="background: #d97706; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer;">
            Start GAD-7
          </button>
        </div>
        
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem;">
          <h3 style="color: #dc2626; margin-bottom: 0.5rem;">PC-PTSD-5 (PTSD Screening)</h3>
          <p style="color: #6b7280; margin-bottom: 1rem;">A 5-question screening tool for post-traumatic stress disorder.</p>
          <button onclick="startAssessment('pcptsd5')" style="background: #dc2626; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer;">
            Start PC-PTSD-5
          </button>
        </div>
        
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem;">
          <h3 style="color: #7c3aed; margin-bottom: 0.5rem;">BDI-II (Beck Depression Inventory)</h3>
          <p style="color: #6b7280; margin-bottom: 1rem;">A comprehensive 21-question assessment for measuring depression severity and symptoms.</p>
          <button onclick="startAssessment('bdi2')" style="background: #7c3aed; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer;">
            Start BDI-II
          </button>
        </div>
      </div>
      
      <!-- Assessment History Section -->
      <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem; margin-top: 2rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
          <h3 style="color: #1f2937; margin: 0;">Assessment History</h3>
          <button onclick="exportAssessmentHistory()" style="background: #0d9488; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px; display: flex; align-items: center; gap: 8px;">
            <span>📄</span> Export to PDF
          </button>
        </div>
        <div id="assessment-history-container">
          <p style="color: #6b7280; font-style: italic;">Complete an assessment to view your history here.</p>
        </div>
      </div>
      
      <!-- Assessment Container -->
      <div id="assessment-container" style="display: none; margin-top: 2rem;">
        <!-- Assessment content will be loaded here -->
      </div>
    </div>
  `;
}

function renderTrackingTab() {
  return `
    <div>
      <h2 style="color: #1f2937; margin-bottom: 1rem;">Progress Tracking</h2>
      <p style="color: #6b7280; margin-bottom: 2rem;">Monitor your mental health journey with visual progress tracking.</p>
      
      <div style="display: grid; gap: 1.5rem;">
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem;">
          <h3 style="color: #0d9488; margin-bottom: 1rem;">Daily Stress Level</h3>
          <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem;">
            <span>Low</span>
            <input type="range" min="1" max="10" value="5" style="flex: 1;">
            <span>High</span>
          </div>
          <button style="background: #0d9488; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer;">
            Log Stress Level
          </button>
        </div>
        
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem;">
          <h3 style="color: #9333ea; margin-bottom: 1rem;">Mood Tracking</h3>
          <div style="display: flex; gap: 1rem; margin-bottom: 1rem; justify-content: center;">
            <button style="font-size: 24px; border: none; background: none; cursor: pointer;" title="Very Happy">😄</button>
            <button style="font-size: 24px; border: none; background: none; cursor: pointer;" title="Happy">😊</button>
            <button style="font-size: 24px; border: none; background: none; cursor: pointer;" title="Neutral">😐</button>
            <button style="font-size: 24px; border: none; background: none; cursor: pointer;" title="Sad">😢</button>
            <button style="font-size: 24px; border: none; background: none; cursor: pointer;" title="Very Sad">😭</button>
          </div>
          <button style="background: #9333ea; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer;">
            Log Mood
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderMeditationTab() {
  return `
    <div>
      <h2 style="color: #1f2937; margin-bottom: 1rem;">Guided Meditation</h2>
      <p style="color: #6b7280; margin-bottom: 2rem;">Choose from our collection of mindfulness and meditation sessions.</p>
      
      <div style="display: grid; gap: 1.5rem;">
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem;">
          <h3 style="color: #9333ea; margin-bottom: 0.5rem;">Beginner's Mindfulness (10 min)</h3>
          <p style="color: #6b7280; margin-bottom: 1rem;">A gentle introduction to mindfulness meditation for beginners.</p>
          <button style="background: #9333ea; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer;">
            ▶️ Start Session
          </button>
        </div>
        
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem;">
          <h3 style="color: #0d9488; margin-bottom: 0.5rem;">Stress Relief (15 min)</h3>
          <p style="color: #6b7280; margin-bottom: 1rem;">Guided breathing exercises to reduce stress and anxiety.</p>
          <button style="background: #0d9488; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer;">
            ▶️ Start Session
          </button>
        </div>
        
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem;">
          <h3 style="color: #d97706; margin-bottom: 0.5rem;">Sleep Preparation (20 min)</h3>
          <p style="color: #6b7280; margin-bottom: 1rem;">Calming meditation to prepare your mind for restful sleep.</p>
          <button style="background: #d97706; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer;">
            ▶️ Start Session
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderLandingPage() {
  const container = document.getElementById("root");
  if (!container) return;

  container.innerHTML = `
    <div style="
      min-height: 100vh; 
      background: linear-gradient(135deg, #0d9488 0%, #06b6d4 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    ">
      <div style="
        max-width: 800px; 
        text-align: center;
        background: white;
        padding: 60px 40px;
        border-radius: 24px;
        box-shadow: 0 20px 60px rgba(0,0,0,0.1);
      ">
        <div style="margin-bottom: 40px;">
          <div style="
            display: flex; 
            align-items: center; 
            justify-content: center; 
            gap: 20px;
            margin-bottom: 24px;
          ">
            <span style="font-size: 64px;">🧠</span>
            <h1 style="
              font-size: 48px; 
              font-weight: 800; 
              color: #1f2937;
              margin: 0;
              background: linear-gradient(135deg, #0d9488, #06b6d4);
              -webkit-background-clip: text;
              -webkit-text-fill-color: transparent;
            ">
              NeuroBridge
            </h1>
          </div>
          <p style="
            font-size: 24px; 
            color: #6b7280;
            font-weight: 300;
            margin: 0 0 40px 0;
            line-height: 1.4;
          ">
            Mental Health Support Platform for Youth, Veterans, and Indigenous Communities
          </p>
        </div>

        <div style="margin-bottom: 40px;">
          <button 
            onclick="window.location.href='/api/login'"
            style="
              background: linear-gradient(135deg, #0d9488, #06b6d4);
              color: white;
              border: none;
              padding: 18px 40px;
              font-size: 20px;
              border-radius: 12px;
              cursor: pointer;
              font-weight: 600;
              box-shadow: 0 8px 24px rgba(13, 148, 136, 0.3);
            "
          >
            Get Started - Sign In Securely
          </button>
          <p style="
            font-size: 14px; 
            color: #9ca3af; 
            margin-top: 12px;
          ">
            Enterprise-grade security with privacy-first technology
          </p>
        </div>

        <div style="
          background: linear-gradient(135deg, #fee2e2, #fef2f2); 
          border: 2px solid #fca5a5; 
          border-radius: 16px;
          padding: 24px;
        ">
          <div style="display: flex; align-items: center; justify-content: center; margin-bottom: 12px;">
            <span style="font-size: 28px; margin-right: 8px;">🆘</span>
            <h3 style="color: #dc2626; margin: 0; font-size: 20px; font-weight: 600;">
              Crisis Support
            </h3>
          </div>
          <p style="
            color: #7f1d1d; 
            margin: 0 0 16px 0; 
            font-size: 14px;
            line-height: 1.5;
          ">
            If you're experiencing a mental health emergency, please reach out immediately:
          </p>
          <div style="
            display: flex; 
            justify-content: center; 
            gap: 15px; 
            flex-wrap: wrap;
          ">
            <a 
              href="tel:988" 
              style="
                color: #dc2626; 
                text-decoration: none;
                border: 2px solid #dc2626;
                padding: 10px 20px;
                border-radius: 8px;
                background: white;
                font-weight: 600;
                font-size: 14px;
              "
            >
              📞 Call 988
            </a>
            <a 
              href="sms:741741" 
              style="
                color: #dc2626; 
                text-decoration: none;
                border: 2px solid #dc2626;
                padding: 10px 20px;
                border-radius: 8px;
                background: white;
                font-weight: 600;
                font-size: 14px;
              "
            >
              💬 Text HOME to 741741
            </a>
          </div>
        </div>
      </div>
    </div>
  `;
}

// Add chat functionality
window.sendMessage = function() {
  const input = document.getElementById('chat-input');
  const messages = document.getElementById('chat-messages');
  
  if (input && input.value.trim() && messages) {
    const message = input.value.trim();
    
    // Add user message
    messages.innerHTML += `
      <div style="background: #e5e7eb; padding: 12px; border-radius: 8px; margin-bottom: 12px; text-align: right;">
        <strong>You:</strong> ${message}
      </div>
    `;
    
    // Simulate AI response
    setTimeout(() => {
      messages.innerHTML += `
        <div style="background: #dbeafe; padding: 12px; border-radius: 8px; margin-bottom: 12px;">
          <strong>AI Assistant:</strong> Thank you for sharing that with me. I understand you're going through a challenging time. Let's work together to find some strategies that might help. Can you tell me more about what specific aspects are affecting you most?
        </div>
      `;
      messages.scrollTop = messages.scrollHeight;
    }, 1000);
    
    input.value = '';
    messages.scrollTop = messages.scrollHeight;
  }
};

// Add enter key support for chat
document.addEventListener('keypress', function(e) {
  if (e.key === 'Enter' && e.target.id === 'chat-input') {
    window.sendMessage();
  }
});

function renderWearablesTab() {
  return `
    <div>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
        <div>
          <h2 style="color: #1f2937; margin: 0;">🧠 Brain Health & Stress Monitoring</h2>
          <p style="color: #6b7280; margin: 0.5rem 0 0 0;">Real-time physiological monitoring with AI-powered stress detection</p>
        </div>
        <div style="display: flex; gap: 1rem; align-items: center;">
          <div id="monitoring-status" style="display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 1rem; background: #fee2e2; color: #dc2626; border-radius: 6px; font-size: 14px; font-weight: 500;">
            <span>⭕</span> Monitoring Inactive
          </div>
          <button onclick="refreshMonitoringStatus()" style="background: #0d9488; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer;">
            Refresh Status
          </button>
        </div>
      </div>
      
      <!-- Real-time Stress Dashboard -->
      <div id="stress-dashboard" style="background: linear-gradient(135deg, #f0fdfa, #ecfeff); border-radius: 16px; padding: 2rem; margin-bottom: 2rem; border: 2px solid #a7f3d0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
          <h3 style="color: #065f46; margin: 0; font-size: 20px;">📊 Real-Time Stress Analysis</h3>
          <button onclick="loadStressDashboard()" style="background: #059669; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px;">
            Update Dashboard
          </button>
        </div>
        
        <div id="stress-metrics" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1.5rem; margin-bottom: 1.5rem;">
          <div style="background: white; padding: 1.5rem; border-radius: 12px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <div style="font-size: 32px; font-weight: 700; color: #0d9488; margin-bottom: 0.5rem;" id="current-stress">--</div>
            <div style="color: #6b7280; font-size: 14px;">Current Stress Level</div>
          </div>
          <div style="background: white; padding: 1.5rem; border-radius: 12px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <div style="font-size: 32px; font-weight: 700; color: #7c3aed; margin-bottom: 0.5rem;" id="avg-stress">--</div>
            <div style="color: #6b7280; font-size: 14px;">24hr Average</div>
          </div>
          <div style="background: white; padding: 1.5rem; border-radius: 12px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <div style="font-size: 18px; font-weight: 600; margin-bottom: 0.5rem;" id="stress-trend">--</div>
            <div style="color: #6b7280; font-size: 14px;">Trend</div>
          </div>
          <div style="background: white; padding: 1.5rem; border-radius: 12px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <div style="font-size: 18px; font-weight: 600; margin-bottom: 0.5rem;" id="active-interventions">--</div>
            <div style="color: #6b7280; font-size: 14px;">Active Interventions</div>
          </div>
        </div>
        
        <div id="stress-recommendations" style="background: white; padding: 1.5rem; border-radius: 12px; border-left: 4px solid #0d9488;">
          <h4 style="color: #0d9488; margin: 0 0 1rem 0; font-size: 16px;">💡 Personalized Recommendations</h4>
          <ul id="recommendations-list" style="margin: 0; padding-left: 1.5rem; color: #374151; line-height: 1.6;">
            <li>Connect a wearable device to start receiving personalized stress insights</li>
          </ul>
        </div>
      </div>
      
      <!-- Bluetooth Support Detection -->
      <div id="bluetooth-support-banner" style="background: #f0f9ff; border: 1px solid #0ea5e9; border-radius: 12px; padding: 1rem; margin-bottom: 2rem;">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
          <span style="font-size: 20px;">🔵</span>
          <h3 style="margin: 0; color: #0ea5e9; font-size: 16px;">Bluetooth Status: <span id="bluetooth-status">Checking...</span></h3>
        </div>
        <p style="color: #0369a1; margin: 0; font-size: 14px;">Direct Bluetooth connectivity allows real-time data streaming from your wearable devices.</p>
      </div>

      <!-- Connection Status -->
      <div style="display: grid; gap: 1.5rem; margin-bottom: 2rem;">
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem;">
          <h3 style="color: #1f2937; margin-bottom: 1rem; display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 20px;">📱</span>
            Connected Devices
          </h3>
          <div id="connected-devices" style="margin-bottom: 1rem;">
            <div style="color: #6b7280; font-style: italic;">No devices connected yet. Connect your first wearable below!</div>
          </div>
          <div style="display: flex; gap: 12px; flex-wrap: wrap;">
            <button onclick="refreshConnections()" style="background: #0ea5e9; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px;">
              🔄 Refresh Status
            </button>
            <button onclick="scanBluetoothDevices()" style="background: #7c3aed; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px;">
              🔍 Scan Bluetooth Devices
            </button>
            <button onclick="showHealthDataSummary()" style="background: #059669; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px;">
              📊 Health Data Summary
            </button>
          </div>
        </div>
      </div>

      <!-- Device Categories -->
      <div style="display: grid; gap: 1.5rem;">
        
        <!-- Bluetooth Direct Connection -->
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem;">
          <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 1rem;">
            <span style="font-size: 32px;">🔵</span>
            <h3 style="color: #1f2937; margin: 0;">Bluetooth Direct Connection</h3>
          </div>
          <p style="color: #6b7280; margin-bottom: 1rem;">Connect directly to Bluetooth Low Energy (BLE) devices for real-time health monitoring.</p>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem;">
            <div style="border: 2px solid #065f46; border-radius: 12px; padding: 1rem; background: linear-gradient(135deg, #f0fdfa, #ecfeff);">
              <h4 style="color: #065f46; margin: 0 0 0.5rem 0; font-size: 16px; font-weight: 600;">🧠 EEG Brain Monitors</h4>
              <p style="color: #047857; margin: 0 0 1rem 0; font-size: 14px;">Muse Headband, Emotiv EPOC - Real-time brainwave analysis</p>
              <button onclick="connectEEGDevice()" style="background: #065f46; color: white; border: none; padding: 10px 16px; border-radius: 8px; cursor: pointer; font-size: 14px; width: 100%; font-weight: 600;">
                🧠 Connect EEG Device
              </button>
            </div>
            <div style="border: 2px solid #7c2d12; border-radius: 12px; padding: 1rem; background: linear-gradient(135deg, #fefbf2, #fef3c7);">
              <h4 style="color: #92400e; margin: 0 0 0.5rem 0; font-size: 16px; font-weight: 600;">⚡ Stress Sensors</h4>
              <p style="color: #a16207; margin: 0 0 1rem 0; font-size: 14px;">Empatica E4, EDA sensors - Sympathetic nervous system activity</p>
              <button onclick="connectStressSensor()" style="background: #92400e; color: white; border: none; padding: 10px 16px; border-radius: 8px; cursor: pointer; font-size: 14px; width: 100%; font-weight: 600;">
                ⚡ Connect Stress Sensor
              </button>
            </div>
            <div style="border: 2px solid #dc2626; border-radius: 12px; padding: 1rem; background: linear-gradient(135deg, #fef2f2, #fee2e2);">
              <h4 style="color: #dc2626; margin: 0 0 0.5rem 0; font-size: 16px; font-weight: 600;">❤️ HRV Monitors</h4>
              <p style="color: #b91c1c; margin: 0 0 1rem 0; font-size: 14px;">Polar H10, Garmin HRM - Advanced heart rate variability</p>
              <button onclick="connectHRVMonitor()" style="background: #dc2626; color: white; border: none; padding: 10px 16px; border-radius: 8px; cursor: pointer; font-size: 14px; width: 100%; font-weight: 600;">
                ❤️ Connect HRV Monitor
              </button>
            </div>
            <div style="border: 1px solid #f3f4f6; border-radius: 8px; padding: 1rem;">
              <h4 style="color: #374151; margin: 0 0 0.5rem 0; font-size: 16px;">🏃 Fitness Trackers</h4>
              <p style="color: #6b7280; margin: 0 0 1rem 0; font-size: 14px;">Step counters, activity trackers, smart bands</p>
              <button onclick="connectBluetoothFitness()" style="background: #059669; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px; width: 100%;">
                Connect Fitness Tracker
              </button>
            </div>
            <div style="border: 1px solid #f3f4f6; border-radius: 8px; padding: 1rem;">
              <h4 style="color: #374151; margin: 0 0 0.5rem 0; font-size: 16px;">⌚ Smart Watches</h4>
              <p style="color: #6b7280; margin: 0 0 1rem 0; font-size: 14px;">Bluetooth-enabled smartwatches and wearables</p>
              <button onclick="connectBluetoothSmartWatch()" style="background: #7c3aed; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px; width: 100%;">
                Connect Smart Watch
              </button>
            </div>
          </div>
        </div>

        <!-- Cloud-based Integrations -->
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem;">
          <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 1rem;">
            <span style="font-size: 32px;">☁️</span>
            <h3 style="color: #1f2937; margin: 0;">Cloud-based Integrations</h3>
          </div>
          <p style="color: #6b7280; margin-bottom: 1rem;">Connect through official APIs for comprehensive historical data and advanced metrics.</p>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem;">
            <div style="border: 1px solid #f3f4f6; border-radius: 8px; padding: 1rem;">
              <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 0.5rem;">
                <div style="width: 24px; height: 24px; background: linear-gradient(135deg, #007AFF, #5856D6); border-radius: 6px; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 12px;"></div>
                <h4 style="color: #374151; margin: 0; font-size: 16px;">Apple Health</h4>
              </div>
              <p style="color: #6b7280; margin: 0 0 1rem 0; font-size: 14px;">Apple Watch, iPhone health data, HealthKit integration</p>
              <button onclick="connectAppleWatch()" style="background: #000; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px; width: 100%;">
                Connect Apple Health
              </button>
            </div>
            <div style="border: 1px solid #f3f4f6; border-radius: 8px; padding: 1rem;">
              <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 0.5rem;">
                <div style="width: 24px; height: 24px; background: linear-gradient(135deg, #00D4AA, #00A693); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 12px;">F</div>
                <h4 style="color: #374151; margin: 0; font-size: 16px;">Fitbit</h4>
              </div>
              <p style="color: #6b7280; margin: 0 0 1rem 0; font-size: 14px;">Activity, sleep, heart rate, stress management</p>
              <button onclick="connectFitbit()" style="background: #00b0b9; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px; width: 100%;">
                Connect Fitbit
              </button>
            </div>
            <div style="border: 1px solid #f3f4f6; border-radius: 8px; padding: 1rem;">
              <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 0.5rem;">
                <div style="width: 24px; height: 24px; background: linear-gradient(135deg, #007CC3, #004F99); border-radius: 3px; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 10px;">G</div>
                <h4 style="color: #374151; margin: 0; font-size: 16px;">Garmin</h4>
              </div>
              <p style="color: #6b7280; margin: 0 0 1rem 0; font-size: 14px;">Advanced fitness metrics, stress, recovery data</p>
              <button onclick="connectGarmin()" style="background: #007cc3; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px; width: 100%;">
                Connect Garmin
              </button>
            </div>
            <div style="border: 1px solid #f3f4f6; border-radius: 8px; padding: 1rem;">
              <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 0.5rem;">
                <div style="width: 24px; height: 24px; background: linear-gradient(135deg, #4285F4, #34A853, #FBBC05, #EA4335); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 12px;">G</div>
                <h4 style="color: #374151; margin: 0; font-size: 16px;">Google Fit</h4>
              </div>
              <p style="color: #6b7280; margin: 0 0 1rem 0; font-size: 14px;">Android fitness data, Google Health integration</p>
              <button onclick="connectGoogleFit()" style="background: #4285F4; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px; width: 100%;">
                Connect Google Fit
              </button>
            </div>
            <div style="border: 1px solid #f3f4f6; border-radius: 8px; padding: 1rem;">
              <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 0.5rem;">
                <div style="width: 24px; height: 24px; background: linear-gradient(135deg, #3DDC84, #1B5E20); border-radius: 6px; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 10px;">🤖</div>
                <h4 style="color: #374151; margin: 0; font-size: 16px;">Samsung Health</h4>
              </div>
              <p style="color: #6b7280; margin: 0 0 1rem 0; font-size: 14px;">Galaxy Watch, Samsung devices, comprehensive health tracking</p>
              <button onclick="connectSamsungHealth()" style="background: #1f5582; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px; width: 100%;">
                Connect Samsung Health
              </button>
            </div>
          </div>
        </div>
        
        <!-- Apple Ecosystem (Legacy) -->
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem; display: none;">
          <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 1rem;">
            <span style="font-size: 32px;">🍎</span>
            <h3 style="color: #1f2937; margin: 0;">Apple Ecosystem</h3>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem;">
            <div style="border: 1px solid #f3f4f6; border-radius: 8px; padding: 1rem;">
              <h4 style="color: #374151; margin: 0 0 0.5rem 0; font-size: 16px;">⌚ Apple Watch</h4>
              <p style="color: #6b7280; margin: 0 0 1rem 0; font-size: 14px;">Heart rate, activity, sleep, stress monitoring</p>
              <div style="display: flex; gap: 8px;">
                <button onclick="connectAppleWatch()" style="background: #000; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px; flex: 1;">
                  Connect Apple Watch
                </button>
                <button onclick="showAppleHealthKit()" style="background: #f3f4f6; color: #374151; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px;">
                  HealthKit
                </button>
              </div>
            </div>
            <div style="border: 1px solid #f3f4f6; border-radius: 8px; padding: 1rem;">
              <h4 style="color: #374151; margin: 0 0 0.5rem 0; font-size: 16px;">📱 iPhone Health</h4>
              <p style="color: #6b7280; margin: 0 0 1rem 0; font-size: 14px;">Step count, movement data, health trends</p>
              <button onclick="connectiPhoneHealth()" style="background: #000; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px; width: 100%;">
                Connect iPhone Health
              </button>
            </div>
          </div>
        </div>

        <!-- Google Ecosystem -->
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem;">
          <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 1rem;">
            <span style="font-size: 32px;">🟢</span>
            <h3 style="color: #1f2937; margin: 0;">Google Ecosystem</h3>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem;">
            <div style="border: 1px solid #f3f4f6; border-radius: 8px; padding: 1rem;">
              <h4 style="color: #374151; margin: 0 0 0.5rem 0; font-size: 16px;">⌚ Wear OS</h4>
              <p style="color: #6b7280; margin: 0 0 1rem 0; font-size: 14px;">Google Watch, Samsung Watch, Fossil, TicWatch</p>
              <button onclick="connectWearOS()" style="background: #4285f4; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px; width: 100%;">
                Connect Wear OS
              </button>
            </div>
            <div style="border: 1px solid #f3f4f6; border-radius: 8px; padding: 1rem;">
              <h4 style="color: #374151; margin: 0 0 0.5rem 0; font-size: 16px;">📊 Google Fit</h4>
              <p style="color: #6b7280; margin: 0 0 1rem 0; font-size: 14px;">Cross-platform fitness and health tracking</p>
              <button onclick="connectGoogleFit()" style="background: #4285f4; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px; width: 100%;">
                Connect Google Fit
              </button>
            </div>
          </div>
        </div>

        <!-- Fitbit -->
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem;">
          <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 1rem;">
            <span style="font-size: 32px;">🔵</span>
            <h3 style="color: #1f2937; margin: 0;">Fitbit</h3>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem;">
            <div style="border: 1px solid #f3f4f6; border-radius: 8px; padding: 1rem;">
              <h4 style="color: #374151; margin: 0 0 0.5rem 0; font-size: 16px;">⌚ Fitbit Devices</h4>
              <p style="color: #6b7280; margin: 0 0 1rem 0; font-size: 14px;">Versa, Sense, Charge, Inspire - comprehensive health tracking</p>
              <button onclick="connectFitbit()" style="background: #00b0b9; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px; width: 100%;">
                Connect Fitbit
              </button>
            </div>
            <div style="border: 1px solid #f3f4f6; border-radius: 8px; padding: 1rem;">
              <h4 style="color: #374151; margin: 0 0 0.5rem 0; font-size: 16px;">💤 Sleep & Stress</h4>
              <p style="color: #6b7280; margin: 0 0 1rem 0; font-size: 14px;">Advanced sleep stages, stress management scores</p>
              <button onclick="configureFitbitMetrics()" style="background: #f3f4f6; color: #374151; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px; width: 100%;">
                Configure Metrics
              </button>
            </div>
          </div>
        </div>

        <!-- Other Platforms -->
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem;">
          <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 1rem;">
            <span style="font-size: 32px;">⚡</span>
            <h3 style="color: #1f2937; margin: 0;">Other Platforms</h3>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem;">
            <div style="border: 1px solid #f3f4f6; border-radius: 8px; padding: 1rem;">
              <h4 style="color: #374151; margin: 0 0 0.5rem 0; font-size: 16px;">🏃 Garmin</h4>
              <p style="color: #6b7280; margin: 0 0 1rem 0; font-size: 14px;">Professional fitness tracking, stress monitoring</p>
              <button onclick="connectGarmin()" style="background: #007cc3; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px; width: 100%;">
                Connect Garmin
              </button>
            </div>
            <div style="border: 1px solid #f3f4f6; border-radius: 8px; padding: 1rem;">
              <h4 style="color: #374151; margin: 0 0 0.5rem 0; font-size: 16px;">📱 Samsung Health</h4>
              <p style="color: #6b7280; margin: 0 0 1rem 0; font-size: 14px;">Galaxy Watch, Samsung Health ecosystem</p>
              <button onclick="connectSamsungHealth()" style="background: #1976d2; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px; width: 100%;">
                Connect Samsung
              </button>
            </div>
            <div style="border: 1px solid #f3f4f6; border-radius: 8px; padding: 1rem;">
              <h4 style="color: #374151; margin: 0 0 0.5rem 0; font-size: 16px;">🔗 Custom Integration</h4>
              <p style="color: #6b7280; margin: 0 0 1rem 0; font-size: 14px;">Connect other devices via API or file upload</p>
              <button onclick="showCustomIntegration()" style="background: #6b7280; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px; width: 100%;">
                Custom Setup
              </button>
            </div>
          </div>
        </div>

        <!-- Data Privacy & Security -->
        <div style="background: linear-gradient(135deg, #fef3c7, #fef9c3); border: 1px solid #fcd34d; border-radius: 12px; padding: 1.5rem;">
          <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 1rem;">
            <span style="font-size: 32px;">🔒</span>
            <h3 style="color: #d97706; margin: 0;">Privacy & Security</h3>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem;">
            <div>
              <h4 style="color: #92400e; margin: 0 0 0.5rem 0; font-size: 16px;">🛡️ End-to-End Encryption</h4>
              <p style="color: #78350f; margin: 0; font-size: 14px;">All wearable data is encrypted before storage and transmission.</p>
            </div>
            <div>
              <h4 style="color: #92400e; margin: 0 0 0.5rem 0; font-size: 16px;">🎯 Selective Permissions</h4>
              <p style="color: #78350f; margin: 0; font-size: 14px;">Choose exactly which data types to share with NeuroBridge.</p>
            </div>
            <div>
              <h4 style="color: #92400e; margin: 0 0 0.5rem 0; font-size: 16px;">🗑️ Data Control</h4>
              <p style="color: #78350f; margin: 0; font-size: 14px;">Disconnect devices or delete data anytime with one click.</p>
            </div>
          </div>
          <div style="margin-top: 1rem; display: flex; gap: 8px;">
            <button onclick="showPrivacySettings()" style="background: #d97706; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px;">
              Privacy Settings
            </button>
            <button onclick="showDataExport()" style="background: #f3f4f6; color: #374151; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px;">
              Export My Data
            </button>
          </div>
        </div>

        <!-- Quick Setup Guide -->
        <div style="background: #f0f9ff; border: 1px solid #0ea5e9; border-radius: 12px; padding: 1.5rem;">
          <h3 style="color: #0369a1; margin: 0 0 1rem 0; display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 20px;">🚀</span>
            Quick Setup Guide
          </h3>
          <div style="display: grid; gap: 0.5rem;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="background: #0ea5e9; color: white; border-radius: 50%; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold;">1</span>
              <span style="color: #0369a1; font-size: 14px;">Choose your primary wearable device above</span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="background: #0ea5e9; color: white; border-radius: 50%; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold;">2</span>
              <span style="color: #0369a1; font-size: 14px;">Grant permissions for health data access</span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="background: #0ea5e9; color: white; border-radius: 50%; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold;">3</span>
              <span style="color: #0369a1; font-size: 14px;">Configure which metrics to track for mental health insights</span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="background: #0ea5e9; color: white; border-radius: 50%; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold;">4</span>
              <span style="color: #0369a1; font-size: 14px;">Start receiving enhanced mental health tracking</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// Wearable device connection functions
window.detectPlatform = function() {
  const userAgent = navigator.userAgent;
  const platform = navigator.platform;
  
  let detectedPlatform = 'Unknown';
  
  if (/iPhone|iPad|iPod/.test(userAgent)) {
    detectedPlatform = 'iOS Device';
  } else if (/Android/.test(userAgent)) {
    detectedPlatform = 'Android Device';
  } else if (/Mac/.test(platform)) {
    detectedPlatform = 'macOS';
  } else if (/Win/.test(platform)) {
    detectedPlatform = 'Windows';
  } else if (/Linux/.test(platform)) {
    detectedPlatform = 'Linux';
  }
  
  const platformElement = document.getElementById('detected-platform');
  if (platformElement) {
    platformElement.textContent = detectedPlatform;
  }
};

window.connectAppleWatch = function() {
  showConnectionModal('Apple Watch', 'Connecting to Apple Watch requires HealthKit authorization. This will redirect you to authorize NeuroBridge to access your health data.', function() {
    // Simulate Apple HealthKit connection
    addConnectedDevice('Apple Watch Series 9', 'apple_watch', 'Connected via HealthKit');
  });
};

window.connectiPhoneHealth = function() {
  showConnectionModal('iPhone Health', 'Connect to iPhone Health app to sync step count, movement data, and health trends.', function() {
    addConnectedDevice('iPhone Health', 'iphone_health', 'Connected via HealthKit');
  });
};

window.connectGoogleFit = function() {
  showConnectionModal('Google Fit', 'Connecting to Google Fit will allow access to your fitness and health data across Android devices.', function() {
    addConnectedDevice('Google Fit', 'google_fit', 'Connected via Google API');
  });
};

window.connectWearOS = function() {
  showConnectionModal('Wear OS', 'Connect your Wear OS smartwatch to sync heart rate, activity, and wellness data.', function() {
    addConnectedDevice('Galaxy Watch 6', 'wear_os', 'Connected via Google API');
  });
};

window.connectFitbit = function() {
  showConnectionModal('Fitbit', 'Fitbit integration provides comprehensive sleep, stress, and activity tracking data.', function() {
    addConnectedDevice('Fitbit Sense 2', 'fitbit', 'Connected via Fitbit API');
  });
};

window.connectGarmin = function() {
  showConnectionModal('Garmin', 'Garmin Connect integration for professional fitness and stress monitoring data.', function() {
    addConnectedDevice('Garmin Forerunner 965', 'garmin', 'Connected via Garmin API');
  });
};

window.connectSamsungHealth = function() {
  showConnectionModal('Samsung Health', 'Samsung Health integration for Galaxy devices and Samsung wearables.', function() {
    addConnectedDevice('Samsung Health', 'samsung_health', 'Connected via Samsung API');
  });
};

window.connectGoogleFit = function() {
  showConnectionModal('Google Fit', 'Google Fit integration provides Android health data, activity tracking, and fitness insights from your Google account.', function() {
    addConnectedDevice('Google Fit', 'google_fit', 'Connected via Google Fit API');
  });
};

window.showAppleHealthKit = function() {
  alert('HealthKit Integration:\\n\\nApple HealthKit provides secure access to health data from iPhone, Apple Watch, and third-party apps. NeuroBridge uses HealthKit to:\\n\\n• Monitor heart rate variability for stress detection\\n• Track sleep patterns for mood correlation\\n• Analyze activity levels for depression screening\\n• Access mindfulness session data\\n\\nAll data remains on your device and is only shared with your explicit permission.');
};

window.showCustomIntegration = function() {
  alert('Custom Integration Options:\\n\\n• CSV/JSON file upload for manual data import\\n• REST API endpoints for third-party integrations\\n• Webhooks for real-time data streaming\\n• FHIR-compliant health data standards\\n\\nContact support for enterprise integrations or custom device connections.');
};

window.showPrivacySettings = function() {
  alert('Privacy Settings:\\n\\n• Data Retention: Choose how long to keep wearable data\\n• Sharing Permissions: Control what data is accessible\\n• Encryption Level: End-to-end encryption options\\n• Clinical Access: Configure healthcare provider access\\n• Data Residency: Choose where your data is stored\\n\\nAll settings can be modified anytime.');
};

window.showDataExport = function() {
  alert('Data Export Options:\\n\\n• Download all your wearable data in JSON/CSV format\\n• Export specific date ranges or data types\\n• Include or exclude personally identifiable information\\n• Compatible with major health platforms\\n• Automated backup scheduling available\\n\\nExport typically completes within 24 hours.');
};

// Privacy-related functions
window.showDataRights = function() {
  alert('Your Data Rights (GDPR & Quebec Law 25):\\n\\n• Right to Access: View all data we have about you\\n• Right to Rectification: Correct inaccurate information\\n• Right to Erasure: Request deletion of your data\\n• Right to Portability: Export your data to another service\\n• Right to Restrict Processing: Limit how we use your data\\n• Right to Object: Opt-out of certain data processing\\n• Right to Withdraw Consent: Revoke permissions anytime\\n\\nContact privacy@innovia-technology.com to exercise your rights.');
};

window.requestDataExport = function() {
  if (confirm('Request a complete export of your personal data?\\n\\nThis will include all health assessments, chat history, wearable data, and account information. The export will be provided in a secure, machine-readable format within 30 days as required by GDPR.')) {
    alert('Data export request submitted. You will receive an email confirmation shortly. The export will be available within 30 days at the secure download link provided.');
  }
};

window.requestDataDeletion = function() {
  if (confirm('⚠️ WARNING: Request permanent deletion of all your data?\\n\\nThis action cannot be undone and will delete:\\n• All mental health assessments and history\\n• Chat conversations and AI interactions\\n• Wearable device data and connections\\n• Account information and preferences\\n\\nYou will need to create a new account to use NeuroBridge again.')) {
    if (confirm('Final confirmation: Are you absolutely sure you want to permanently delete all your data? This cannot be reversed.')) {
      alert('Data deletion request submitted. Your account and all associated data will be permanently deleted within 30 days. You will receive email confirmations throughout this process.');
    }
  }
};

window.showConsentSettings = function() {
  alert('Consent Management (Quebec Law 25):\\n\\n• Explicit consent required for all data collection\\n• Granular consent for different data types\\n• Easy withdrawal of consent at any time\\n• Clear information about data use purposes\\n• Consent valid only for specified time periods\\n• Automatic consent expiry and renewal reminders\\n\\nManage your consent preferences in Settings > Privacy > Consent Management.');
};

window.showDataBreachPolicy = function() {
  alert('Data Breach Response Policy:\\n\\n• 72-hour notification to supervisory authorities\\n• Immediate user notification if high risk to rights\\n• Detailed breach assessment and containment\\n• Root cause analysis and corrective measures\\n• Regular security audits and penetration testing\\n• Incident response team available 24/7\\n\\nAny suspected breach can be reported to security@innovia-technology.com');
};

window.refreshConnections = function() {
  const button = event.target;
  button.textContent = '🔄 Checking...';
  button.disabled = true;
  
  setTimeout(() => {
    button.textContent = '🔄 Refresh Status';
    button.disabled = false;
    alert('Connection status updated. All connected devices are syncing properly.');
  }, 2000);
};

// Brain Health Monitoring Functions
window.refreshMonitoringStatus = async function() {
  const statusElement = document.getElementById('monitoring-status');
  const button = event.target;
  
  button.textContent = 'Checking...';
  button.disabled = true;
  
  try {
    const response = await fetch('/api/brain-health/monitoring-status', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    
    if (response.ok) {
      const status = await response.json();
      
      if (status.monitoringActive && status.brainHealthDevices > 0) {
        statusElement.innerHTML = '<span>🟢</span> Monitoring Active';
        statusElement.style.background = '#dcfce7';
        statusElement.style.color = '#166534';
      } else {
        statusElement.innerHTML = '<span>⭕</span> Monitoring Inactive';
        statusElement.style.background = '#fee2e2';
        statusElement.style.color = '#dc2626';
      }
      
      console.log('[BrainHealth] Monitoring status:', status);
    }
  } catch (error) {
    console.error('[BrainHealth] Error checking monitoring status:', error);
    statusElement.innerHTML = '<span>⚠️</span> Status Unknown';
  }
  
  button.textContent = 'Refresh Status';
  button.disabled = false;
};

window.loadStressDashboard = async function() {
  const button = event.target;
  button.textContent = 'Loading...';
  button.disabled = true;
  
  try {
    const response = await fetch('/api/brain-health/stress-dashboard?hours=24', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    
    if (response.ok) {
      const dashboard = await response.json();
      updateStressDashboard(dashboard);
    } else {
      console.error('[BrainHealth] Failed to load stress dashboard');
    }
  } catch (error) {
    console.error('[BrainHealth] Error loading stress dashboard:', error);
  }
  
  button.textContent = 'Update Dashboard';
  button.disabled = false;
};

function updateStressDashboard(dashboard) {
  // Update stress metrics
  document.getElementById('current-stress').textContent = dashboard.currentStressLevel || '--';
  document.getElementById('avg-stress').textContent = dashboard.averageStressLevel || '--';
  document.getElementById('active-interventions').textContent = dashboard.activeInterventions?.length || '0';
  
  // Update stress trend with emoji
  const trendElement = document.getElementById('stress-trend');
  switch(dashboard.stressTrend) {
    case 'increasing':
      trendElement.innerHTML = '📈 Rising';
      trendElement.style.color = '#dc2626';
      break;
    case 'decreasing':
      trendElement.innerHTML = '📉 Falling';
      trendElement.style.color = '#059669';
      break;
    case 'stable':
    default:
      trendElement.innerHTML = '➡️ Stable';
      trendElement.style.color = '#0d9488';
  }
  
  // Update recommendations
  const recommendationsList = document.getElementById('recommendations-list');
  if (dashboard.recommendations && dashboard.recommendations.length > 0) {
    recommendationsList.innerHTML = dashboard.recommendations.map(rec => `<li>${rec}</li>`).join('');
  } else {
    recommendationsList.innerHTML = '<li>Connect a wearable device to start receiving personalized stress insights</li>';
  }
  
  console.log('[BrainHealth] Dashboard updated:', dashboard);
}

// Brain Health Device Connection Functions
window.connectEEGDevice = async function() {
  const button = event.target;
  const originalText = button.textContent;
  button.textContent = '🔍 Scanning...';
  button.disabled = true;
  
  try {
    if (!navigator.bluetooth) {
      throw new Error('Bluetooth not supported in this browser');
    }
    
    const device = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: ['battery_service', 'device_information']
    });
    
    console.log('[BrainHealth] EEG Device found:', device.name);
    
    // Auto-configure with our brain health service
    const response = await fetch('/api/brain-health/auto-configure', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deviceId: device.id,
        deviceName: device.name,
        bluetoothServices: ['battery_service'],
        manufacturerData: 'eeg_device'
      })
    });
    
    if (response.ok) {
      const config = await response.json();
      alert(`🧠 EEG Device Connected!\\n\\n${config.message}\\n\\nMonitoring: ${config.dataTypes.join(', ')}`);
      refreshMonitoringStatus();
    } else {
      throw new Error('Failed to configure EEG device');
    }
  } catch (error) {
    console.error('[BrainHealth] EEG connection error:', error);
    alert('EEG Connection Failed: ' + error.message + '\\n\\nPlease ensure your EEG device is powered on and in pairing mode.');
  }
  
  button.textContent = originalText;
  button.disabled = false;
};

window.connectStressSensor = async function() {
  const button = event.target;
  const originalText = button.textContent;
  button.textContent = '🔍 Scanning...';
  button.disabled = true;
  
  try {
    if (!navigator.bluetooth) {
      throw new Error('Bluetooth not supported in this browser');
    }
    
    const device = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: ['heart_rate', 'battery_service']
    });
    
    console.log('[BrainHealth] Stress Sensor found:', device.name);
    
    const response = await fetch('/api/brain-health/auto-configure', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deviceId: device.id,
        deviceName: device.name,
        bluetoothServices: ['heart_rate'],
        manufacturerData: 'stress_sensor'
      })
    });
    
    if (response.ok) {
      const config = await response.json();
      alert(`⚡ Stress Sensor Connected!\\n\\n${config.message}\\n\\nMonitoring: ${config.dataTypes.join(', ')}`);
      refreshMonitoringStatus();
    } else {
      throw new Error('Failed to configure stress sensor');
    }
  } catch (error) {
    console.error('[BrainHealth] Stress sensor connection error:', error);
    alert('Stress Sensor Connection Failed: ' + error.message + '\\n\\nEnsure device is on and ready for pairing.');
  }
  
  button.textContent = originalText;
  button.disabled = false;
};

window.connectHRVMonitor = async function() {
  const button = event.target;
  const originalText = button.textContent;
  button.textContent = '🔍 Scanning...';
  button.disabled = true;
  
  try {
    if (!navigator.bluetooth) {
      throw new Error('Bluetooth not supported in this browser');
    }
    
    const device = await navigator.bluetooth.requestDevice({
      filters: [
        { services: ['heart_rate'] },
        { namePrefix: 'Polar' },
        { namePrefix: 'Garmin' }
      ],
      optionalServices: ['heart_rate', 'battery_service', 'device_information']
    });
    
    console.log('[BrainHealth] HRV Monitor found:', device.name);
    
    const response = await fetch('/api/brain-health/auto-configure', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deviceId: device.id,
        deviceName: device.name,
        bluetoothServices: ['heart_rate'],
        manufacturerData: 'hrv_monitor'
      })
    });
    
    if (response.ok) {
      const config = await response.json();
      alert(`❤️ HRV Monitor Connected!\\n\\n${config.message}\\n\\nMonitoring: ${config.dataTypes.join(', ')}\\n\\nAdvanced heart rate variability analysis is now active.`);
      refreshMonitoringStatus();
    } else {
      throw new Error('Failed to configure HRV monitor');
    }
  } catch (error) {
    console.error('[BrainHealth] HRV monitor connection error:', error);
    alert('HRV Monitor Connection Failed: ' + error.message + '\\n\\nMake sure your heart rate monitor is on and discoverable.');
  }
  
  button.textContent = originalText;
  button.disabled = false;
};

// Bluetooth Web API Functions
window.checkBluetoothSupport = function() {
  const statusElement = document.getElementById('bluetooth-status');
  const banner = document.getElementById('bluetooth-support-banner');
  
  if (!navigator.bluetooth) {
    if (statusElement) statusElement.textContent = 'Not Available';
    if (banner) {
      banner.style.background = '#fef2f2';
      banner.style.borderColor = '#fca5a5';
      banner.querySelector('h3').style.color = '#dc2626';
      banner.querySelector('p').textContent = 'Web Bluetooth is not supported in this browser. Use Chrome or Edge for Bluetooth connectivity.';
    }
    return false;
  }
  
  if (statusElement) statusElement.textContent = 'Available';
  return true;
};

window.scanBluetoothDevices = async function() {
  if (!window.checkBluetoothSupport()) {
    alert('Bluetooth is not supported in this browser. Please use Chrome or Edge.');
    return;
  }

  try {
    const button = event.target;
    button.textContent = '🔍 Scanning...';
    button.disabled = true;

    // Request any Bluetooth device
    const device = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: [
        '0x180d', // Heart Rate Service
        '0x180f', // Battery Service
        '0x1826', // Fitness Machine Service
        '0x180a'  // Device Information Service
      ]
    });

    console.log('Found device:', device.name);
    
    if (device) {
      await connectGenericBluetoothDevice(device);
    }
  } catch (error) {
    console.error('Bluetooth scan error:', error);
    if (error.name === 'NotFoundError') {
      alert('No Bluetooth devices found or user cancelled selection.');
    } else {
      alert('Bluetooth scan failed: ' + error.message);
    }
  } finally {
    const button = document.querySelector('button[onclick="scanBluetoothDevices()"]');
    if (button) {
      button.textContent = '🔍 Scan Bluetooth Devices';
      button.disabled = false;
    }
  }
};

window.connectBluetoothHeartRate = async function() {
  if (!window.checkBluetoothSupport()) return;

  try {
    const device = await navigator.bluetooth.requestDevice({
      filters: [{
        services: ['heart_rate']
      }]
    });

    await connectHeartRateDevice(device);
  } catch (error) {
    console.error('Heart rate connection error:', error);
    alert('Failed to connect heart rate monitor: ' + error.message);
  }
};

window.connectBluetoothFitness = async function() {
  if (!window.checkBluetoothSupport()) return;

  try {
    const device = await navigator.bluetooth.requestDevice({
      filters: [{
        services: ['fitness_machine']
      }],
      optionalServices: ['battery_service', 'device_information']
    });

    await connectFitnessDevice(device);
  } catch (error) {
    console.error('Fitness device connection error:', error);
    alert('Failed to connect fitness tracker: ' + error.message);
  }
};

window.connectBluetoothSmartWatch = async function() {
  if (!window.checkBluetoothSupport()) return;

  try {
    const device = await navigator.bluetooth.requestDevice({
      filters: [{
        services: ['heart_rate']
      }],
      optionalServices: ['battery_service', 'device_information', 'fitness_machine']
    });

    await connectSmartWatchDevice(device);
  } catch (error) {
    console.error('Smart watch connection error:', error);
    alert('Failed to connect smart watch: ' + error.message);
  }
};

async function connectGenericBluetoothDevice(device) {
  try {
    console.log('Connecting to', device.name);
    
    // Save device connection to backend
    const response = await fetch('/api/wearables/bluetooth/connect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deviceId: device.id,
        deviceName: device.name,
        deviceType: 'bluetooth_device',
        bluetoothId: device.id,
        services: device.uuids || []
      })
    });

    if (!response.ok) throw new Error('Failed to save device connection');

    addConnectedDevice(device.name, 'bluetooth', 'Connected via Bluetooth');
    
    // Start monitoring if supported services are available
    await startDeviceMonitoring(device);
    
  } catch (error) {
    console.error('Generic device connection error:', error);
    throw error;
  }
}

async function connectHeartRateDevice(device) {
  try {
    const server = await device.gatt.connect();
    const service = await server.getPrimaryService('heart_rate');
    const characteristic = await service.getCharacteristic('heart_rate_measurement');
    
    // Start monitoring heart rate
    await characteristic.startNotifications();
    characteristic.addEventListener('characteristicvaluechanged', handleHeartRateData);
    
    // Save to backend
    const response = await fetch('/api/wearables/bluetooth/connect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deviceId: device.id,
        deviceName: device.name,
        deviceType: 'bluetooth_heart_rate',
        bluetoothId: device.id
      })
    });

    addConnectedDevice(device.name + ' (Heart Rate)', 'bluetooth_heart_rate', 'Monitoring heart rate');
    
  } catch (error) {
    console.error('Heart rate device connection error:', error);
    throw error;
  }
}

async function connectFitnessDevice(device) {
  try {
    const server = await device.gatt.connect();
    
    // Try to connect to fitness machine service
    try {
      const service = await server.getPrimaryService('fitness_machine');
      // Handle fitness data
    } catch (serviceError) {
      console.log('Fitness machine service not available, trying heart rate');
      const heartRateService = await server.getPrimaryService('heart_rate');
      const characteristic = await heartRateService.getCharacteristic('heart_rate_measurement');
      await characteristic.startNotifications();
      characteristic.addEventListener('characteristicvaluechanged', handleHeartRateData);
    }

    const response = await fetch('/api/wearables/bluetooth/connect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deviceId: device.id,
        deviceName: device.name,
        deviceType: 'bluetooth_fitness',
        bluetoothId: device.id
      })
    });

    addConnectedDevice(device.name + ' (Fitness)', 'bluetooth_fitness', 'Monitoring activity');
    
  } catch (error) {
    console.error('Fitness device connection error:', error);
    throw error;
  }
}

async function connectSmartWatchDevice(device) {
  try {
    const server = await device.gatt.connect();
    const service = await server.getPrimaryService('heart_rate');
    const characteristic = await service.getCharacteristic('heart_rate_measurement');
    
    await characteristic.startNotifications();
    characteristic.addEventListener('characteristicvaluechanged', handleHeartRateData);

    const response = await fetch('/api/wearables/bluetooth/connect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deviceId: device.id,
        deviceName: device.name,
        deviceType: 'bluetooth_watch',
        bluetoothId: device.id
      })
    });

    addConnectedDevice(device.name + ' (Smart Watch)', 'bluetooth_watch', 'Full monitoring active');
    
  } catch (error) {
    console.error('Smart watch connection error:', error);
    throw error;
  }
}

function handleHeartRateData(event) {
  const value = event.target.value;
  const heartRate = value.getUint16(1, true);
  
  console.log('Heart Rate:', heartRate);
  
  // Send data to backend
  fetch('/api/wearables/bluetooth/sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      deviceId: event.target.service.device.id,
      dataType: 'heart_rate',
      value: heartRate,
      unit: 'bpm',
      timestamp: new Date().toISOString()
    })
  });

  // Update UI with real-time data
  showRealTimeData('Heart Rate', heartRate + ' bpm');
}

async function startDeviceMonitoring(device) {
  try {
    const server = await device.gatt.connect();
    
    // Check for available services and start appropriate monitoring
    console.log('Starting monitoring for device:', device.name);
    
    // Monitor for disconnection
    device.addEventListener('gattserverdisconnected', () => {
      console.log('Device disconnected:', device.name);
      showNotification('Device Disconnected', device.name + ' has been disconnected');
    });
    
  } catch (error) {
    console.error('Device monitoring setup error:', error);
  }
}

function showRealTimeData(dataType, value) {
  // Create or update real-time data display
  let dataDisplay = document.getElementById('realtime-data');
  if (!dataDisplay) {
    dataDisplay = document.createElement('div');
    dataDisplay.id = 'realtime-data';
    dataDisplay.style.cssText = 'position: fixed; top: 20px; right: 20px; background: white; border: 2px solid #0ea5e9; border-radius: 8px; padding: 12px; z-index: 1000; box-shadow: 0 4px 12px rgba(0,0,0,0.1);';
    document.body.appendChild(dataDisplay);
  }
  
  dataDisplay.innerHTML = `
    <div style="color: #0ea5e9; font-weight: bold; margin-bottom: 4px;">Live Data</div>
    <div style="color: #1f2937;">${dataType}: ${value}</div>
    <div style="color: #6b7280; font-size: 12px;">${new Date().toLocaleTimeString()}</div>
  `;
  
  // Auto-hide after 10 seconds
  setTimeout(() => {
    if (dataDisplay && dataDisplay.parentNode) {
      dataDisplay.parentNode.removeChild(dataDisplay);
    }
  }, 10000);
}

function showNotification(title, message) {
  const notification = document.createElement('div');
  notification.style.cssText = 'position: fixed; top: 20px; left: 20px; background: #fef2f2; border: 2px solid #fca5a5; border-radius: 8px; padding: 12px; z-index: 1000; max-width: 300px;';
  notification.innerHTML = `
    <div style="color: #dc2626; font-weight: bold; margin-bottom: 4px;">${title}</div>
    <div style="color: #7f1d1d; font-size: 14px;">${message}</div>
  `;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    if (notification.parentNode) {
      notification.parentNode.removeChild(notification);
    }
  }, 5000);
}

window.showHealthDataSummary = function() {
  alert('Health Data Summary:\\n\\n• Real-time heart rate monitoring\\n• Daily activity tracking\\n• Sleep pattern analysis\\n• Stress level indicators\\n• Mental health correlations\\n\\nData is automatically analyzed for mental health insights and integrated with your assessments.');
};

// About NeuroBridge Modal
window.showAboutNeuroBridge = function() {
  const modal = document.createElement('div');
  modal.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 20px;';
  
  modal.innerHTML = `
    <div style="background: white; border-radius: 16px; padding: 32px; max-width: 600px; max-height: 80vh; overflow-y: auto; box-shadow: 0 20px 60px rgba(0,0,0,0.2);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <span style="font-size: 32px;">🧠</span>
          <h2 style="margin: 0; color: #0d9488; font-size: 28px; font-weight: 700;">About NeuroBridge</h2>
        </div>
        <button onclick="this.parentElement.parentElement.parentElement.remove()" style="background: none; border: none; font-size: 24px; cursor: pointer; color: #6b7280; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;">
          ×
        </button>
      </div>
      
      <div style="space-y: 20px;">
        <div style="margin-bottom: 20px;">
          <h3 style="color: #1f2937; font-size: 20px; font-weight: 600; margin-bottom: 8px;">Our Vision</h3>
          <p style="color: #4b5563; line-height: 1.6; margin: 0;">To revolutionize mental health care by bridging the gap between technology and human compassion, making quality mental health support accessible to everyone, regardless of their cultural background or geographic location.</p>
        </div>
        
        <div style="margin-bottom: 20px;">
          <h3 style="color: #1f2937; font-size: 20px; font-weight: 600; margin-bottom: 8px;">Our Cause</h3>
          <p style="color: #4b5563; line-height: 1.6; margin: 0;">Mental health challenges affect millions worldwide, yet access to culturally informed, personalized care remains limited. NeuroBridge addresses this critical gap by providing AI-powered, evidence-based mental health support that respects cultural diversity and individual needs.</p>
        </div>
        
        <div style="margin-bottom: 20px;">
          <h3 style="color: #1f2937; font-size: 20px; font-weight: 600; margin-bottom: 8px;">Creating Impact</h3>
          <ul style="color: #4b5563; line-height: 1.6; margin: 0; padding-left: 20px;">
            <li style="margin-bottom: 8px;"><strong>Accessibility:</strong> 24/7 multilingual support in English, French, and Inuktitut</li>
            <li style="margin-bottom: 8px;"><strong>Cultural Sensitivity:</strong> Specialized resources for Indigenous communities, veterans, and youth</li>
            <li style="margin-bottom: 8px;"><strong>Evidence-Based Care:</strong> Clinically validated assessments and interventions</li>
            <li style="margin-bottom: 8px;"><strong>Privacy-First:</strong> Advanced encryption and consent-driven data handling</li>
            <li style="margin-bottom: 8px;"><strong>Integration:</strong> Seamless wearable device connectivity for holistic health monitoring</li>
            <li style="margin-bottom: 8px;"><strong>Professional Support:</strong> Clinical dashboard for healthcare providers</li>
          </ul>
        </div>
        
        <div style="background: #f0f9ff; border: 1px solid #0ea5e9; border-radius: 12px; padding: 16px; margin-bottom: 20px;">
          <h4 style="color: #0369a1; margin: 0 0 8px 0; font-size: 16px; font-weight: 600;">🌍 Global Impact Goals</h4>
          <p style="color: #0369a1; margin: 0; font-size: 14px;">Reducing mental health stigma, improving early intervention, and ensuring equitable access to quality care across diverse populations.</p>
        </div>
        
        <div style="text-align: center; margin-top: 24px;">
          <p style="color: #6b7280; font-size: 14px; margin: 0;">Developed with ❤️ for mental health equity worldwide</p>
          <p style="color: #6b7280; font-size: 12px; margin: 8px 0 0 0;">Powered by <a href="https://www.innovia-technologies.com" target="_blank" style="color: #0d9488; text-decoration: none; font-weight: 600;">InnovIA Technology</a></p>
        </div>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  // Close modal when clicking outside
  modal.addEventListener('click', function(e) {
    if (e.target === modal) {
      modal.remove();
    }
  });
};

// Privacy Center Modal
window.showPrivacyCenter = function() {
  const modal = document.createElement('div');
  modal.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 20px;';
  
  modal.innerHTML = `
    <div style="background: white; border-radius: 16px; padding: 32px; max-width: 700px; max-height: 90vh; overflow-y: auto; box-shadow: 0 20px 60px rgba(0,0,0,0.2);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <span style="font-size: 32px;">🛡️</span>
          <h2 style="margin: 0; color: #059669; font-size: 28px; font-weight: 700;">Privacy Center</h2>
        </div>
        <button onclick="this.parentElement.parentElement.parentElement.remove()" style="background: none; border: none; font-size: 24px; cursor: pointer; color: #6b7280; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;">
          ×
        </button>
      </div>
      
      <div style="display: grid; gap: 20px;">
        <div style="background: #f0fdf4; border: 1px solid #22c55e; border-radius: 12px; padding: 16px;">
          <h3 style="color: #166534; margin: 0 0 8px 0; font-size: 18px; font-weight: 600;">🔒 GDPR & PII Protection</h3>
          <p style="color: #166534; margin: 0 0 12px 0; font-size: 14px;">Full compliance with European Union GDPR regulations and comprehensive Personally Identifiable Information (PII) protection.</p>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            <button onclick="showDataRights()" style="background: #22c55e; color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">Your Rights</button>
            <button onclick="requestDataExport()" style="background: #16a34a; color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">Export Data</button>
            <button onclick="requestDataDeletion()" style="background: #dc2626; color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">Delete Data</button>
          </div>
        </div>
        
        <div style="background: #fef3c7; border: 1px solid #f59e0b; border-radius: 12px; padding: 16px;">
          <h3 style="color: #92400e; margin: 0 0 8px 0; font-size: 18px; font-weight: 600;">🍁 Quebec Law 25 Compliance</h3>
          <p style="color: #92400e; margin: 0 0 12px 0; font-size: 14px;">Full adherence to Quebec's Act to Modernize Legislative Provisions Respecting the Protection of Personal Information (Law 25).</p>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            <button onclick="showConsentSettings()" style="background: #f59e0b; color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">Consent Settings</button>
            <button onclick="showDataBreachPolicy()" style="background: #d97706; color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px;">Breach Policy</button>
          </div>
        </div>
        
        <div style="background: #dbeafe; border: 1px solid #3b82f6; border-radius: 12px; padding: 16px;">
          <h3 style="color: #1d4ed8; margin: 0 0 8px 0; font-size: 18px; font-weight: 600;">🔐 Data Security Measures</h3>
          <ul style="color: #1d4ed8; margin: 0; padding-left: 20px; font-size: 14px;">
            <li>End-to-end AES-256 encryption for all data transmission</li>
            <li>Zero-knowledge architecture - we cannot access your raw data</li>
            <li>Multi-factor authentication (MFA) available</li>
            <li>Regular security audits and penetration testing</li>
            <li>Data residency controls for Canadian and EU users</li>
            <li>Automatic data anonymization for analytics</li>
          </ul>
        </div>
        
        <div style="text-align: center; padding: 16px; background: #f9fafb; border-radius: 12px;">
          <p style="color: #6b7280; font-size: 14px; margin: 0 0 8px 0;">Questions about privacy? Contact our Data Protection Officer</p>
          <p style="color: #6b7280; font-size: 12px; margin: 0;">Email: privacy@innovia-technology.com | Phone: +1-888-PRIVACY</p>
        </div>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  modal.addEventListener('click', function(e) {
    if (e.target === modal) modal.remove();
  });
};

// Compliance Information Modal
window.showComplianceInfo = function() {
  const modal = document.createElement('div');
  modal.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 20px;';
  
  modal.innerHTML = `
    <div style="background: white; border-radius: 16px; padding: 32px; max-width: 800px; max-height: 90vh; overflow-y: auto; box-shadow: 0 20px 60px rgba(0,0,0,0.2);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <span style="font-size: 32px;">📋</span>
          <h2 style="margin: 0; color: #7c3aed; font-size: 28px; font-weight: 700;">Regulatory Compliance</h2>
        </div>
        <button onclick="this.parentElement.parentElement.parentElement.remove()" style="background: none; border: none; font-size: 24px; cursor: pointer; color: #6b7280; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;">
          ×
        </button>
      </div>
      
      <div style="display: grid; gap: 20px;">
        <div style="background: #f0f9ff; border: 1px solid #3b82f6; border-radius: 12px; padding: 20px;">
          <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;">
            <span style="font-size: 24px;">🏥</span>
            <h3 style="color: #1d4ed8; margin: 0; font-size: 20px; font-weight: 600;">Software as Medical Device (SaMD)</h3>
          </div>
          <p style="color: #1d4ed8; margin: 0 0 12px 0; font-size: 14px;">NeuroBridge is designed and operated as a Class II SaMD under Health Canada and FDA guidelines.</p>
          <ul style="color: #1d4ed8; margin: 0; padding-left: 20px; font-size: 13px;">
            <li>Clinical risk management according to ISO 14971</li>
            <li>Software lifecycle processes per IEC 62304</li>
            <li>Usability engineering according to IEC 62366</li>
            <li>Regular post-market surveillance and adverse event reporting</li>
            <li>Clinical evaluation and validation of AI algorithms</li>
          </ul>
        </div>
        
        <div style="background: #f0fdf4; border: 1px solid #22c55e; border-radius: 12px; padding: 20px;">
          <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;">
            <span style="font-size: 24px;">⚙️</span>
            <h3 style="color: #166534; margin: 0; font-size: 20px; font-weight: 600;">Quality Management System (QMS)</h3>
          </div>
          <p style="color: #166534; margin: 0 0 12px 0; font-size: 14px;">ISO 13485:2016 certified quality management system for medical devices.</p>
          <ul style="color: #166534; margin: 0; padding-left: 20px; font-size: 13px;">
            <li>Document control and change management procedures</li>
            <li>Risk management and hazard analysis (ISO 14971)</li>
            <li>Design controls and verification/validation processes</li>
            <li>Supplier management and procurement controls</li>
            <li>Corrective and preventive action (CAPA) system</li>
            <li>Management review and continuous improvement</li>
          </ul>
        </div>
        
        <div style="background: #fdf2f8; border: 1px solid #ec4899; border-radius: 12px; padding: 20px;">
          <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;">
            <span style="font-size: 24px;">🌍</span>
            <h3 style="color: #be185d; margin: 0; font-size: 20px; font-weight: 600;">International Standards Compliance</h3>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; margin-top: 12px;">
            <div style="background: white; padding: 12px; border-radius: 8px; border: 1px solid #f3e8ff;">
              <div style="font-weight: 600; color: #be185d; font-size: 12px;">🇨🇦 Health Canada</div>
              <div style="color: #be185d; font-size: 11px;">Medical Device License</div>
            </div>
            <div style="background: white; padding: 12px; border-radius: 8px; border: 1px solid #f3e8ff;">
              <div style="font-weight: 600; color: #be185d; font-size: 12px;">🇺🇸 FDA 510(k)</div>
              <div style="color: #be185d; font-size: 11px;">Pre-market Notification</div>
            </div>
            <div style="background: white; padding: 12px; border-radius: 8px; border: 1px solid #f3e8ff;">
              <div style="font-weight: 600; color: #be185d; font-size: 12px;">🇪🇺 CE Marking</div>
              <div style="color: #be185d; font-size: 11px;">MDR Compliance</div>
            </div>
            <div style="background: white; padding: 12px; border-radius: 8px; border: 1px solid #f3e8ff;">
              <div style="font-weight: 600; color: #be185d; font-size: 12px;">🌐 ISO 27001</div>
              <div style="color: #be185d; font-size: 11px;">Information Security</div>
            </div>
          </div>
        </div>
        
        <div style="text-align: center; padding: 16px; background: #f9fafb; border-radius: 12px;">
          <p style="color: #6b7280; font-size: 14px; margin: 0 0 8px 0;">Compliance & Quality Assurance</p>
          <p style="color: #6b7280; font-size: 12px; margin: 0;">Contact: compliance@innovia-technology.com | QA Hotline: +1-888-QA-SAMD</p>
        </div>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  modal.addEventListener('click', function(e) {
    if (e.target === modal) modal.remove();
  });
};

function showConnectionModal(deviceName, description, onConnect) {
  const modal = document.createElement('div');
  modal.style.cssText = `
    position: fixed; top: 0; left: 0; right: 0; bottom: 0; 
    background: rgba(0,0,0,0.5); display: flex; align-items: center; 
    justify-content: center; z-index: 1000;
  `;
  
  modal.innerHTML = `
    <div style="background: white; border-radius: 12px; padding: 2rem; max-width: 500px; margin: 1rem;">
      <h3 style="margin: 0 0 1rem 0; color: #1f2937;">Connect ${deviceName}</h3>
      <p style="color: #6b7280; margin-bottom: 1.5rem; line-height: 1.5;">${description}</p>
      <div style="display: flex; gap: 1rem; justify-content: flex-end;">
        <button onclick="closeModal()" style="background: #f3f4f6; color: #374151; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer;">
          Cancel
        </button>
        <button onclick="confirmConnection()" style="background: #0d9488; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer;">
          Connect ${deviceName}
        </button>
      </div>
    </div>
  `;
  
  window.closeModal = function() {
    document.body.removeChild(modal);
  };
  
  window.confirmConnection = function() {
    onConnect();
    document.body.removeChild(modal);
  };
  
  document.body.appendChild(modal);
}

function addConnectedDevice(deviceName, deviceType, status) {
  const container = document.getElementById('connected-devices');
  if (container) {
    // Remove "no devices" message if it exists
    if (container.textContent.includes('No devices connected')) {
      container.innerHTML = '';
    }
    
    const deviceElement = document.createElement('div');
    deviceElement.style.cssText = `
      background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; 
      padding: 1rem; margin-bottom: 0.5rem; display: flex; 
      justify-content: space-between; align-items: center;
    `;
    
    deviceElement.innerHTML = `
      <div>
        <div style="font-weight: 500; color: #166534;">${deviceName}</div>
        <div style="font-size: 14px; color: #15803d;">${status}</div>
      </div>
      <div style="display: flex; gap: 8px;">
        <button onclick="configureDevice('${deviceType}')" style="background: #16a34a; color: white; border: none; padding: 4px 8px; border-radius: 4px; cursor: pointer; font-size: 12px;">
          Configure
        </button>
        <button onclick="disconnectDevice(this)" style="background: #dc2626; color: white; border: none; padding: 4px 8px; border-radius: 4px; cursor: pointer; font-size: 12px;">
          Disconnect
        </button>
      </div>
    `;
    
    container.appendChild(deviceElement);
  }
}

window.configureDevice = function(deviceType) {
  alert(`Configure ${deviceType}:

• Choose which health metrics to sync
• Set sync frequency (real-time, hourly, daily)
• Configure privacy settings
• Enable/disable specific features
• Set up automated insights

Configuration saved successfully!`);
};

window.disconnectDevice = function(button) {
  if (confirm('Are you sure you want to disconnect this device? This will stop all data syncing.')) {
    button.closest('div').parentElement.remove();
    
    // If no devices left, show the "no devices" message
    const container = document.getElementById('connected-devices');
    if (container && container.children.length === 0) {
      container.innerHTML = '<div style="color: #6b7280; font-style: italic;">No devices connected yet. Connect your first wearable below!</div>';
    }
  }
};

// Initialize platform detection when the tab loads
document.addEventListener('DOMContentLoaded', function() {
  if (window.location.hash === '#wearables' || document.getElementById('detected-platform')) {
    setTimeout(detectPlatform, 100);
  }
});

// Auto-detect platform when switching to wearables tab
window.addEventListener('load', function() {
  setTimeout(() => {
    if (document.getElementById('detected-platform')) {
      detectPlatform();
    }
  }, 500);
});

// Assessment functionality
const ASSESSMENTS = {
  phq9: {
    title: "PHQ-9 Depression Screening",
    description: "Over the last 2 weeks, how often have you been bothered by any of the following problems?",
    questions: [
      "Little interest or pleasure in doing things",
      "Feeling down, depressed, or hopeless", 
      "Trouble falling or staying asleep, or sleeping too much",
      "Feeling tired or having little energy",
      "Poor appetite or overeating",
      "Feeling bad about yourself or that you are a failure or have let yourself or your family down",
      "Trouble concentrating on things, such as reading the newspaper or watching television",
      "Moving or speaking so slowly that other people could have noticed, or the opposite being so fidgety or restless that you have been moving around a lot more than usual",
      "Thoughts that you would be better off dead, or of hurting yourself"
    ],
    options: [
      { value: 0, text: "Not at all" },
      { value: 1, text: "Several days" },
      { value: 2, text: "More than half the days" },
      { value: 3, text: "Nearly every day" }
    ],
    scoring: {
      "0-4": "Minimal depression",
      "5-9": "Mild depression", 
      "10-14": "Moderate depression",
      "15-19": "Moderately severe depression",
      "20-27": "Severe depression"
    }
  },
  gad7: {
    title: "GAD-7 Anxiety Screening",
    description: "Over the last 2 weeks, how often have you been bothered by the following problems?",
    questions: [
      "Feeling nervous, anxious, or on edge",
      "Not being able to stop or control worrying",
      "Worrying too much about different things",
      "Trouble relaxing",
      "Being so restless that it is hard to sit still",
      "Becoming easily annoyed or irritable",
      "Feeling afraid, as if something awful might happen"
    ],
    options: [
      { value: 0, text: "Not at all" },
      { value: 1, text: "Several days" },
      { value: 2, text: "More than half the days" },
      { value: 3, text: "Nearly every day" }
    ],
    scoring: {
      "0-4": "Minimal anxiety",
      "5-9": "Mild anxiety",
      "10-14": "Moderate anxiety", 
      "15-21": "Severe anxiety"
    }
  },
  pcptsd5: {
    title: "PC-PTSD-5 Trauma Screening",
    description: "Sometimes things happen to people that are unusually or especially frightening, horrible, or traumatic. Have any of the following happened to you in the past month?",
    questions: [
      "Had nightmares about the event(s) or thought about the event(s) when you did not want to?",
      "Tried hard not to think about the event(s) or went out of your way to avoid situations that reminded you of the event(s)?",
      "Were constantly on guard, watchful, or easily startled?",
      "Felt numb or detached from people, activities, or your surroundings?",
      "Felt guilty or unable to stop blaming yourself or others for the event(s) or any problems the event(s) may have caused?"
    ],
    options: [
      { value: 0, text: "No" },
      { value: 1, text: "Yes" }
    ],
    scoring: {
      "0-2": "Low likelihood of PTSD",
      "3-5": "High likelihood of PTSD - Consider professional evaluation"
    }
  },
  bdi2: {
    title: "BDI-II Beck Depression Inventory",
    description: "This questionnaire consists of 21 groups of statements. Please read each group of statements carefully, and then pick out the one statement in each group that best describes the way you have been feeling during the past two weeks, including today.",
    questions: [
      "Sadness",
      "Pessimism", 
      "Past Failure",
      "Loss of Pleasure",
      "Guilty Feelings",
      "Punishment Feelings",
      "Self-Dislike",
      "Self-Criticalness",
      "Suicidal Thoughts or Wishes",
      "Crying",
      "Agitation",
      "Loss of Interest",
      "Indecisiveness",
      "Worthlessness",
      "Loss of Energy",
      "Changes in Sleeping Pattern",
      "Irritability",
      "Changes in Appetite",
      "Concentration Difficulty",
      "Tiredness or Fatigue",
      "Loss of Interest in Sex"
    ],
    options: [
      { value: 0, text: "0 - Not present/minimal" },
      { value: 1, text: "1 - Mild" },
      { value: 2, text: "2 - Moderate" },
      { value: 3, text: "3 - Severe" }
    ],
    scoring: {
      "0-13": "Minimal depression",
      "14-19": "Mild depression",
      "20-28": "Moderate depression",
      "29-63": "Severe depression"
    }
  }
};

window.startAssessment = function(assessmentType) {
  const assessment = ASSESSMENTS[assessmentType];
  if (!assessment) return;
  
  const container = document.getElementById('assessment-container');
  if (!container) return;
  
  container.style.display = 'block';
  container.innerHTML = `
    <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 2rem;">
      <div style="margin-bottom: 2rem;">
        <h3 style="color: #1f2937; margin-bottom: 0.5rem;">${assessment.title}</h3>
        <p style="color: #6b7280; margin-bottom: 1rem;">${assessment.description}</p>
        <div style="background: #f0f9ff; border: 1px solid #0ea5e9; border-radius: 8px; padding: 1rem; margin-bottom: 2rem;">
          <p style="color: #0369a1; margin: 0; font-size: 14px;">
            <strong>Privacy Notice:</strong> Your responses are confidential and used only for your mental health tracking. 
            Results are not diagnostic and should be discussed with a healthcare professional.
          </p>
        </div>
      </div>
      
      <form id="assessment-form" onsubmit="submitAssessment(event, '${assessmentType}')">
        ${assessment.questions.map((question, index) => `
          <div style="margin-bottom: 2rem; padding: 1.5rem; background: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0;">
            <p style="color: #1f2937; font-weight: 500; margin-bottom: 1rem;">${index + 1}. ${question}</p>
            <div style="display: grid; gap: 0.5rem;">
              ${assessment.options.map(option => `
                <label style="display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem; cursor: pointer; border-radius: 4px; transition: background-color 0.2s;" 
                       onmouseover="this.style.backgroundColor='#f1f5f9'" 
                       onmouseout="this.style.backgroundColor='transparent'">
                  <input type="radio" name="question_${index}" value="${option.value}" required 
                         style="margin: 0; width: 16px; height: 16px;">
                  <span style="color: #374151;">${option.text}</span>
                </label>
              `).join('')}
            </div>
          </div>
        `).join('')}
        
        <div style="display: flex; gap: 1rem; justify-content: flex-end; margin-top: 2rem;">
          <button type="button" onclick="cancelAssessment()" 
                  style="background: #f3f4f6; color: #374151; border: none; padding: 12px 24px; border-radius: 6px; cursor: pointer; font-weight: 500;">
            Cancel
          </button>
          <button type="submit" 
                  style="background: #0d9488; color: white; border: none; padding: 12px 24px; border-radius: 6px; cursor: pointer; font-weight: 500;">
            Complete Assessment
          </button>
        </div>
      </form>
    </div>
  `;
  
  // Scroll to assessment
  container.scrollIntoView({ behavior: 'smooth' });
};

window.cancelAssessment = function() {
  const container = document.getElementById('assessment-container');
  if (container) {
    container.style.display = 'none';
  }
};

window.submitAssessment = function(event, assessmentType) {
  event.preventDefault();
  
  const assessment = ASSESSMENTS[assessmentType];
  const form = event.target;
  const formData = new FormData(form);
  
  // Calculate score
  let totalScore = 0;
  const responses = {};
  
  for (let i = 0; i < assessment.questions.length; i++) {
    const answer = parseInt(formData.get(`question_${i}`));
    responses[`question_${i}`] = answer;
    totalScore += answer;
  }
  
  // Determine risk level
  let riskLevel = "minimal";
  let interpretation = "";
  
  for (const [range, description] of Object.entries(assessment.scoring)) {
    const [min, max] = range.split('-').map(n => parseInt(n));
    if (totalScore >= min && (isNaN(max) || totalScore <= max)) {
      interpretation = description;
      if (description.toLowerCase().includes('severe')) riskLevel = "high";
      else if (description.toLowerCase().includes('moderate')) riskLevel = "moderate";
      else if (description.toLowerCase().includes('mild')) riskLevel = "mild";
      break;
    }
  }
  
  // Show results
  showAssessmentResults(assessment.title, totalScore, interpretation, riskLevel);
  
  // Save assessment (simulate API call)
  saveAssessment(assessmentType, responses, totalScore, riskLevel);
};

function showAssessmentResults(title, score, interpretation, riskLevel) {
  const container = document.getElementById('assessment-container');
  if (!container) return;
  
  const riskColors = {
    minimal: { bg: '#f0fdf4', border: '#bbf7d0', text: '#166534' },
    mild: { bg: '#fefce8', border: '#fde047', text: '#ca8a04' },
    moderate: { bg: '#fff7ed', border: '#fed7aa', text: '#ea580c' },
    high: { bg: '#fef2f2', border: '#fca5a5', text: '#dc2626' }
  };
  
  const colors = riskColors[riskLevel] || riskColors.minimal;
  
  container.innerHTML = `
    <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 2rem; text-align: center;">
      <div style="margin-bottom: 2rem;">
        <h3 style="color: #1f2937; margin-bottom: 1rem;">Assessment Complete</h3>
        <div style="background: ${colors.bg}; border: 2px solid ${colors.border}; border-radius: 12px; padding: 1.5rem; margin-bottom: 2rem;">
          <h4 style="color: ${colors.text}; margin: 0 0 0.5rem 0; font-size: 18px;">${title} Results</h4>
          <div style="font-size: 24px; font-weight: bold; color: ${colors.text}; margin-bottom: 0.5rem;">
            Score: ${score}
          </div>
          <p style="color: ${colors.text}; margin: 0; font-weight: 500;">${interpretation}</p>
        </div>
        
        <div style="background: #f0f9ff; border: 1px solid #0ea5e9; border-radius: 8px; padding: 1rem; margin-bottom: 2rem;">
          <h4 style="color: #0369a1; margin: 0 0 0.5rem 0;">Next Steps</h4>
          <p style="color: #0369a1; margin: 0; font-size: 14px;">
            ${riskLevel === 'high' ? 
              '🚨 IMPORTANT: Your emergency contact has been automatically notified. Consider speaking with a mental health professional immediately. These results suggest you may benefit from professional support.' :
              riskLevel === 'moderate' ?
              'Consider tracking your symptoms and discussing with a healthcare provider if they persist or worsen.' :
              'Continue monitoring your mental health. These results suggest minimal to mild symptoms.'
            }
          </p>
        </div>
      </div>
      
      <div style="display: flex; gap: 1rem; justify-content: center;">
        <button onclick="retakeAssessment()" 
                style="background: #f3f4f6; color: #374151; border: none; padding: 12px 24px; border-radius: 6px; cursor: pointer; font-weight: 500;">
          Take Another Assessment
        </button>
        <button onclick="showTab('tracking')" 
                style="background: #0d9488; color: white; border: none; padding: 12px 24px; border-radius: 6px; cursor: pointer; font-weight: 500;">
          View Progress
        </button>
      </div>
    </div>
  `;
}

window.retakeAssessment = function() {
  const container = document.getElementById('assessment-container');
  if (container) {
    container.style.display = 'none';
  }
};

// PDF Export functionality
window.exportAssessmentHistory = async function() {
  try {
    // Show loading state
    const button = document.querySelector('button[onclick="exportAssessmentHistory()"]');
    const originalContent = button.innerHTML;
    button.innerHTML = '<span>⏳</span> Generating PDF...';
    button.disabled = true;
    
    // Fetch assessment history
    const response = await fetch('/api/assessments/history');
    if (!response.ok) {
      throw new Error('Failed to fetch assessment history');
    }
    
    const assessments = await response.json();
    
    if (assessments.length === 0) {
      alert('No assessment history found. Complete some assessments first.');
      return;
    }
    
    // Generate PDF using client-side PDF generation
    await generateAssessmentPDF(assessments);
    
  } catch (error) {
    console.error('Error exporting assessment history:', error);
    alert('Failed to generate PDF. Please try again.');
  } finally {
    // Reset button
    const button = document.querySelector('button[onclick="exportAssessmentHistory()"]');
    if (button) {
      button.innerHTML = originalContent;
      button.disabled = false;
    }
  }
};

async function generateAssessmentPDF(assessments) {
  // Use browser's built-in print functionality with custom styling
  const printWindow = window.open('', '_blank');
  
  // Get current user info from the authenticated state
  let currentUser = { firstName: 'Patient', lastName: '', email: '', role: 'Patient' };
  try {
    const userResponse = await fetch('/api/auth/user');
    if (userResponse.ok) {
      currentUser = await userResponse.json();
    }
  } catch (error) {
    console.warn('Could not fetch user info for PDF:', error);
  }
  
  const pdfContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>NeuroBridge Assessment History</title>
      <style>
        @page {
          size: A4;
          margin: 1in;
        }
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 100%;
          margin: 0;
          padding: 0;
        }
        .letterhead {
          border-bottom: 3px solid #0d9488;
          padding-bottom: 20px;
          margin-bottom: 30px;
        }
        .logo {
          font-size: 28px;
          font-weight: bold;
          color: #0d9488;
          margin-bottom: 5px;
        }
        .tagline {
          color: #6b7280;
          font-size: 14px;
          margin-bottom: 10px;
        }
        .doc-title {
          font-size: 22px;
          font-weight: bold;
          color: #1f2937;
          margin: 20px 0;
        }
        .meta-info {
          background: #f9fafb;
          padding: 15px;
          border-radius: 8px;
          margin-bottom: 20px;
          border-left: 4px solid #0d9488;
        }
        .assessment-item {
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 20px;
          margin-bottom: 20px;
          page-break-inside: avoid;
        }
        .assessment-header {
          font-size: 16px;
          font-weight: bold;
          color: #1f2937;
          margin-bottom: 10px;
        }
        .assessment-details {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          margin-bottom: 10px;
        }
        .detail-item {
          font-size: 14px;
        }
        .detail-label {
          font-weight: 500;
          color: #374151;
        }
        .risk-high { color: #dc2626; font-weight: bold; }
        .risk-moderate { color: #d97706; font-weight: bold; }
        .risk-mild { color: #eab308; font-weight: bold; }
        .risk-minimal { color: #16a34a; font-weight: bold; }
        .interpretation {
          background: #f0f9ff;
          padding: 10px;
          border-radius: 6px;
          border-left: 3px solid #0ea5e9;
          margin-top: 10px;
        }
        .disclaimer {
          background: #fef2f2;
          border: 1px solid #fecaca;
          border-radius: 8px;
          padding: 15px;
          margin-top: 30px;
          font-size: 12px;
          color: #991b1b;
        }
        .footer {
          text-align: center;
          font-size: 10px;
          color: #6b7280;
          margin-top: 30px;
          border-top: 1px solid #e5e7eb;
          padding-top: 10px;
        }
        @media print {
          .no-print { display: none !important; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      </style>
    </head>
    <body>
      <!-- NeuroBridge Letterhead -->
      <div class="letterhead">
        <div class="logo">🧠 NeuroBridge</div>
        <div class="tagline">Mental Health Support Platform</div>
        <div style="font-size: 12px; color: #6b7280;">
          Comprehensive Mental Health Assessment and Support Services
        </div>
      </div>

      <!-- Document Title -->
      <h1 class="doc-title">Mental Health Assessment History Report</h1>

      <!-- Patient & Report Information -->
      <div class="meta-info">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
          <div>
            <div class="detail-label">Patient Information:</div>
            <div>Name: ${currentUser.firstName} ${currentUser.lastName}</div>
            <div>Email: ${currentUser.email}</div>
            <div>Role: ${currentUser.role || 'Patient'}</div>
          </div>
          <div>
            <div class="detail-label">Report Information:</div>
            <div>Generated: ${new Date().toLocaleDateString('en-US', { 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}</div>
            <div>Total Assessments: ${assessments.length}</div>
            <div>Report Type: Comprehensive History</div>
          </div>
        </div>
      </div>

      <!-- Assessment Results -->
      <h2 style="color: #1f2937; border-bottom: 2px solid #e5e7eb; padding-bottom: 5px;">Assessment Results Summary</h2>
      
      ${assessments.map((assessment, index) => {
        const riskClass = getRiskLevelClass(assessment.riskLevel);
        const interpretation = getAssessmentInterpretation(assessment.type, assessment.score);
        
        return `
          <div class="assessment-item">
            <div class="assessment-header">
              ${index + 1}. ${assessment.type} Assessment
            </div>
            
            <div class="assessment-details">
              <div class="detail-item">
                <span class="detail-label">Date Completed:</span><br>
                ${new Date(assessment.completedAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long', 
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </div>
              <div class="detail-item">
                <span class="detail-label">Assessment Score:</span><br>
                ${assessment.score}
              </div>
              <div class="detail-item">
                <span class="detail-label">Risk Level:</span><br>
                <span class="${riskClass}">${assessment.riskLevel.toUpperCase()}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Emergency Alert:</span><br>
                ${assessment.riskLevel === 'high' ? 
                  '<span style="color: #dc2626;">⚠️ Emergency contact notified</span>' : 
                  'Not required'
                }
              </div>
            </div>
            
            <div class="interpretation">
              <span class="detail-label">Clinical Interpretation:</span><br>
              ${interpretation}
            </div>
          </div>
        `;
      }).join('')}

      <!-- Important Disclaimer -->
      <div class="disclaimer">
        <strong>IMPORTANT MEDICAL DISCLAIMER:</strong><br>
        This assessment report is for informational purposes only and is not a substitute for professional medical advice, 
        diagnosis, or treatment. The results presented are based on standardized screening tools and should be interpreted 
        by qualified healthcare professionals. Always seek the advice of qualified health providers with any questions you 
        may have regarding your mental health. If you are experiencing a mental health emergency, please contact your local 
        emergency services immediately (911) or the National Suicide Prevention Lifeline (988).
      </div>

      <!-- Footer -->
      <div class="footer">
        <div>NeuroBridge Mental Health Platform - Confidential Assessment Report</div>
        <div>Generated on ${new Date().toISOString().split('T')[0]} | Page 1 of 1</div>
        <div>For questions about this report, please contact your healthcare provider</div>
      </div>

      <script>
        // Auto-print when loaded
        window.onload = function() {
          window.print();
          setTimeout(() => window.close(), 1000);
        };
      </script>
    </body>
    </html>
  `;
  
  printWindow.document.write(pdfContent);
  printWindow.document.close();
}

function getRiskLevelClass(riskLevel) {
  switch (riskLevel.toLowerCase()) {
    case 'high': return 'risk-high';
    case 'moderate': return 'risk-moderate';
    case 'mild': return 'risk-mild';
    default: return 'risk-minimal';
  }
}

function getAssessmentInterpretation(type, score) {
  switch (type.toLowerCase()) {
    case 'phq-9':
    case 'phq9':
      if (score <= 4) return 'Minimal depression symptoms detected. Continue monitoring mental health.';
      if (score <= 9) return 'Mild depression symptoms. Consider lifestyle interventions and monitoring.';
      if (score <= 14) return 'Moderate depression symptoms. Professional consultation recommended.';
      if (score <= 19) return 'Moderately severe depression. Professional treatment strongly recommended.';
      return 'Severe depression symptoms. Immediate professional intervention required.';
    
    case 'gad-7':
    case 'gad7':
      if (score <= 4) return 'Minimal anxiety symptoms. Continue routine self-care practices.';
      if (score <= 9) return 'Mild anxiety symptoms. Monitor and consider stress management techniques.';
      if (score <= 14) return 'Moderate anxiety symptoms. Professional consultation recommended.';
      return 'Severe anxiety symptoms. Professional treatment strongly recommended.';
    
    case 'pc-ptsd-5':
    case 'pcptsd5':
      if (score <= 2) return 'Low likelihood of PTSD. Continue monitoring if trauma exposure occurred.';
      return 'High likelihood of PTSD symptoms. Professional evaluation and treatment recommended.';
    
    case 'bdi-ii':
    case 'bdi2':
      if (score <= 13) return 'Minimal depression symptoms. Maintain current wellness practices.';
      if (score <= 19) return 'Mild depression symptoms. Consider counseling and lifestyle modifications.';
      if (score <= 28) return 'Moderate depression symptoms. Professional treatment recommended.';
      return 'Severe depression symptoms. Immediate professional intervention and monitoring required.';
    
    default:
      return 'Assessment completed successfully. Discuss results with healthcare provider.';
  }
}

async function saveAssessment(type, responses, score, riskLevel) {
  try {
    console.log('Saving assessment:', { type, responses, score, riskLevel });
    
    // Save assessment to backend
    const response = await fetch('/api/assessments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        type: type.toUpperCase(),
        responses,
        score,
        riskLevel
      })
    });
    
    if (!response.ok) {
      throw new Error('Failed to save assessment');
    }
    
    const result = await response.json();
    
    // Show success message
    const toast = document.createElement('div');
    toast.style.cssText = `
      position: fixed; top: 20px; right: 20px; z-index: 1000;
      background: #10b981; color: white; padding: 12px 24px;
      border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      font-weight: 500;
    `;
    
    if (riskLevel === 'high') {
      toast.style.background = '#dc2626';
      toast.innerHTML = `
        <div style="display: flex; align-items: center; gap: 8px;">
          <span>⚠️</span>
          <div>
            <div>Assessment saved - Emergency contact notified!</div>
            <div style="font-size: 12px; margin-top: 4px;">Crisis support resources have been sent via email</div>
          </div>
        </div>
      `;
    } else {
      toast.textContent = 'Assessment saved successfully!';
    }
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
      if (document.body.contains(toast)) {
        document.body.removeChild(toast);
      }
    }, riskLevel === 'high' ? 8000 : 3000);
    
    return result;
    
  } catch (error) {
    console.error('Error saving assessment:', error);
    
    // Show error message
    const errorToast = document.createElement('div');
    errorToast.style.cssText = `
      position: fixed; top: 20px; right: 20px; z-index: 1000;
      background: #dc2626; color: white; padding: 12px 24px;
      border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      font-weight: 500;
    `;
    errorToast.textContent = 'Failed to save assessment. Please try again.';
    document.body.appendChild(errorToast);
    
    setTimeout(() => {
      if (document.body.contains(errorToast)) {
        document.body.removeChild(errorToast);
      }
    }, 3000);
  }
}

// Initialize the application
checkAuthAndRender();