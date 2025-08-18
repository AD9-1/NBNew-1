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
import CrisisResources from "@/pages/crisis-resources";
import PrescriptionAnalysis from "@/pages/prescription-analysis";
import NotFound from "@/pages/not-found";
import Layout from "@/components/Layout";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <Layout>
          <Route path="/" component={Home} />
          <Route path="/chat" component={Chat} />
          <Route path="/assessments" component={Assessments} />
          <Route path="/stress-tracking" component={StressTracking} />
          <Route path="/meditation" component={Meditation} />
          <Route path="/clinician-dashboard" component={ClinicianDashboard} />
          <Route path="/clinical-dashboard" component={ClinicalDashboard} />
          <Route path="/crisis-resources" component={CrisisResources} />
          <Route path="/prescription-analysis" component={PrescriptionAnalysis} />
        </Layout>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
