import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface CheckoutParams {
  client_secret?: string;
  subscription_id?: string;
}

export default function Checkout() {
  const [location, navigate] = useLocation();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    // Get URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const clientSecret = urlParams.get('client_secret');
    const subscriptionId = urlParams.get('subscription_id');

    if (!clientSecret) {
      setStatus('error');
      setMessage('Missing payment information');
      return;
    }

    // Simulate payment processing (in real implementation, you'd integrate with Stripe Elements)
    processPayment(clientSecret, subscriptionId);
  }, []);

  const processPayment = async (clientSecret: string, subscriptionId?: string | null) => {
    try {
      // In a real implementation, you would use Stripe.js to confirm the payment
      // For now, we'll simulate a successful payment
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Verify payment with backend
      const response = await apiRequest('POST', '/api/verify-payment', {
        clientSecret,
        subscriptionId
      });

      if (response.ok) {
        setStatus('success');
        setMessage('Payment successful! Your Premium subscription is now active.');
        
        toast({
          title: "Payment Successful",
          description: "Welcome to NeuroBridge Premium!",
        });

        // Redirect to home after 3 seconds
        setTimeout(() => {
          navigate('/');
        }, 3000);
      } else {
        throw new Error('Payment verification failed');
      }
    } catch (error) {
      console.error('Payment error:', error);
      setStatus('error');
      setMessage('Payment processing failed. Please try again.');
      
      toast({
        title: "Payment Failed",
        description: "There was an issue processing your payment.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-blue-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center space-x-2">
            {status === 'loading' && <Loader2 className="h-6 w-6 animate-spin text-primary" />}
            {status === 'success' && <CheckCircle className="h-6 w-6 text-green-500" />}
            {status === 'error' && <AlertCircle className="h-6 w-6 text-red-500" />}
            <span>
              {status === 'loading' && 'Processing Payment'}
              {status === 'success' && 'Payment Successful'}
              {status === 'error' && 'Payment Failed'}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-muted-foreground">{message}</p>
          
          {status === 'loading' && (
            <div className="space-y-2">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-primary h-2 rounded-full animate-pulse" style={{ width: '60%' }}></div>
              </div>
              <p className="text-sm text-muted-foreground">Please wait while we process your payment...</p>
            </div>
          )}
          
          {status === 'success' && (
            <div className="space-y-4">
              <div className="p-4 bg-green-50 rounded-lg">
                <h3 className="font-medium text-green-900">Welcome to Premium!</h3>
                <p className="text-sm text-green-700">
                  You now have access to all premium features including the 30-Day Journey,
                  unlimited AI chat, and advanced progress tracking.
                </p>
              </div>
              <Button onClick={() => navigate('/')} className="w-full">
                Continue to Dashboard
              </Button>
            </div>
          )}
          
          {status === 'error' && (
            <div className="space-y-4">
              <Button onClick={() => navigate('/pricing')} className="w-full">
                Try Again
              </Button>
              <Button variant="ghost" onClick={() => navigate('/')} className="w-full">
                Return to Home
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}