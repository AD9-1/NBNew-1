import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Chat from "@/pages/chat";
import Assessments from "@/pages/assessments";
import StressTracking from "@/pages/stress-tracking";
import Meditation from "@/pages/meditation";
import ClinicianDashboard from "@/pages/clinician-dashboard";
import ClinicalDashboard from "@/pages/clinicalDashboard";
import QMSDashboard from "@/pages/qms-dashboard";
import SamdDashboard from "@/pages/samd-dashboard";
import EmergencyContactSetup from "@/pages/EmergencyContactSetup";
import CrisisResources from "@/pages/crisis-resources";
import WearableDevices from "@/pages/wearable-devices";
import DownloadPage from "@/pages/download";
import Signup from "@/pages/signup";
import NotFound from "@/pages/not-found";
import Layout from "@/components/Layout";
import { LanguageProvider } from "@/components/LanguageProvider";

function Router() {
  const { user, isAuthenticated, isLoading } = useAuth();

  // Check if user needs to complete emergency contact setup
  const needsEmergencyContactSetup = isAuthenticated && user && (
    !(user as any).emergencyContact || 
    !(user as any).emergencyContactEmail || 
    !(user as any).emergencyContactPhone || 
    !(user as any).emergencyContactConsent
  );

  // Check if user has clinical privileges (doctor, practitioner, clinician, admin)
  const hasClinicianAccess = user && (
    (user as any).role === 'clinician' || 
    (user as any).role === 'doctor' || 
    (user as any).role === 'practitioner' || 
    (user as any).role === 'admin'
  );

  return (
    <Switch>
      {isLoading ? (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
            <p className="mt-4 text-gray-600">Loading...</p>
          </div>
        </div>
      ) : !isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route path="/signup" component={Signup} />
        </>
      ) : needsEmergencyContactSetup ? (
        // Force emergency contact setup before any other access
        <Route path="*" component={EmergencyContactSetup} />
      ) : (
        <Layout>
          <Route path="/" component={Home} />
          <Route path="/chat" component={Chat} />
          <Route path="/assessments" component={Assessments} />
          <Route path="/stress-tracking" component={StressTracking} />
          <Route path="/meditation" component={Meditation} />
          <Route path="/crisis-resources" component={CrisisResources} />
          <Route path="/wearable-devices" component={WearableDevices} />
          <Route path="/download" component={DownloadPage} />
          
          {/* Clinical Dashboard Routes - Only for Clinicians/Doctors/Practitioners */}
          {hasClinicianAccess && (
            <>
              <Route path="/clinician-dashboard" component={ClinicianDashboard} />
              <Route path="/clinical-dashboard" component={ClinicalDashboard} />
              <Route path="/qms" component={QMSDashboard} />
              <Route path="/samd" component={SamdDashboard} />
            </>
          )}
        </Layout>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
