import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";

interface QMSMetrics {
  documents: {
    total: number;
    approved: number;
    draft: number;
    review: number;
    obsolete: number;
  };
  processes: {
    total: number;
    active: number;
  };
  risks: {
    high: number;
    medium: number;
    low: number;
    open: number;
    mitigated: number;
    closed: number;
  };
  training: {
    total: number;
    valid: number;
    expired: number;
    expiringSoon: number;
    refreshRequired: number;
  };
  suppliers: {
    total: number;
    qualified: number;
    pending: number;
    disqualified: number;
    critical: number;
  };
  capas: {
    overdue: number;
    total: number;
  };
  audits: {
    thisYear: number;
    pending: number;
  };
}

interface MDSAPCompliance {
  requiredDocuments: number;
  approvedDocuments: number;
  missingDocuments: string[];
  compliancePercentage: number;
}

export default function QMSDashboard() {
  const { data: metrics, isLoading: metricsLoading } = useQuery<QMSMetrics>({
    queryKey: ["/api/qms/dashboard-metrics"],
  });

  const { data: mdsapCompliance, isLoading: complianceLoading } = useQuery<MDSAPCompliance>({
    queryKey: ["/api/qms/mdsap-compliance"],
  });

  const riskChartData = metrics ? [
    { name: 'High Risk', value: metrics.risks.high, color: '#ef4444' },
    { name: 'Medium Risk', value: metrics.risks.medium, color: '#f59e0b' },
    { name: 'Low Risk', value: metrics.risks.low, color: '#10b981' }
  ] : [];

  const documentStatusData = metrics ? [
    { name: 'Approved', value: metrics.documents.approved },
    { name: 'Draft', value: metrics.documents.draft },
    { name: 'Review', value: metrics.documents.review },
    { name: 'Obsolete', value: metrics.documents.obsolete }
  ] : [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      case 'approved': return 'bg-green-500';
      case 'pending': return 'bg-yellow-500';
      case 'overdue': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  if (metricsLoading || complianceLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p>Loading QMS Dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quality Management System</h1>
          <p className="text-gray-600">ISO 13485 & MDSAP Compliance Dashboard</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" size="sm">
            <i className="fas fa-download mr-2"></i>
            Export Report
          </Button>
          <Button size="sm">
            <i className="fas fa-plus mr-2"></i>
            New Document
          </Button>
        </div>
      </div>

      {/* MDSAP Compliance Status */}
      {mdsapCompliance && (
        <Card className="border-l-4 border-l-primary">
          <CardHeader>
            <CardTitle className="flex items-center">
              <i className="fas fa-certificate mr-2 text-primary"></i>
              MDSAP Compliance Status
            </CardTitle>
            <CardDescription>
              Health Canada Medical Device Single Audit Program Requirements
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">
                  {mdsapCompliance.compliancePercentage}%
                </div>
                <p className="text-sm text-gray-600">Overall Compliance</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {mdsapCompliance.approvedDocuments}
                </div>
                <p className="text-sm text-gray-600">Approved Documents</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">
                  {mdsapCompliance.missingDocuments.length}
                </div>
                <p className="text-sm text-gray-600">Missing Documents</p>
              </div>
            </div>
            
            <Progress value={mdsapCompliance.compliancePercentage} className="mb-4" />
            
            {mdsapCompliance.missingDocuments.length > 0 && (
              <Alert>
                <i className="fas fa-exclamation-triangle"></i>
                <AlertTitle>Missing Required Documents</AlertTitle>
                <AlertDescription>
                  The following documents are required for MDSAP compliance:
                  <div className="mt-2 flex flex-wrap gap-1">
                    {mdsapCompliance.missingDocuments.map((doc) => (
                      <Badge key={doc} variant="destructive">
                        {doc}
                      </Badge>
                    ))}
                  </div>
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      {/* Key Metrics Overview */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Documents</CardTitle>
              <i className="fas fa-file-alt text-primary"></i>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.documents.total}</div>
              <p className="text-xs text-muted-foreground">
                {metrics.documents.approved} approved
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Risk Items</CardTitle>
              <i className="fas fa-exclamation-triangle text-yellow-500"></i>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.risks.high + metrics.risks.medium + metrics.risks.low}</div>
              <p className="text-xs text-muted-foreground">
                {metrics.risks.high} high risk
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">CAPA Records</CardTitle>
              <i className="fas fa-tools text-blue-500"></i>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.capas.total}</div>
              <p className="text-xs text-muted-foreground">
                {metrics.capas.overdue} overdue
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Training Records</CardTitle>
              <i className="fas fa-graduation-cap text-green-500"></i>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.training.total}</div>
              <p className="text-xs text-muted-foreground">
                {metrics.training.expired} expired
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Detailed Analytics */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="risks">Risk Management</TabsTrigger>
          <TabsTrigger value="documents">Document Control</TabsTrigger>
          <TabsTrigger value="audits">Audit Management</TabsTrigger>
          <TabsTrigger value="training">Training</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Risk Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={riskChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {riskChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Document Status</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={documentStatusData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#059669" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="risks">
          <Card>
            <CardHeader>
              <CardTitle>Risk Management Dashboard</CardTitle>
              <CardDescription>
                ISO 14971 Risk Management Compliance
              </CardDescription>
            </CardHeader>
            <CardContent>
              {metrics && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-3xl font-bold text-red-500 mb-2">
                      {metrics.risks.high}
                    </div>
                    <p className="text-sm text-gray-600">High Risk Items</p>
                    <Badge variant="destructive" className="mt-2">
                      Immediate Action Required
                    </Badge>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-3xl font-bold text-yellow-500 mb-2">
                      {metrics.risks.medium}
                    </div>
                    <p className="text-sm text-gray-600">Medium Risk Items</p>
                    <Badge variant="secondary" className="mt-2">
                      Monitor Closely
                    </Badge>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-3xl font-bold text-green-500 mb-2">
                      {metrics.risks.low}
                    </div>
                    <p className="text-sm text-gray-600">Low Risk Items</p>
                    <Badge variant="outline" className="mt-2">
                      Acceptable
                    </Badge>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents">
          <Card>
            <CardHeader>
              <CardTitle>Document Control System</CardTitle>
              <CardDescription>
                ISO 13485 Document and Record Control
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <i className="fas fa-file-alt text-6xl text-gray-300 mb-4"></i>
                <p className="text-gray-500">Document management interface will be implemented here</p>
                <Button className="mt-4">Access Document Control</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audits">
          <Card>
            <CardHeader>
              <CardTitle>Audit Management</CardTitle>
              <CardDescription>
                Internal and External Audit Planning and Tracking
              </CardDescription>
            </CardHeader>
            <CardContent>
              {metrics && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-3xl font-bold text-blue-500 mb-2">
                      {metrics.audits.thisYear}
                    </div>
                    <p className="text-sm text-gray-600">Audits This Year</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-3xl font-bold text-orange-500 mb-2">
                      {metrics.audits.pending}
                    </div>
                    <p className="text-sm text-gray-600">Pending Reports</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="training">
          <Card>
            <CardHeader>
              <CardTitle>Training and Competency Management</CardTitle>
              <CardDescription>
                Personnel Training and Competency Records
              </CardDescription>
            </CardHeader>
            <CardContent>
              {metrics && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-green-500 mb-2">
                      {metrics.training.valid}
                    </div>
                    <p className="text-sm text-gray-600">Valid Training</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-red-500 mb-2">
                      {metrics.training.expired}
                    </div>
                    <p className="text-sm text-gray-600">Expired</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-yellow-500 mb-2">
                      {metrics.training.expiringSoon}
                    </div>
                    <p className="text-sm text-gray-600">Expiring Soon</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-orange-500 mb-2">
                      {metrics.training.refreshRequired}
                    </div>
                    <p className="text-sm text-gray-600">Refresh Required</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}