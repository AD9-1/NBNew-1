export default function SimpleLanding() {
  return (
    <div style={{ 
      minHeight: "100vh", 
      background: "linear-gradient(135deg, #f0fdfa 0%, #e6f7ff 100%)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px",
      fontFamily: "Inter, sans-serif"
    }}>
      <div style={{ 
        maxWidth: "800px", 
        textAlign: "center",
        background: "white",
        padding: "40px",
        borderRadius: "20px",
        boxShadow: "0 10px 25px rgba(0,0,0,0.1)"
      }}>
        <div style={{ marginBottom: "30px" }}>
          <div style={{ 
            display: "flex", 
            alignItems: "center", 
            justifyContent: "center", 
            gap: "15px",
            marginBottom: "20px"
          }}>
            <span style={{ fontSize: "48px", color: "#0d9488" }}>🧠</span>
            <h1 style={{ 
              fontSize: "48px", 
              fontWeight: "bold", 
              color: "#1f2937",
              margin: 0
            }}>
              NeuroBridge
            </h1>
          </div>
          <p style={{ 
            fontSize: "24px", 
            color: "#6b7280",
            margin: "0 0 30px 0"
          }}>
            Mental Health Support Platform for Youth, Veterans, and Indigenous Communities
          </p>
        </div>

        <div style={{ 
          display: "grid", 
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", 
          gap: "20px",
          marginBottom: "40px"
        }}>
          <div style={{ 
            background: "#f8fafc", 
            padding: "20px", 
            borderRadius: "12px",
            border: "2px solid #e2e8f0"
          }}>
            <h3 style={{ color: "#0d9488", margin: "0 0 10px 0" }}>💬 NeuroBuddy</h3>
            <p style={{ color: "#64748b", margin: 0 }}>
              24/7 personalized AI mental wellness companion with conversation memory
            </p>
          </div>
          
          <div style={{ 
            background: "#f8fafc", 
            padding: "20px", 
            borderRadius: "12px",
            border: "2px solid #e2e8f0"
          }}>
            <h3 style={{ color: "#0d9488", margin: "0 0 10px 0" }}>📋 Mental Health Assessments</h3>
            <p style={{ color: "#64748b", margin: 0 }}>
              PHQ-9, GAD-7, and PC-PTSD-5 screening tools
            </p>
          </div>
          
          <div style={{ 
            background: "#f8fafc", 
            padding: "20px", 
            borderRadius: "12px",
            border: "2px solid #e2e8f0"
          }}>
            <h3 style={{ color: "#0d9488", margin: "0 0 10px 0" }}>📊 Progress Tracking</h3>
            <p style={{ color: "#64748b", margin: 0 }}>
              Stress tracking and meditation with wearable integration
            </p>
          </div>
        </div>

        <div style={{ marginBottom: "30px" }}>
          <h2 style={{ color: "#1f2937", marginBottom: "15px" }}>
            Culturally Informed Mental Health Care
          </h2>
          <p style={{ color: "#6b7280", marginBottom: "20px" }}>
            Privacy-first, consent-driven mental health support with specialized resources 
            for youth, veterans, and Indigenous communities.
          </p>
          
          <div style={{ 
            display: "flex", 
            justifyContent: "center", 
            gap: "15px",
            flexWrap: "wrap",
            marginBottom: "30px"
          }}>
            <span style={{ 
              background: "#dbeafe", 
              padding: "8px 16px", 
              borderRadius: "8px",
              fontSize: "14px"
            }}>
              🇺🇸 English
            </span>
            <span style={{ 
              background: "#dbeafe", 
              padding: "8px 16px", 
              borderRadius: "8px",
              fontSize: "14px"
            }}>
              🇫🇷 Français
            </span>
            <span style={{ 
              background: "#dbeafe", 
              padding: "8px 16px", 
              borderRadius: "8px",
              fontSize: "14px"
            }}>
              🏔️ Inuktitut
            </span>
          </div>
        </div>

        <div style={{ marginBottom: "30px" }}>
          <button 
            onClick={() => window.location.href = '/api/login'}
            style={{
              background: "#0d9488",
              color: "white",
              border: "none",
              padding: "15px 30px",
              fontSize: "18px",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "600"
            }}
          >
            Get Started - Sign In
          </button>
          <p style={{ 
            fontSize: "14px", 
            color: "#9ca3af", 
            marginTop: "10px",
            margin: "10px 0 0 0"
          }}>
            Secure authentication powered by privacy-first technology
          </p>
        </div>

        <div style={{ 
          background: "#fef2f2", 
          border: "2px solid #fecaca", 
          borderRadius: "8px",
          padding: "20px"
        }}>
          <h3 style={{ color: "#dc2626", margin: "0 0 10px 0" }}>🆘 Crisis Support</h3>
          <p style={{ color: "#7f1d1d", margin: "0 0 15px 0", fontSize: "14px" }}>
            If you're experiencing a mental health emergency, please reach out immediately:
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: "15px", flexWrap: "wrap" }}>
            <a 
              href="tel:988" 
              style={{ 
                color: "#dc2626", 
                textDecoration: "none",
                border: "2px solid #fca5a5",
                padding: "8px 16px",
                borderRadius: "6px",
                background: "white"
              }}
            >
              📞 Call 988
            </a>
            <a 
              href="sms:741741" 
              style={{ 
                color: "#dc2626", 
                textDecoration: "none",
                border: "2px solid #fca5a5",
                padding: "8px 16px",
                borderRadius: "6px",
                background: "white"
              }}
            >
              💬 Text HOME to 741741
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}