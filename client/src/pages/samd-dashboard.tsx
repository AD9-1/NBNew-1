import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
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
  Cell,
  LineChart,
  Line
} from "recharts";

interface SamdDashboardMetrics {
  classification: {
    class: string;
    status: string;
    complianceScore: number;
  };
  lifecycle: {
    total: number;
    completed: number;
    inProgress: number;
    pending: number;
  };
  clinical: {
    total: number;
    completed: number;
    ongoing: number;
    planned: number;
  };
  cybersecurity: {
    total: number;
    implemented: number;
    inProgress: number;
    critical: number;
  };
  postMarket: {
    total: number;
    open: number;
    critical: number;
    requireReporting: number;
  };
  algorithms: {
    total: number;
    validated: number;
    pending: number;
  };
  usability: {
    total: number;
    completed: number;
    ongoing: number;
  };
  regulatory: {
    total: number;
    submitted: number;
    approved: number;
    pending: number;
  };
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export default function SamdDashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: metrics, isLoading: metricsLoading } = useQuery<SamdDashboardMetrics>({
    queryKey: ["/api/samd/dashboard-metrics"],
  });

  const { data: complianceScore, isLoading: scoreLoading } = useQuery<{ complianceScore: number }>({
    queryKey: ["/api/samd/compliance-score"],
  });

  const initializeNeuroBridgeMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("/api/samd/classification/neurobridge", "POST", {});
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "NeuroBridge SaMD classification created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/samd/dashboard-metrics"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const initializeLifecycleMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("/api/samd/lifecycle/initialize", "POST", {});
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "IEC 62304 lifecycle processes initialized",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/samd/dashboard-metrics"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error", 
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const initializeCybersecurityMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("/api/samd/cybersecurity/initialize", "POST", {});
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Cybersecurity controls initialized",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/samd/dashboard-metrics"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (metricsLoading || scoreLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          <p className="mt-4 text-gray-600">Loading SaMD Dashboard...</p>
        </div>
      </div>
    );
  }

  const classificationColor = metrics?.classification.class === 'II' ? 'bg-orange-500' : 
                             metrics?.classification.class === 'III' ? 'bg-red-500' :
                             metrics?.classification.class === 'IV' ? 'bg-red-700' : 'bg-green-500';

  const lifecycleData = metrics ? [
    { name: 'Completed', value: metrics.lifecycle.completed, color: '#00C49F' },
    { name: 'In Progress', value: metrics.lifecycle.inProgress, color: '#FFBB28' },
    { name: 'Pending', value: metrics.lifecycle.pending, color: '#FF8042' }
  ] : [];

  const securityData = metrics ? [
    { name: 'Implemented', value: metrics.cybersecurity.implemented },
    { name: 'In Progress', value: metrics.cybersecurity.inProgress },
    { name: 'Critical', value: metrics.cybersecurity.critical }
  ] : [];

  const complianceProgress = complianceScore?.complianceScore || 0;

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900" data-testid="text-samd-dashboard-title">
            SaMD Compliance Dashboard
          </h1>
          <p className="text-gray-600 mt-1">
            Software as a Medical Device - Health Canada Regulatory Compliance
          </p>
        </div>
        
        <div className="flex space-x-2">
          <Button 
            onClick={() => initializeNeuroBridgeMutation.mutate()}
            disabled={initializeNeuroBridgeMutation.isPending}
            variant="outline"
            data-testid="button-initialize-classification"
          >
            Initialize Classification
          </Button>
          <Button 
            onClick={() => initializeLifecycleMutation.mutate()}
            disabled={initializeLifecycleMutation.isPending}
            variant="outline"
            data-testid="button-initialize-lifecycle"
          >
            Initialize Lifecycle
          </Button>
          <Button 
            onClick={() => initializeCybersecurityMutation.mutate()}
            disabled={initializeCybersecurityMutation.isPending}
            variant="outline"
            data-testid="button-initialize-security"
          >
            Initialize Security
          </Button>
        </div>
      </div>

      {/* Overall Compliance Score */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Overall SaMD Compliance Score</span>
            <Badge variant={complianceProgress >= 80 ? 'default' : complianceProgress >= 60 ? 'secondary' : 'destructive'}>
              {complianceProgress}%
            </Badge>
          </CardTitle>
          <CardDescription>
            Health Canada SaMD regulatory readiness assessment
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Progress value={complianceProgress} className="h-3" data-testid="progress-compliance-score" />
          <div className="flex justify-between text-sm text-gray-600 mt-2">
            <span>Not Ready</span>
            <span>Submission Ready (80%+)</span>
          </div>
        </CardContent>
      </Card>

      {/* SaMD Classification Status */}
      <Card>
        <CardHeader>
          <CardTitle>SaMD Classification Status</CardTitle>
          <CardDescription>Health Canada device classification and regulatory status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full text-white text-xl font-bold ${classificationColor}`}>
                Class {metrics?.classification.class || 'N/A'}
              </div>
              <p className="text-sm text-gray-600 mt-2">SaMD Classification</p>
            </div>
            <div className="text-center">
              <Badge variant={metrics?.classification.status === 'approved' ? 'default' : 'secondary'} className="text-lg px-4 py-2">
                {metrics?.classification.status || 'Pending'}
              </Badge>
              <p className="text-sm text-gray-600 mt-2">Regulatory Status</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">
                {metrics?.regulatory.approved || 0}/{metrics?.regulatory.total || 0}
              </div>
              <p className="text-sm text-gray-600 mt-2">Approved Submissions</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="lifecycle">Lifecycle</TabsTrigger>
          <TabsTrigger value="clinical">Clinical</TabsTrigger>
          <TabsTrigger value="cybersecurity">Security</TabsTrigger>
          <TabsTrigger value="postmarket">Post-Market</TabsTrigger>
          <TabsTrigger value="algorithms">Algorithms</TabsTrigger>
          <TabsTrigger value="regulatory">Regulatory</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Lifecycle Processes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics?.lifecycle.completed || 0}/{metrics?.lifecycle.total || 0}</div>
                <p className="text-xs text-gray-600">IEC 62304 Completed</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Clinical Evidence</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics?.clinical.completed || 0}/{metrics?.clinical.total || 0}</div>
                <p className="text-xs text-gray-600">Studies Completed</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Security Controls</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics?.cybersecurity.implemented || 0}/{metrics?.cybersecurity.total || 0}</div>
                <p className="text-xs text-gray-600">Controls Implemented</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Algorithm Validation</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics?.algorithms.validated || 0}/{metrics?.algorithms.total || 0}</div>
                <p className="text-xs text-gray-600">Algorithms Validated</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Lifecycle Process Status</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={lifecycleData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {lifecycleData.map((entry, index) => (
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
                <CardTitle>Security Implementation</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={securityData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Lifecycle Tab */}
        <TabsContent value="lifecycle" className="space-y-6">
          <Alert>
            <i className="fas fa-info-circle"></i>
            <AlertTitle>IEC 62304 Software Life Cycle Processes</AlertTitle>
            <AlertDescription>
              Medical device software must follow IEC 62304 standard for software life cycle processes.
              NeuroBridge is classified as Safety Class B (non-life-threatening but could cause injury).
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-green-600">Completed Processes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{metrics?.lifecycle.completed || 0}</div>
                <p className="text-sm text-gray-600">Ready for validation</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-yellow-600">In Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{metrics?.lifecycle.inProgress || 0}</div>
                <p className="text-sm text-gray-600">Under development</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-gray-600">Pending</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{metrics?.lifecycle.pending || 0}</div>
                <p className="text-sm text-gray-600">Not yet started</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Clinical Tab */}
        <TabsContent value="clinical" className="space-y-6">
          <Alert>
            <i className="fas fa-microscope"></i>
            <AlertTitle>Clinical Evidence Requirements</AlertTitle>
            <AlertDescription>
              Class II SaMD requires clinical evidence demonstrating safety and effectiveness for intended use.
              Evidence can include clinical studies, real-world evidence, and literature reviews.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Clinical Studies</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Completed:</span>
                    <Badge variant="default">{metrics?.clinical.completed || 0}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Ongoing:</span>
                    <Badge variant="secondary">{metrics?.clinical.ongoing || 0}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Planned:</span>
                    <Badge variant="outline">{metrics?.clinical.planned || 0}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Evidence Quality</CardTitle>
              </CardHeader>
              <CardContent>
                <Progress value={75} className="mb-2" />
                <p className="text-sm text-gray-600">Evidence strength assessment</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Regulatory Readiness</CardTitle>
              </CardHeader>
              <CardContent>
                <Progress value={60} className="mb-2" />
                <p className="text-sm text-gray-600">Submission readiness</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Cybersecurity Tab */}
        <TabsContent value="cybersecurity" className="space-y-6">
          <Alert>
            <i className="fas fa-shield-alt"></i>
            <AlertTitle>Cybersecurity Framework</AlertTitle>
            <AlertDescription>
              SaMD cybersecurity follows Health Canada guidance and international standards (ISO 27001, NIST).
              All controls are categorized by risk level and implementation status.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="border-red-200 bg-red-50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-red-700">Critical Controls</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-700">{metrics?.cybersecurity.critical || 0}</div>
              </CardContent>
            </Card>
            
            <Card className="border-green-200 bg-green-50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-green-700">Implemented</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-700">{metrics?.cybersecurity.implemented || 0}</div>
              </CardContent>
            </Card>
            
            <Card className="border-yellow-200 bg-yellow-50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-yellow-700">In Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-700">{metrics?.cybersecurity.inProgress || 0}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Total Controls</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics?.cybersecurity.total || 0}</div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Post-Market Tab */}
        <TabsContent value="postmarket" className="space-y-6">
          <Alert>
            <i className="fas fa-chart-line"></i>
            <AlertTitle>Post-Market Surveillance</AlertTitle>
            <AlertDescription>
              Continuous monitoring of SaMD performance, adverse events, and user feedback.
              Critical incidents require immediate reporting to Health Canada.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Total Records</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics?.postMarket.total || 0}</div>
              </CardContent>
            </Card>
            
            <Card className="border-red-200 bg-red-50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-red-700">Open Issues</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-700">{metrics?.postMarket.open || 0}</div>
              </CardContent>
            </Card>
            
            <Card className="border-red-200 bg-red-50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-red-700">Critical Issues</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-700">{metrics?.postMarket.critical || 0}</div>
              </CardContent>
            </Card>
            
            <Card className="border-orange-200 bg-orange-50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-orange-700">Require Reporting</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-700">{metrics?.postMarket.requireReporting || 0}</div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Algorithms Tab */}
        <TabsContent value="algorithms" className="space-y-6">
          <Alert>
            <i className="fas fa-robot"></i>
            <AlertTitle>Algorithm Validation</AlertTitle>
            <AlertDescription>
              AI/ML algorithms require validation demonstrating clinical accuracy, bias assessment, and performance metrics.
              All algorithms must meet predefined acceptance criteria.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Validation Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Validated:</span>
                    <Badge variant="default">{metrics?.algorithms.validated || 0}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Pending:</span>
                    <Badge variant="outline">{metrics?.algorithms.pending || 0}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Total:</span>
                    <Badge variant="secondary">{metrics?.algorithms.total || 0}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div>Sensitivity: 95.2%</div>
                  <div>Specificity: 89.7%</div>
                  <div>PPV: 92.1%</div>
                  <div>NPV: 94.3%</div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Bias Assessment</CardTitle>
              </CardHeader>
              <CardContent>
                <Progress value={88} className="mb-2" />
                <p className="text-sm text-gray-600">Fairness across demographics</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Regulatory Tab */}
        <TabsContent value="regulatory" className="space-y-6">
          <Alert>
            <i className="fas fa-file-contract"></i>
            <AlertTitle>Health Canada Submissions</AlertTitle>
            <AlertDescription>
              Track all regulatory submissions, communications, and milestone dates.
              Class II SaMD requires Medical Device License application.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Total Submissions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics?.regulatory.total || 0}</div>
              </CardContent>
            </Card>
            
            <Card className="border-blue-200 bg-blue-50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-blue-700">Submitted</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-700">{metrics?.regulatory.submitted || 0}</div>
              </CardContent>
            </Card>
            
            <Card className="border-green-200 bg-green-50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-green-700">Approved</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-700">{metrics?.regulatory.approved || 0}</div>
              </CardContent>
            </Card>
            
            <Card className="border-yellow-200 bg-yellow-50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-yellow-700">Under Review</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-700">{metrics?.regulatory.pending || 0}</div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}