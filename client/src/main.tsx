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
            <h1 style="margin: 0; font-size: 24px; font-weight: 700; color: #0d9488;">NeuroBridge</h1>
          </div>
          <div style="display: flex; align-items: center; gap: 20px;">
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
        <div style="background: white; border-radius: 12px; padding: 1.5rem; margin-bottom: 2rem; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
          <div style="display: flex; gap: 1rem; border-bottom: 1px solid #e2e8f0; margin-bottom: 1.5rem;">
            <button onclick="showTab('home')" id="tab-home" class="tab-button" style="padding: 12px 24px; border: none; background: #0d9488; color: white; border-radius: 6px 6px 0 0; cursor: pointer; font-weight: 500;">
              🏠 Home
            </button>
            <button onclick="showTab('chat')" id="tab-chat" class="tab-button" style="padding: 12px 24px; border: none; background: #f1f5f9; color: #64748b; border-radius: 6px 6px 0 0; cursor: pointer; font-weight: 500;">
              💬 AI Chat
            </button>
            <button onclick="showTab('assessments')" id="tab-assessments" class="tab-button" style="padding: 12px 24px; border: none; background: #f1f5f9; color: #64748b; border-radius: 6px 6px 0 0; cursor: pointer; font-weight: 500;">
              📋 Assessments
            </button>
            <button onclick="showTab('tracking')" id="tab-tracking" class="tab-button" style="padding: 12px 24px; border: none; background: #f1f5f9; color: #64748b; border-radius: 6px 6px 0 0; cursor: pointer; font-weight: 500;">
              📊 Progress
            </button>
            <button onclick="showTab('meditation')" id="tab-meditation" class="tab-button" style="padding: 12px 24px; border: none; background: #f1f5f9; color: #64748b; border-radius: 6px 6px 0 0; cursor: pointer; font-weight: 500;">
              🧘 Meditation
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
    // Update tab buttons
    document.querySelectorAll('.tab-button').forEach(btn => {
      btn.style.background = '#f1f5f9';
      btn.style.color = '#64748b';
    });
    document.getElementById('tab-' + tabName).style.background = '#0d9488';
    document.getElementById('tab-' + tabName).style.color = 'white';

    // Update content
    const content = document.getElementById('tab-content');
    switch(tabName) {
      case 'home':
        content.innerHTML = renderHomeTab();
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
          <button style="background: #0d9488; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer;">
            Start PHQ-9
          </button>
        </div>
        
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem;">
          <h3 style="color: #d97706; margin-bottom: 0.5rem;">GAD-7 (Anxiety Screening)</h3>
          <p style="color: #6b7280; margin-bottom: 1rem;">A 7-question tool to screen for generalized anxiety disorder.</p>
          <button style="background: #d97706; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer;">
            Start GAD-7
          </button>
        </div>
        
        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem;">
          <h3 style="color: #dc2626; margin-bottom: 0.5rem;">PC-PTSD-5 (PTSD Screening)</h3>
          <p style="color: #6b7280; margin-bottom: 1rem;">A 5-question screening tool for post-traumatic stress disorder.</p>
          <button style="background: #dc2626; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer;">
            Start PC-PTSD-5
          </button>
        </div>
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

// Initialize the application
checkAuthAndRender();