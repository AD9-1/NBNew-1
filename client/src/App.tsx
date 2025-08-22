import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import Landing from "@/pages/landing";
import SimpleLanding from "@/pages/simple-landing";
import Home from "@/pages/home";
import Chat from "@/pages/chat";
import Assessments from "@/pages/assessments";
import StressTracking from "@/pages/stress-tracking";
import Meditation from "@/pages/meditation";
import ClinicianDashboard from "@/pages/clinician-dashboard";
import CrisisResources from "@/pages/crisis-resources";
import NotFound from "@/pages/not-found";
import Layout from "@/components/Layout";

function Router() {
  const { isAuthenticated, isLoading, error } = useAuth();

  // Show landing page if loading, has auth error, or not authenticated
  if (isLoading || error || !isAuthenticated) {
    return (
      <Switch>
        <Route path="/" component={SimpleLanding} />
        <Route component={NotFound} />
      </Switch>
    );
  }

  return (
    <Switch>
      <Layout>
        <Route path="/" component={Home} />
        <Route path="/chat" component={Chat} />
        <Route path="/assessments" component={Assessments} />
        <Route path="/stress-tracking" component={StressTracking} />
        <Route path="/meditation" component={Meditation} />
        <Route path="/clinician-dashboard" component={ClinicianDashboard} />
        <Route path="/crisis-resources" component={CrisisResources} />
      </Layout>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router />
    </QueryClientProvider>
  );
}

export default App;
