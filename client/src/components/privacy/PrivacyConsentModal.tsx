import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Lock, Eye, FileText, AlertTriangle } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface PrivacyConsentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConsent: () => void;
}

export function PrivacyConsentModal({ isOpen, onClose, onConsent }: PrivacyConsentModalProps) {
  const [consents, setConsents] = useState({
    dataProcessing: false,
    gdpr: false,
    quebecLaw25: false
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const consentMutation = useMutation({
    mutationFn: async (consentData: typeof consents) => {
      const response = await fetch('/api/privacy/consent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(consentData),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update consent');
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Privacy Consent Updated",
        description: "Your privacy preferences have been saved securely.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      onConsent();
      onClose();
    },
    onError: (error) => {
      toast({
        title: "Consent Error",
        description: "Failed to save privacy preferences. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleConsentChange = (type: keyof typeof consents, checked: boolean) => {
    setConsents(prev => ({ ...prev, [type]: checked }));
  };

  const handleSubmitConsent = () => {
    if (!consents.dataProcessing || !consents.gdpr || !consents.quebecLaw25) {
      toast({
        title: "All Consents Required",
        description: "All privacy consents are required to use NeuroBridge.",
        variant: "destructive"
      });
      return;
    }

    consentMutation.mutate(consents);
  };

  const allConsentsChecked = consents.dataProcessing && consents.gdpr && consents.quebecLaw25;

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="privacy-consent-modal">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-blue-600" />
            Privacy & Compliance Consent - NeuroBridge
          </DialogTitle>
          <DialogDescription>
            To ensure compliance with PII, GDPR, and Quebec Law 25, we need your explicit consent for data processing.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          {/* Data Processing Consent */}
          <Card className="border-blue-100">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <FileText className="h-5 w-5 text-blue-600" />
                Data Processing Consent
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-gray-600">
                NeuroBridge processes your personal health information to provide mental health support services, 
                including AI-powered chat assistance, standardized assessments (PHQ-9, GAD-7, PC-PTSD-5, BDI-II), 
                stress tracking, and personalized meditation recommendations.
              </p>
              <div className="bg-blue-50 p-3 rounded-md">
                <h4 className="font-medium text-blue-900 mb-1">Data We Collect:</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Assessment responses and mental health scores</li>
                  <li>• Chat conversations with AI assistant</li>
                  <li>• Stress levels and meditation session data</li>
                  <li>• Emergency contact information (if provided)</li>
                  <li>• Province/territory for resource matching</li>
                </ul>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="data-processing"
                  checked={consents.dataProcessing}
                  onCheckedChange={(checked) => handleConsentChange('dataProcessing', !!checked)}
                  data-testid="checkbox-data-processing"
                />
                <label htmlFor="data-processing" className="text-sm font-medium">
                  I consent to NeuroBridge processing my personal health information for mental health support services.
                </label>
              </div>
            </CardContent>
          </Card>

          {/* GDPR Compliance */}
          <Card className="border-green-100">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Eye className="h-5 w-5 text-green-600" />
                GDPR Rights & Compliance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-gray-600">
                Under GDPR, you have rights regarding your personal data including access, rectification, 
                erasure, portability, and the right to object to processing.
              </p>
              <div className="bg-green-50 p-3 rounded-md">
                <h4 className="font-medium text-green-900 mb-1">Your GDPR Rights:</h4>
                <ul className="text-sm text-green-800 space-y-1">
                  <li>• Right of access to your personal data</li>
                  <li>• Right to rectification of inaccurate data</li>
                  <li>• Right to erasure ("right to be forgotten")</li>
                  <li>• Right to data portability</li>
                  <li>• Right to object to processing</li>
                </ul>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="gdpr"
                  checked={consents.gdpr}
                  onCheckedChange={(checked) => handleConsentChange('gdpr', !!checked)}
                  data-testid="checkbox-gdpr"
                />
                <label htmlFor="gdpr" className="text-sm font-medium">
                  I acknowledge my GDPR rights and consent to data processing under GDPR regulations.
                </label>
              </div>
            </CardContent>
          </Card>

          {/* Quebec Law 25 Compliance */}
          <Card className="border-purple-100">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Lock className="h-5 w-5 text-purple-600" />
                Quebec Law 25 Compliance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-gray-600">
                Quebec Law 25 provides additional privacy protections for Quebec residents, including enhanced 
                consent requirements, data breach notifications, and privacy by design principles.
              </p>
              <div className="bg-purple-50 p-3 rounded-md">
                <h4 className="font-medium text-purple-900 mb-1">Law 25 Protections:</h4>
                <ul className="text-sm text-purple-800 space-y-1">
                  <li>• Enhanced consent for sensitive personal information</li>
                  <li>• Mandatory data breach notifications</li>
                  <li>• Privacy by design implementation</li>
                  <li>• Data retention limits (7 years for medical data)</li>
                  <li>• Right to data portability and deletion</li>
                </ul>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="quebec-law25"
                  checked={consents.quebecLaw25}
                  onCheckedChange={(checked) => handleConsentChange('quebecLaw25', !!checked)}
                  data-testid="checkbox-quebec-law25"
                />
                <label htmlFor="quebec-law25" className="text-sm font-medium">
                  I consent to data processing under Quebec Law 25 privacy regulations.
                </label>
              </div>
            </CardContent>
          </Card>

          {/* Security & Encryption */}
          <Card className="border-red-100">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <AlertTriangle className="h-5 w-5 text-red-600" />
                Security & Encryption Notice
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-red-50 p-3 rounded-md">
                <h4 className="font-medium text-red-900 mb-2">High-Level Security Measures:</h4>
                <ul className="text-sm text-red-800 space-y-1">
                  <li>• AES-256-GCM encryption for all PII data at rest</li>
                  <li>• TLS 1.3 encryption for data in transit</li>
                  <li>• Role-based access controls for clinical data</li>
                  <li>• Comprehensive audit logging for compliance</li>
                  <li>• Regular security audits and penetration testing</li>
                  <li>• Data anonymization for analytics and research</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-between pt-4 border-t">
          <Button 
            variant="outline" 
            onClick={onClose}
            data-testid="button-privacy-cancel"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmitConsent}
            disabled={!allConsentsChecked || consentMutation.isPending}
            className={allConsentsChecked ? 'bg-green-600 hover:bg-green-700' : ''}
            data-testid="button-privacy-consent"
          >
            {consentMutation.isPending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Saving Consent...
              </>
            ) : (
              `Grant All Consents & Continue`
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}