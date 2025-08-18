import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { 
  Watch, 
  Smartphone, 
  Activity, 
  Heart, 
  Moon, 
  TrendingUp, 
  Battery,
  Wifi,
  WifiOff,
  RefreshCw,
  Plus,
  Trash2
} from "lucide-react";

interface WearableDevice {
  id: number;
  deviceType: string;
  deviceName: string;
  syncStatus: 'connected' | 'syncing' | 'error' | 'disconnected';
  isActive: boolean;
  lastSync: string;
  batteryLevel?: number;
  permissionsGranted: string[];
  createdAt: string;
}

interface DeviceConfig {
  name: string;
  scopes: string[];
  dataTypes: string[];
  rateLimit: number;
}

interface SupportedDevice {
  type: string;
  config: DeviceConfig;
}

interface StressCorrelationData {
  correlations: {
    heartRate: number;
    heartRateVariability: number;
    sleepQuality: number;
    activityLevel: number;
  };
  trends: Array<{
    date: string;
    avgStress: number;
    avgHeartRate: number;
    sleepHours: number;
  }>;
  recommendations: string[];
}

export default function WearableDevices() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get user's connected devices
  const { data: devices = [], isLoading: devicesLoading } = useQuery({
    queryKey: ['/api/wearable/devices'],
  });

  // Get supported device types
  const { data: supportedDevices = [], isLoading: supportedLoading } = useQuery({
    queryKey: ['/api/wearable/devices/supported'],
  });

  // Get stress correlation data
  const { data: stressData, isLoading: stressLoading } = useQuery({
    queryKey: ['/api/wearable/stress-data'],
  });

  // Connect device mutation
  const connectDeviceMutation = useMutation({
    mutationFn: async (deviceType: string) => {
      const response = await apiRequest(`/api/wearable/connect/${deviceType}`, {
        method: "POST",
      });
      return response;
    },
    onSuccess: (data) => {
      // Redirect to OAuth URL
      window.location.href = data.authUrl;
    },
    onError: (error) => {
      toast({
        title: "Connection Failed",
        description: "Failed to initiate device connection. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Disconnect device mutation
  const disconnectDeviceMutation = useMutation({
    mutationFn: async (deviceId: number) => {
      return await apiRequest(`/api/wearable/devices/${deviceId}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wearable/devices'] });
      toast({
        title: "Device Disconnected",
        description: "Wearable device has been disconnected successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Disconnection Failed",
        description: "Failed to disconnect device. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Sync device mutation
  const syncDeviceMutation = useMutation({
    mutationFn: async (deviceId: number) => {
      return await apiRequest(`/api/wearable/devices/${deviceId}/sync`, {
        method: "POST",
        body: JSON.stringify({ syncType: 'all' }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wearable/devices'] });
      toast({
        title: "Sync Initiated",
        description: "Device sync has been started successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Sync Failed",
        description: "Failed to initiate device sync. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getDeviceIcon = (deviceType: string) => {
    switch (deviceType) {
      case 'apple_watch':
        return <Watch className="h-5 w-5" />;
      case 'fitbit':
      case 'garmin':
      case 'polar':
        return <Activity className="h-5 w-5" />;
      default:
        return <Smartphone className="h-5 w-5" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected':
        return 'bg-green-500';
      case 'syncing':
        return 'bg-blue-500';
      case 'error':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const formatDeviceName = (deviceType: string) => {
    return deviceType
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  if (devicesLoading || supportedLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="h-8 w-8 animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-6xl" data-testid="wearable-devices-page">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2" data-testid="title-wearable-devices">
          Wearable Devices
        </h1>
        <p className="text-gray-600" data-testid="subtitle-wearable-devices">
          Connect and manage your health devices for enhanced stress tracking
        </p>
      </div>

      <Tabs defaultValue="devices" className="space-y-6">
        <TabsList data-testid="tabs-wearable">
          <TabsTrigger value="devices" data-testid="tab-devices">Connected Devices</TabsTrigger>
          <TabsTrigger value="add" data-testid="tab-add-device">Add Device</TabsTrigger>
          <TabsTrigger value="insights" data-testid="tab-insights">Health Insights</TabsTrigger>
        </TabsList>

        {/* Connected Devices Tab */}
        <TabsContent value="devices" className="space-y-6">
          {devices.length === 0 ? (
            <Card data-testid="card-no-devices">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Watch className="h-16 w-16 text-gray-400 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Connected Devices</h3>
                <p className="text-gray-600 text-center mb-6">
                  Connect your first wearable device to start tracking your health metrics automatically.
                </p>
                <Button onClick={() => window.location.hash = '#add'} data-testid="button-connect-first-device">
                  <Plus className="h-4 w-4 mr-2" />
                  Connect Device
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {devices.map((device: WearableDevice) => (
                <Card key={device.id} data-testid={`card-device-${device.id}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {getDeviceIcon(device.deviceType)}
                        <div>
                          <CardTitle className="text-lg" data-testid={`title-device-${device.id}`}>
                            {device.deviceName}
                          </CardTitle>
                          <CardDescription data-testid={`type-device-${device.id}`}>
                            {formatDeviceName(device.deviceType)}
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {device.syncStatus === 'connected' ? (
                          <Wifi className={`h-4 w-4 text-green-500`} data-testid={`status-connected-${device.id}`} />
                        ) : (
                          <WifiOff className={`h-4 w-4 text-red-500`} data-testid={`status-disconnected-${device.id}`} />
                        )}
                        <div className={`w-2 h-2 rounded-full ${getStatusColor(device.syncStatus)}`} />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {/* Battery Level */}
                      {device.batteryLevel && (
                        <div className="flex items-center gap-2" data-testid={`battery-${device.id}`}>
                          <Battery className="h-4 w-4 text-gray-600" />
                          <Progress value={device.batteryLevel} className="flex-1" />
                          <span className="text-sm text-gray-600">{device.batteryLevel}%</span>
                        </div>
                      )}

                      {/* Permissions */}
                      <div data-testid={`permissions-${device.id}`}>
                        <p className="text-sm font-medium text-gray-700 mb-2">Data Access:</p>
                        <div className="flex flex-wrap gap-1">
                          {device.permissionsGranted.map((permission) => (
                            <Badge key={permission} variant="secondary" className="text-xs">
                              {permission.replace('_', ' ')}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {/* Last Sync */}
                      <div className="text-sm text-gray-600" data-testid={`last-sync-${device.id}`}>
                        Last sync: {new Date(device.lastSync).toLocaleString()}
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 pt-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => syncDeviceMutation.mutate(device.id)}
                          disabled={syncDeviceMutation.isPending || device.syncStatus === 'syncing'}
                          data-testid={`button-sync-${device.id}`}
                        >
                          <RefreshCw className={`h-4 w-4 mr-1 ${device.syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                          Sync
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => disconnectDeviceMutation.mutate(device.id)}
                          disabled={disconnectDeviceMutation.isPending}
                          data-testid={`button-disconnect-${device.id}`}
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Remove
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Add Device Tab */}
        <TabsContent value="add" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {supportedDevices.map((device: SupportedDevice) => (
              <Card key={device.type} className="hover:shadow-md transition-shadow" data-testid={`card-supported-${device.type}`}>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    {getDeviceIcon(device.type)}
                    <div>
                      <CardTitle data-testid={`title-supported-${device.type}`}>{device.config.name}</CardTitle>
                      <CardDescription data-testid={`description-supported-${device.type}`}>
                        Health and fitness tracker
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div data-testid={`data-types-${device.type}`}>
                      <p className="text-sm font-medium text-gray-700 mb-2">Data Types:</p>
                      <div className="flex flex-wrap gap-1">
                        {device.config.dataTypes.map((dataType) => (
                          <Badge key={dataType} variant="outline" className="text-xs">
                            {dataType.replace('_', ' ')}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    <Button
                      className="w-full"
                      onClick={() => connectDeviceMutation.mutate(device.type)}
                      disabled={connectDeviceMutation.isPending}
                      data-testid={`button-connect-${device.type}`}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Connect {device.config.name}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Health Insights Tab */}
        <TabsContent value="insights" className="space-y-6">
          {stressLoading ? (
            <div className="flex items-center justify-center h-64">
              <RefreshCw className="h-8 w-8 animate-spin" />
            </div>
          ) : stressData ? (
            <>
              {/* Correlation Cards */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card data-testid="card-correlation-heart-rate">
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-2">
                      <Heart className="h-5 w-5 text-red-500" />
                      <CardTitle className="text-lg">Heart Rate</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-red-500" data-testid="correlation-heart-rate">
                      {Math.round(stressData.correlations.heartRate * 100)}%
                    </div>
                    <p className="text-sm text-gray-600">correlation with stress</p>
                  </CardContent>
                </Card>

                <Card data-testid="card-correlation-hrv">
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-2">
                      <Activity className="h-5 w-5 text-blue-500" />
                      <CardTitle className="text-lg">HRV</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-blue-500" data-testid="correlation-hrv">
                      {Math.round(Math.abs(stressData.correlations.heartRateVariability) * 100)}%
                    </div>
                    <p className="text-sm text-gray-600">inverse correlation</p>
                  </CardContent>
                </Card>

                <Card data-testid="card-correlation-sleep">
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-2">
                      <Moon className="h-5 w-5 text-purple-500" />
                      <CardTitle className="text-lg">Sleep Quality</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-purple-500" data-testid="correlation-sleep">
                      {Math.round(Math.abs(stressData.correlations.sleepQuality) * 100)}%
                    </div>
                    <p className="text-sm text-gray-600">inverse correlation</p>
                  </CardContent>
                </Card>

                <Card data-testid="card-correlation-activity">
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-green-500" />
                      <CardTitle className="text-lg">Activity</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-500" data-testid="correlation-activity">
                      {Math.round(Math.abs(stressData.correlations.activityLevel) * 100)}%
                    </div>
                    <p className="text-sm text-gray-600">inverse correlation</p>
                  </CardContent>
                </Card>
              </div>

              {/* Recommendations */}
              <Card data-testid="card-recommendations">
                <CardHeader>
                  <CardTitle>Personalized Recommendations</CardTitle>
                  <CardDescription>
                    Based on your wearable data correlations
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {stressData.recommendations.map((recommendation, index) => (
                      <div key={index} className="flex items-start gap-3" data-testid={`recommendation-${index}`}>
                        <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                        <p className="text-gray-700">{recommendation}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card data-testid="card-no-insights">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <TrendingUp className="h-16 w-16 text-gray-400 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Insights Available</h3>
                <p className="text-gray-600 text-center">
                  Connect a wearable device and track stress for a few days to see personalized insights.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}