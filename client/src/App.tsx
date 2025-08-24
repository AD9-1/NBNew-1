import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Switch, Route } from "wouter";
import { lazy } from "react";
import { useAuth } from "@/hooks/useAuth";
import Navigation from "@/components/Navigation";
import Home from "@/pages/home";
import Chat from "@/pages/chat";
import Pricing from "@/pages/pricing";
import Checkout from "@/pages/checkout";
import StressTracking from "@/pages/stress-tracking";
import Meditation from "@/pages/meditation";
import ClinicianDashboard from "@/pages/clinician-dashboard";
import AdaptiveMusic from "@/pages/AdaptiveMusic";
import NotFound from "@/pages/not-found";
import Layout from "@/components/Layout";

function AuthenticatedApp() {
  const { user } = useAuth();
  const typedUser = user as any; // Type assertion for user object
  
  return (
    <Layout>
      <Navigation />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/chat" component={Chat} />
        <Route path="/pricing" component={Pricing} />
        <Route path="/checkout" component={Checkout} />
        <Route path="/rewards" component={lazy(() => import("./pages/Rewards"))} />
        <Route path="/stress" component={StressTracking} />
        <Route path="/meditation" component={Meditation} />
        <Route path="/music" component={AdaptiveMusic} />
        {typedUser?.role === 'clinician' && (
          <Route path="/clinician" component={ClinicianDashboard} />
        )}
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function SimpleLanding() {
  const handleLogin = () => {
    window.location.href = '/api/login';
  };

  return (
    <div style={{ 
      minHeight: "100vh", 
      background: "linear-gradient(135deg, #0d9488 0%, #06b6d4 100%)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px",
      fontFamily: "Inter, -apple-system, sans-serif"
    }}>
      <div style={{ 
        maxWidth: "900px", 
        textAlign: "center",
        background: "white",
        padding: "60px 40px",
        borderRadius: "24px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.1)"
      }}>
        <div style={{ marginBottom: "40px" }}>
          <div style={{ 
            display: "flex", 
            alignItems: "center", 
            justifyContent: "center", 
            gap: "20px",
            marginBottom: "24px"
          }}>
            <span style={{ fontSize: "64px" }}>🧠</span>
            <h1 style={{ 
              fontSize: "56px", 
              fontWeight: "800", 
              color: "#1f2937",
              margin: 0,
              background: "linear-gradient(135deg, #0d9488, #06b6d4)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent"
            }}>
              NeuroBridge
            </h1>
          </div>
          <p style={{ 
            fontSize: "28px", 
            color: "#6b7280",
            fontWeight: "300",
            margin: "0 0 40px 0",
            lineHeight: "1.4"
          }}>
            Mental Health Support Platform for Youth, Veterans, and Indigenous Communities
          </p>
        </div>

        <div style={{ 
          display: "grid", 
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", 
          gap: "24px",
          marginBottom: "50px"
        }}>
          <div style={{ 
            background: "linear-gradient(135deg, #f0fdfa, #ecfeff)", 
            padding: "30px", 
            borderRadius: "16px",
            border: "1px solid #a7f3d0",
            transition: "transform 0.2s",
            cursor: "default"
          }}>
            <div style={{ fontSize: "32px", marginBottom: "16px" }}>💬</div>
            <h3 style={{ color: "#0d9488", margin: "0 0 12px 0", fontSize: "20px", fontWeight: "600" }}>
              NeuroBuddy
            </h3>
            <p style={{ color: "#374151", margin: 0, fontSize: "16px", lineHeight: "1.5" }}>
              24/7 personalized AI mental wellness companion with conversation memory and crisis detection
            </p>
          </div>
          
          <div style={{ 
            background: "linear-gradient(135deg, #f0fdfa, #ecfeff)", 
            padding: "30px", 
            borderRadius: "16px",
            border: "1px solid #a7f3d0",
            transition: "transform 0.2s",
            cursor: "default"
          }}>
            <div style={{ fontSize: "32px", marginBottom: "16px" }}>📋</div>
            <h3 style={{ color: "#0d9488", margin: "0 0 12px 0", fontSize: "20px", fontWeight: "600" }}>
              Mental Health Assessments
            </h3>
            <p style={{ color: "#374151", margin: 0, fontSize: "16px", lineHeight: "1.5" }}>
              PHQ-9, GAD-7, PC-PTSD-5, and BDI-II screening tools
            </p>
          </div>
          
          <div style={{ 
            background: "linear-gradient(135deg, #f0fdfa, #ecfeff)", 
            padding: "30px", 
            borderRadius: "16px",
            border: "1px solid #a7f3d0",
            transition: "transform 0.2s",
            cursor: "default"
          }}>
            <div style={{ fontSize: "32px", marginBottom: "16px" }}>📊</div>
            <h3 style={{ color: "#0d9488", margin: "0 0 12px 0", fontSize: "20px", fontWeight: "600" }}>
              Progress Tracking
            </h3>
            <p style={{ color: "#374151", margin: 0, fontSize: "16px", lineHeight: "1.5" }}>
              Stress monitoring and meditation with wearable integration
            </p>
          </div>
        </div>

        <div style={{ 
          background: "linear-gradient(135deg, #f8fafc, #f1f5f9)",
          padding: "40px",
          borderRadius: "20px",
          marginBottom: "40px",
          border: "1px solid #e2e8f0"
        }}>
          <h2 style={{ 
            color: "#1f2937", 
            marginBottom: "20px", 
            fontSize: "32px",
            fontWeight: "600"
          }}>
            Culturally Informed Mental Health Care
          </h2>
          <p style={{ 
            color: "#4b5563", 
            marginBottom: "30px", 
            fontSize: "18px",
            lineHeight: "1.6",
            maxWidth: "600px",
            margin: "0 auto 30px auto"
          }}>
            Privacy-first, consent-driven mental health support with specialized resources 
            for youth, veterans, and Indigenous communities. Multilingual support available.
          </p>
          
          <div style={{ 
            display: "flex", 
            justifyContent: "center", 
            gap: "20px",
            flexWrap: "wrap",
            marginBottom: "30px"
          }}>
            <span style={{ 
              background: "white", 
              padding: "12px 20px", 
              borderRadius: "12px",
              fontSize: "16px",
              fontWeight: "500",
              border: "2px solid #e5e7eb",
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}>
              <span style={{ fontSize: "20px" }}>🇺🇸</span> English
            </span>
            <span style={{ 
              background: "white", 
              padding: "12px 20px", 
              borderRadius: "12px",
              fontSize: "16px",
              fontWeight: "500",
              border: "2px solid #e5e7eb",
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}>
              <span style={{ fontSize: "20px" }}>🇫🇷</span> Français
            </span>
            <span style={{ 
              background: "white", 
              padding: "12px 20px", 
              borderRadius: "12px",
              fontSize: "16px",
              fontWeight: "500",
              border: "2px solid #e5e7eb",
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}>
              <span style={{ fontSize: "20px" }}>🏔️</span> Inuktitut
            </span>
          </div>
        </div>

        <div style={{ marginBottom: "40px" }}>
          <button 
            onClick={handleLogin}
            style={{
              background: "linear-gradient(135deg, #0d9488, #06b6d4)",
              color: "white",
              border: "none",
              padding: "18px 40px",
              fontSize: "20px",
              borderRadius: "12px",
              cursor: "pointer",
              fontWeight: "600",
              transition: "all 0.2s",
              boxShadow: "0 8px 24px rgba(13, 148, 136, 0.3)"
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = "0 12px 32px rgba(13, 148, 136, 0.4)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 8px 24px rgba(13, 148, 136, 0.3)";
            }}
          >
            Get Started - Sign In Securely
          </button>
          <p style={{ 
            fontSize: "14px", 
            color: "#9ca3af", 
            marginTop: "12px",
            margin: "12px 0 0 0"
          }}>
            Enterprise-grade security with privacy-first technology
          </p>
        </div>

        <div style={{ 
          background: "linear-gradient(135deg, #fee2e2, #fef2f2)", 
          border: "2px solid #fca5a5", 
          borderRadius: "16px",
          padding: "30px"
        }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "16px" }}>
            <span style={{ fontSize: "32px", marginRight: "12px" }}>🆘</span>
            <h3 style={{ color: "#dc2626", margin: 0, fontSize: "24px", fontWeight: "600" }}>
              Crisis Support
            </h3>
          </div>
          <p style={{ 
            color: "#7f1d1d", 
            margin: "0 0 20px 0", 
            fontSize: "16px",
            lineHeight: "1.5"
          }}>
            If you're experiencing a mental health emergency, please reach out immediately:
          </p>
          <div style={{ 
            display: "flex", 
            justifyContent: "center", 
            gap: "20px", 
            flexWrap: "wrap" 
          }}>
            <a 
              href="tel:988" 
              style={{ 
                color: "#dc2626", 
                textDecoration: "none",
                border: "2px solid #dc2626",
                padding: "12px 24px",
                borderRadius: "10px",
                background: "white",
                fontWeight: "600",
                fontSize: "16px",
                transition: "all 0.2s",
                display: "flex",
                alignItems: "center",
                gap: "8px"
              }}
            >
              📞 Call 988
            </a>
            <a 
              href="sms:741741" 
              style={{ 
                color: "#dc2626", 
                textDecoration: "none",
                border: "2px solid #dc2626",
                padding: "12px 24px",
                borderRadius: "10px",
                background: "white",
                fontWeight: "600",
                fontSize: "16px",
                transition: "all 0.2s",
                display: "flex",
                alignItems: "center",
                gap: "8px"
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

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthenticatedRouter />
    </QueryClientProvider>
  );
}

function AuthenticatedRouter() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  // Show authenticated app if user is logged in, otherwise show landing
  return isAuthenticated ? <AuthenticatedApp /> : <SimpleLanding />;
}