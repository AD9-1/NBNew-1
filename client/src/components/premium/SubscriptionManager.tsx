import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { 
  Crown, 
  CreditCard, 
  Calendar, 
  AlertTriangle, 
  ExternalLink,
  Loader2,
  CheckCircle,
  XCircle 
} from 'lucide-react';

interface SubscriptionStatus {
  isActive: boolean;
  tier: string;
  status: string;
  currentPeriodEnd?: number;
  cancelAtPeriodEnd?: boolean;
}

export default function SubscriptionManager() {
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  // Get current subscription status
  const { data: subscriptionStatus, isLoading, refetch } = useQuery<SubscriptionStatus>({
    queryKey: ['/api/subscription/status'],
  });

  // Cancel subscription mutation
  const cancelSubscriptionMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/subscription/cancel');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Subscription Cancelled",
        description: "Your subscription will remain active until the end of the current billing period.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/subscription/status'] });
    },
    onError: (error: any) => {
      toast({
        title: "Cancellation Failed",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
    onSettled: () => {
      setIsProcessing(false);
    },
  });

  // Billing portal mutation
  const billingPortalMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/billing-portal', {
        returnUrl: window.location.href
      });
      return response.json();
    },
    onSuccess: (data) => {
      window.open(data.url, '_blank');
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: "Unable to open billing portal. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleCancelSubscription = () => {
    if (window.confirm('Are you sure you want to cancel your subscription? You will lose access to premium features at the end of your billing period.')) {
      setIsProcessing(true);
      cancelSubscriptionMutation.mutate();
    }
  };

  const handleOpenBillingPortal = () => {
    billingPortalMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!subscriptionStatus?.isActive) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center">
            <XCircle className="h-5 w-5 text-muted-foreground mr-2" />
            No Active Subscription
          </CardTitle>
          <CardDescription>
            You're currently on the free plan. Upgrade to premium for advanced features.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            className="w-full" 
            data-testid="goto-premium"
            onClick={() => window.location.href = '/pricing'}
          >
            <Crown className="h-4 w-4 mr-2" />
            Upgrade to Premium
          </Button>
        </CardContent>
      </Card>
    );
  }

  const formatDate = (timestamp?: number) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusBadge = (status: string, cancelAtPeriodEnd?: boolean) => {
    if (cancelAtPeriodEnd) {
      return (
        <Badge variant="destructive" className="flex items-center">
          <AlertTriangle className="h-3 w-3 mr-1" />
          Cancelling
        </Badge>
      );
    }
    
    switch (status) {
      case 'active':
        return (
          <Badge variant="default" className="flex items-center bg-green-100 text-green-800">
            <CheckCircle className="h-3 w-3 mr-1" />
            Active
          </Badge>
        );
      case 'trialing':
        return (
          <Badge variant="secondary" className="flex items-center">
            <Crown className="h-3 w-3 mr-1" />
            Trial
          </Badge>
        );
      default:
        return (
          <Badge variant="outline">
            {status}
          </Badge>
        );
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6" data-testid="subscription-manager">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center">
              <Crown className="h-5 w-5 text-yellow-500 mr-2" />
              Premium Subscription
            </div>
            {getStatusBadge(subscriptionStatus.status, subscriptionStatus.cancelAtPeriodEnd)}
          </CardTitle>
          <CardDescription>
            Manage your subscription and billing preferences
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Subscription Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center text-sm">
                <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                <span className="font-medium">Next Billing Date</span>
              </div>
              <p className="text-lg font-semibold pl-6">
                {formatDate(subscriptionStatus.currentPeriodEnd)}
              </p>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center text-sm">
                <CreditCard className="h-4 w-4 mr-2 text-muted-foreground" />
                <span className="font-medium">Plan Type</span>
              </div>
              <p className="text-lg font-semibold pl-6 capitalize">
                {subscriptionStatus.tier} Plan
              </p>
            </div>
          </div>

          {/* Cancellation Warning */}
          {subscriptionStatus.cancelAtPeriodEnd && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Your subscription is set to cancel on {formatDate(subscriptionStatus.currentPeriodEnd)}. 
                You'll continue to have premium access until then.
              </AlertDescription>
            </Alert>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button 
              variant="outline" 
              className="flex-1"
              onClick={handleOpenBillingPortal}
              disabled={billingPortalMutation.isPending}
              data-testid="billing-portal-btn"
            >
              {billingPortalMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <ExternalLink className="h-4 w-4 mr-2" />
              )}
              Billing Portal
            </Button>
            
            {!subscriptionStatus.cancelAtPeriodEnd && (
              <Button 
                variant="destructive" 
                className="flex-1"
                onClick={handleCancelSubscription}
                disabled={isProcessing}
                data-testid="cancel-subscription-btn"
              >
                {isProcessing ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <XCircle className="h-4 w-4 mr-2" />
                )}
                Cancel Subscription
              </Button>
            )}
          </div>

          {/* Premium Features Reminder */}
          <div className="pt-4 border-t">
            <h4 className="font-medium mb-3">Your Premium Benefits:</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
              {[
                "30-Day Interactive Journey",
                "Unlimited AI Chat Support", 
                "Conversational Assessments",
                "Priority Crisis Support",
                "Advanced Progress Tracking",
                "PDF Wellness Reports",
                "Wearable Data Integration",
                "Family Monitoring (Coming Soon)"
              ].map((benefit, index) => (
                <div key={index} className="flex items-center">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  <span>{benefit}</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Support Information */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Need Help?</CardTitle>
          <CardDescription>
            Having issues with your subscription or billing?
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Contact our support team for assistance with billing questions, 
            subscription changes, or technical issues.
          </p>
          <Button variant="outline" size="sm">
            Contact Support
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}