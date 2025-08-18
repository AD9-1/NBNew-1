import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/hooks/useAuth';
import { EmergencyContactForm } from '@/components/signup/EmergencyContactForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { isUnauthorizedError } from '@/lib/authUtils';
import { Shield, AlertTriangle } from 'lucide-react';

export default function EmergencyContactSetup() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    emergencyContact: '',
    emergencyContactPhone: '',
    emergencyContactEmail: '',
    emergencyContactRelationship: '',
    emergencyContactConsent: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Validate emergency contact form
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.emergencyContact.trim()) {
      newErrors.emergencyContact = 'Emergency contact name is required';
    }

    if (!formData.emergencyContactPhone.trim()) {
      newErrors.emergencyContactPhone = 'Phone number is required';
    } else if (!/^\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})$/.test(formData.emergencyContactPhone.replace(/\D/g, ''))) {
      newErrors.emergencyContactPhone = 'Please enter a valid phone number';
    }

    if (!formData.emergencyContactEmail.trim()) {
      newErrors.emergencyContactEmail = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.emergencyContactEmail)) {
      newErrors.emergencyContactEmail = 'Please enter a valid email address';
    }

    if (!formData.emergencyContactRelationship) {
      newErrors.emergencyContactRelationship = 'Relationship is required';
    }

    if (!formData.emergencyContactConsent) {
      newErrors.emergencyContactConsent = 'Emergency contact authorization is required for crisis support';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Submit emergency contact information
  const updateEmergencyContactMutation = useMutation({
    mutationFn: async (contactData: typeof formData) => {
      const response = await apiRequest('PUT', '/api/user/emergency-contact', {
        name: contactData.emergencyContact,
        phone: contactData.emergencyContactPhone,
        email: contactData.emergencyContactEmail,
        relationship: contactData.emergencyContactRelationship,
        consent: contactData.emergencyContactConsent,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      toast({
        title: "Emergency Contact Saved",
        description: "Your emergency contact has been securely saved. You can now access all platform features.",
      });
      // Redirect to home page
      setTimeout(() => {
        window.location.href = '/';
      }, 1500);
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to save emergency contact. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      updateEmergencyContactMutation.mutate(formData);
    }
  };

  const updateFormData = (updates: Partial<typeof formData>) => {
    setFormData(prev => ({ ...prev, ...updates }));
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p>Please log in to continue.</p>
          <Button onClick={() => window.location.href = '/api/login'}>
            Log In
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
      <div className="max-w-3xl mx-auto px-4">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Shield className="h-8 w-8 text-red-600" />
            <h1 className="text-3xl font-bold text-gray-900">Crisis Safety Setup</h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Before accessing NeuroBridge's mental health support, we need your emergency contact 
            information to ensure your safety during any crisis situations.
          </p>
        </div>

        {/* Important Safety Notice */}
        <Alert className="mb-8 border-red-300 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertDescription>
            <div className="text-red-800">
              <strong>Crisis Detection & Response:</strong> Our AI monitors conversations for signs of 
              self-harm or suicide risk. If detected, we immediately contact 988 Crisis Line and notify 
              your emergency contact via email and phone. This information is required for your safety.
            </div>
          </AlertDescription>
        </Alert>

        <form onSubmit={handleSubmit} className="space-y-6">
          <EmergencyContactForm
            formData={formData}
            onUpdate={updateFormData}
            errors={errors}
          />

          <div className="flex justify-center pt-6">
            <Button
              type="submit"
              size="lg"
              className="min-w-48 bg-red-600 hover:bg-red-700"
              disabled={updateEmergencyContactMutation.isPending}
              data-testid="button-save-emergency-contact"
            >
              {updateEmergencyContactMutation.isPending ? (
                <>Saving...</>
              ) : (
                <>
                  <Shield className="h-4 w-4 mr-2" />
                  Save Emergency Contact
                </>
              )}
            </Button>
          </div>
        </form>

        {/* Additional Information */}
        <Card className="mt-8 border-gray-200">
          <CardHeader>
            <CardTitle className="text-center text-gray-800">Why This Information is Required</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-gray-600">
            <div>
              <strong>Crisis Prevention:</strong> Mental health crises can escalate quickly. Having an emergency 
              contact ensures immediate support when you need it most.
            </div>
            <div>
              <strong>Professional Responsibility:</strong> As a mental health platform, we have a duty to help 
              prevent self-harm and suicide. This contact information enables rapid intervention.
            </div>
            <div>
              <strong>Privacy Protected:</strong> All emergency contact information is encrypted and only accessed 
              during genuine mental health emergencies or crisis situations.
            </div>
            <div>
              <strong>Cannot Be Skipped:</strong> This information is mandatory for accessing chat support, 
              assessments, and other platform features that could detect crisis situations.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}