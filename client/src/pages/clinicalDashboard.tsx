import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, Users, AlertTriangle, Pill, FileText, Activity, Eye, Search, Stethoscope } from 'lucide-react';
import { SecureClinicalLogin } from '@/components/clinical/SecureClinicalLogin';
import PrescriptionAnalyzer from '@/components/prescriptions/PrescriptionAnalyzer';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';

interface User {
  id: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
}

export default function ClinicalDashboard() {
  const [hasAccess, setHasAccess] = useState(false);
  const { user, isAuthenticated } = useAuth() as { user: User | null; isAuthenticated: boolean };

  // Check if user has clinical role
  const hasClinicalRole = user?.role === 'clinician' || user?.role === 'admin';

  const { data: riskAlerts = [], isLoading: loadingAlerts } = useQuery({
    queryKey: ['/api/clinician/risk-alerts'],
    enabled: hasAccess && hasClinicalRole,
  });

  const { data: prescriptions = [], isLoading: loadingPrescriptions } = useQuery({
    queryKey: ['/api/clinician/prescriptions'],
    enabled: hasAccess && hasClinicalRole,
  });

  const { data: consultationNotes = [], isLoading: loadingNotes } = useQuery({
    queryKey: ['/api/clinician/consultation-notes'],
    enabled: hasAccess && hasClinicalRole,
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <Shield className="h-12 w-12 mx-auto text-red-600 mb-4" />
            <h2 className="text-xl font-bold mb-2">Authentication Required</h2>
            <p>Please sign in to access the clinical dashboard.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!hasClinicalRole) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <AlertTriangle className="h-12 w-12 mx-auto text-red-600 mb-4" />
            <h2 className="text-xl font-bold mb-2">Access Denied</h2>
            <p>Clinical dashboard access is restricted to licensed healthcare professionals only.</p>
            <div className="mt-4 p-3 bg-red-50 rounded-md">
              <p className="text-sm text-red-800">
                Current role: <span className="font-medium">{user?.role || 'USER'}</span>
              </p>
              <p className="text-xs text-red-600 mt-1">
                Required roles: CLINICIAN or ADMIN
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!hasAccess) {
    return <SecureClinicalLogin onAccessGranted={() => setHasAccess(true)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* Security Header */}
      <div className="bg-blue-900 text-white p-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="h-8 w-8" />
            <div>
              <h1 className="text-2xl font-bold">NeuroBridge Clinical Dashboard</h1>
              <p className="text-blue-200 text-sm">
                High-security environment • PII/GDPR/Quebec Law 25 compliant
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4" />
              <span>All actions logged</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              <span>AES-256 encrypted</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Privacy Compliance Alert */}
        <Alert className="mb-6 border-yellow-200 bg-yellow-50">
          <AlertTriangle className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="text-yellow-800">
            <strong>Privacy Notice:</strong> You are accessing protected health information (PHI). 
            All interactions are encrypted and logged for compliance with medical privacy regulations.
          </AlertDescription>
        </Alert>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 bg-white shadow-sm">
            <TabsTrigger value="overview" className="flex items-center gap-2" data-testid="tab-overview">
              <Activity className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="risk-alerts" className="flex items-center gap-2" data-testid="tab-risk-alerts">
              <AlertTriangle className="h-4 w-4" />
              Risk Alerts
            </TabsTrigger>
            <TabsTrigger value="prescriptions" className="flex items-center gap-2" data-testid="tab-prescriptions">
              <Pill className="h-4 w-4" />
              Prescriptions
            </TabsTrigger>
            <TabsTrigger value="prescription-analysis" className="flex items-center gap-2" data-testid="tab-prescription-analysis">
              <Stethoscope className="h-4 w-4" />
              Analysis
            </TabsTrigger>
            <TabsTrigger value="notes" className="flex items-center gap-2" data-testid="tab-consultation-notes">
              <FileText className="h-4 w-4" />
              Notes
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">High Risk Patients</CardTitle>
                  <AlertTriangle className="h-4 w-4 text-red-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">
                    {loadingAlerts ? '...' : riskAlerts.length || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Require immediate attention
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Prescriptions</CardTitle>
                  <Pill className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">
                    {loadingPrescriptions ? '...' : prescriptions.length || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Currently monitored
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Consultation Notes</CardTitle>
                  <FileText className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">
                    {loadingNotes ? '...' : consultationNotes.length || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Recent sessions documented
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
                  <Users className="h-4 w-4 text-purple-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-purple-600">--</div>
                  <p className="text-xs text-muted-foreground">
                    Under your care
                  </p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Risk Alerts Tab */}
          <TabsContent value="risk-alerts">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                  High-Risk Patient Alerts
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loadingAlerts ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>No high-risk alerts at this time</p>
                    <p className="text-sm">Risk alerts will appear here when patients require immediate attention</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Prescriptions Tab */}
          <TabsContent value="prescriptions">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Pill className="h-5 w-5 text-blue-600" />
                  Prescription Management
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loadingPrescriptions ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Pill className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>No active prescriptions</p>
                    <p className="text-sm">Patient prescriptions and medication analysis will appear here</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Prescription Analysis Tab */}
          <TabsContent value="prescription-analysis">
            <div className="space-y-6">
              {/* Analysis Header */}
              <Card className="border-blue-200 bg-blue-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Stethoscope className="h-6 w-6 text-blue-600" />
                    AWS Comprehend Medical - Prescription Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4 text-green-600" />
                      <span>HIPAA Compliant Analysis</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Search className="h-4 w-4 text-blue-600" />
                      <span>RxNorm Code Integration</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-orange-600" />
                      <span>Drug Interaction Detection</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Prescription Analysis Component */}
              <PrescriptionAnalyzer />
            </div>
          </TabsContent>

          {/* Consultation Notes Tab */}
          <TabsContent value="notes">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-green-600" />
                  Consultation Notes
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loadingNotes ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>No consultation notes</p>
                    <p className="text-sm">Patient session notes and treatment plans will appear here</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}