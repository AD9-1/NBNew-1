import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import RiskAlerts from "@/components/clinician/RiskAlerts";
import PrescriptionManager from "@/components/clinician/PrescriptionManager";
import ConsultationNoteManager from "@/components/clinician/ConsultationNoteManager";

export default function ClinicianDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user && user.role !== 'clinician' && user.role !== 'admin') {
      toast({
        title: "Access Denied",
        description: "You don't have permission to access the clinician dashboard.",
        variant: "destructive",
      });
      window.location.href = "/";
    }
  }, [user, toast]);

  const [activeTab, setActiveTab] = useState("overview");

  const { data: riskAlerts = [], isLoading: alertsLoading } = useQuery({
    queryKey: ['/api/clinician/risk-alerts'],
    retry: false,
  });

  if (user?.role !== 'clinician' && user?.role !== 'admin') {
    return (
      <div className="p-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-lock text-red-600 text-xl"></i>
          </div>
          <h1 className="text-xl font-semibold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-gray-600">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Clinical Dashboard</h1>
        <p className="text-gray-600">Comprehensive clinical tools for patient management</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="risk-alerts" data-testid="tab-risk-alerts">Risk Alerts</TabsTrigger>
          <TabsTrigger value="prescriptions" data-testid="tab-prescriptions">Prescriptions</TabsTrigger>
          <TabsTrigger value="consultation-notes" data-testid="tab-consultation-notes">Notes</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">

      {/* Dashboard Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-primary bg-opacity-10 text-primary rounded-full flex items-center justify-center">
                <i className="fas fa-users text-xl"></i>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900" data-testid="stat-total-patients">
                  {alertsLoading ? "..." : "24"}
                </p>
                <p className="text-sm text-gray-600">Active Patients</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-warning bg-opacity-10 text-warning rounded-full flex items-center justify-center">
                <i className="fas fa-exclamation-triangle text-xl"></i>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900" data-testid="stat-high-risk">
                  {alertsLoading ? "..." : riskAlerts.filter((alert: any) => alert.riskLevel === 'high').length}
                </p>
                <p className="text-sm text-gray-600">High Risk Alerts</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-secondary bg-opacity-10 text-secondary rounded-full flex items-center justify-center">
                <i className="fas fa-clipboard-check text-xl"></i>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900" data-testid="stat-assessments">
                  {alertsLoading ? "..." : "47"}
                </p>
                <p className="text-sm text-gray-600">Assessments This Week</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-success bg-opacity-10 text-success rounded-full flex items-center justify-center">
                <i className="fas fa-chart-line text-xl"></i>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900" data-testid="stat-engagement">
                  89%
                </p>
                <p className="text-sm text-gray-600">Engagement Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

        </TabsContent>

        <TabsContent value="risk-alerts">
          <RiskAlerts alerts={riskAlerts} isLoading={alertsLoading} />
        </TabsContent>

        <TabsContent value="prescriptions">
          <PrescriptionManager />
        </TabsContent>

        <TabsContent value="consultation-notes">
          <ConsultationNoteManager />
        </TabsContent>
      </Tabs>

      {/* Assessment Analytics - Moved to Overview tab */}
      {activeTab === "overview" && (
        <div className="grid md:grid-cols-2 gap-6 mt-6">
        <Card>
          <CardHeader>
            <CardTitle>Assessment Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48 flex items-center justify-center">
              <div className="text-center">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-primary rounded"></div>
                    <span>PHQ-9 (45%)</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-secondary rounded"></div>
                    <span>GAD-7 (30%)</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-warning rounded"></div>
                    <span>PC-PTSD-5 (20%)</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-success rounded"></div>
                    <span>BDI-II (5%)</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Monthly Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48 relative">
              <div className="absolute inset-0 flex items-end justify-between px-4 pb-8">
                <div className="flex flex-col items-center space-y-2">
                  <div className="w-4 bg-primary h-20 rounded-t"></div>
                  <span className="text-xs text-gray-500">Jan</span>
                </div>
                <div className="flex flex-col items-center space-y-2">
                  <div className="w-4 bg-primary h-24 rounded-t"></div>
                  <span className="text-xs text-gray-500">Feb</span>
                </div>
                <div className="flex flex-col items-center space-y-2">
                  <div className="w-4 bg-primary h-32 rounded-t"></div>
                  <span className="text-xs text-gray-500">Mar</span>
                </div>
                <div className="flex flex-col items-center space-y-2">
                  <div className="w-4 bg-primary h-28 rounded-t"></div>
                  <span className="text-xs text-gray-500">Apr</span>
                </div>
                <div className="flex flex-col items-center space-y-2">
                  <div className="w-4 bg-primary h-36 rounded-t"></div>
                  <span className="text-xs text-gray-500">May</span>
                </div>
                <div className="flex flex-col items-center space-y-2">
                  <div className="w-4 bg-primary h-30 rounded-t"></div>
                  <span className="text-xs text-gray-500">Jun</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        </div>
      )}
    </div>
  );
}
