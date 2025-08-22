console.log("main.tsx is loading...");

try {
  const container = document.getElementById("root");
  if (!container) {
    throw new Error("Root element not found");
  }
  
  console.log("Root element found, creating content...");
  
  // Direct DOM manipulation to ensure something shows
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

        <div style="
          display: grid; 
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); 
          gap: 24px;
          margin-bottom: 50px;
        ">
          <div style="
            background: linear-gradient(135deg, #f0fdfa, #ecfeff); 
            padding: 30px; 
            border-radius: 16px;
            border: 1px solid #a7f3d0;
          ">
            <div style="font-size: 32px; margin-bottom: 16px;">💬</div>
            <h3 style="color: #0d9488; margin: 0 0 12px 0; font-size: 18px; font-weight: 600;">
              AI Chat Support
            </h3>
            <p style="color: #374151; margin: 0; font-size: 14px; line-height: 1.5;">
              24/7 multilingual emotional support and guidance with crisis detection
            </p>
          </div>
          
          <div style="
            background: linear-gradient(135deg, #f0fdfa, #ecfeff); 
            padding: 30px; 
            border-radius: 16px;
            border: 1px solid #a7f3d0;
          ">
            <div style="font-size: 32px; margin-bottom: 16px;">📋</div>
            <h3 style="color: #0d9488; margin: 0 0 12px 0; font-size: 18px; font-weight: 600;">
              Mental Health Assessments
            </h3>
            <p style="color: #374151; margin: 0; font-size: 14px; line-height: 1.5;">
              PHQ-9, GAD-7, PC-PTSD-5, and BDI-II screening tools
            </p>
          </div>
          
          <div style="
            background: linear-gradient(135deg, #f0fdfa, #ecfeff); 
            padding: 30px; 
            border-radius: 16px;
            border: 1px solid #a7f3d0;
          ">
            <div style="font-size: 32px; margin-bottom: 16px;">📊</div>
            <h3 style="color: #0d9488; margin: 0 0 12px 0; font-size: 18px; font-weight: 600;">
              Progress Tracking
            </h3>
            <p style="color: #374151; margin: 0; font-size: 14px; line-height: 1.5;">
              Stress monitoring and meditation with wearable integration
            </p>
          </div>
        </div>

        <div style="
          background: linear-gradient(135deg, #f8fafc, #f1f5f9);
          padding: 30px;
          border-radius: 20px;
          margin-bottom: 40px;
          border: 1px solid #e2e8f0;
        ">
          <h2 style="
            color: #1f2937; 
            margin-bottom: 16px; 
            font-size: 24px;
            font-weight: 600;
          ">
            Culturally Informed Mental Health Care
          </h2>
          <p style="
            color: #4b5563; 
            margin-bottom: 20px; 
            font-size: 16px;
            line-height: 1.6;
            max-width: 500px;
            margin-left: auto;
            margin-right: auto;
          ">
            Privacy-first, consent-driven mental health support with specialized resources 
            for youth, veterans, and Indigenous communities.
          </p>
          
          <div style="
            display: flex; 
            justify-content: center; 
            gap: 15px;
            flex-wrap: wrap;
            margin-bottom: 20px;
          ">
            <span style="
              background: white; 
              padding: 8px 16px; 
              border-radius: 8px;
              font-size: 14px;
              font-weight: 500;
              border: 1px solid #e5e7eb;
            ">
              🇺🇸 English
            </span>
            <span style="
              background: white; 
              padding: 8px 16px; 
              border-radius: 8px;
              font-size: 14px;
              font-weight: 500;
              border: 1px solid #e5e7eb;
            ">
              🇫🇷 Français
            </span>
            <span style="
              background: white; 
              padding: 8px 16px; 
              border-radius: 8px;
              font-size: 14px;
              font-weight: 500;
              border: 1px solid #e5e7eb;
            ">
              🏔️ Inuktitut
            </span>
          </div>
        </div>

        <div style="margin-bottom: 30px;">
          <button 
            onclick="window.location.href='/api/login'"
            style="
              background: linear-gradient(135deg, #0d9488, #06b6d4);
              color: white;
              border: none;
              padding: 16px 32px;
              font-size: 18px;
              border-radius: 12px;
              cursor: pointer;
              font-weight: 600;
              box-shadow: 0 8px 24px rgba(13, 148, 136, 0.3);
            "
          >
            Get Started - Sign In Securely
          </button>
          <p style="
            font-size: 12px; 
            color: #9ca3af; 
            margin-top: 8px;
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
  
  console.log("NeuroBridge landing page loaded successfully!");
  
} catch (error) {
  console.error("Error loading NeuroBridge:", error);
  
  const container = document.getElementById("root");
  if (container) {
    container.innerHTML = `
      <div style="padding: 20px; color: red; font-family: monospace; background: #ffe6e6; border: 2px solid red; margin: 20px; border-radius: 8px;">
        <h1>NeuroBridge Loading Error</h1>
        <p>Failed to initialize the application.</p>
        <pre>${String(error)}</pre>
        <button onclick="window.location.reload()" style="padding: 10px 20px; background: #dc2626; color: white; border: none; border-radius: 4px; cursor: pointer;">
          Retry
        </button>
      </div>
    `;
  }
}