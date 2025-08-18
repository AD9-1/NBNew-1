import React from 'react';
import { AlertTriangle, Phone, Mail, Shield, Users } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface CrisisInterventionModalProps {
  isOpen: boolean;
  onClose: () => void;
  crisisData?: {
    riskLevel: 'moderate' | 'high' | 'immediate';
    triggeredKeywords?: string[];
    emergencyContacted?: boolean;
    hotline?: string;
  };
}

export default function CrisisInterventionModal({ 
  isOpen, 
  onClose, 
  crisisData 
}: CrisisInterventionModalProps) {
  const handleEmergencyCall = () => {
    window.location.href = 'tel:988';
  };

  const handle911Call = () => {
    window.location.href = 'tel:911';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 text-red-700">
            <AlertTriangle className="h-6 w-6" />
            Crisis Support Activated
          </DialogTitle>
          <DialogDescription>
            We're concerned about your safety and have activated immediate support protocols.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Emergency Actions Taken */}
          <Alert className="border-red-300 bg-red-50">
            <Shield className="h-4 w-4 text-red-600" />
            <AlertDescription>
              <div className="text-red-800">
                <strong>IMMEDIATE ACTIONS TAKEN:</strong>
                <ul className="mt-2 space-y-1">
                  <li>✓ 988 Crisis Line has been notified</li>
                  {crisisData?.emergencyContacted && (
                    <li>✓ Your emergency contact has been emailed</li>
                  )}
                  <li>✓ Clinical team has been alerted</li>
                  <li>✓ Crisis intervention protocols are active</li>
                </ul>
              </div>
            </AlertDescription>
          </Alert>

          {/* Immediate Help Numbers */}
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-red-200">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-red-700">
                  <Phone className="h-5 w-5" />
                  988 Crisis Line
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-gray-600">
                  Free, confidential support 24/7/365
                </p>
                <Button 
                  onClick={handleEmergencyCall}
                  className="w-full bg-red-600 hover:bg-red-700"
                  data-testid="button-call-988"
                >
                  <Phone className="h-4 w-4 mr-2" />
                  Call 988 Now
                </Button>
                <p className="text-xs text-gray-500">
                  You can also text 988 for chat support
                </p>
              </CardContent>
            </Card>

            <Card className="border-orange-200">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-orange-700">
                  <Phone className="h-5 w-5" />
                  Emergency Services
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-gray-600">
                  For immediate physical danger
                </p>
                <Button 
                  onClick={handle911Call}
                  variant="outline"
                  className="w-full border-orange-300 text-orange-700 hover:bg-orange-50"
                  data-testid="button-call-911"
                >
                  <Phone className="h-4 w-4 mr-2" />
                  Call 911
                </Button>
                <p className="text-xs text-gray-500">
                  Use if you need police, fire, or medical
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Crisis Details */}
          {crisisData && (
            <Card className="border-gray-200">
              <CardHeader>
                <CardTitle className="text-lg">Crisis Assessment</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Risk Level:</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    crisisData.riskLevel === 'immediate' 
                      ? 'bg-red-100 text-red-800' 
                      : crisisData.riskLevel === 'high'
                      ? 'bg-orange-100 text-orange-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {crisisData.riskLevel.toUpperCase()}
                  </span>
                </div>
                
                {crisisData.emergencyContacted && (
                  <div className="flex items-center gap-2 text-sm text-green-700">
                    <Mail className="h-4 w-4" />
                    Emergency contact has been notified
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* What to Do Next */}
          <Card className="border-blue-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-700">
                <Users className="h-5 w-5" />
                What You Should Do Right Now
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <span className="flex-shrink-0 w-5 h-5 bg-blue-100 text-blue-800 rounded-full text-xs font-medium flex items-center justify-center">1</span>
                  <span>Call 988 Crisis Line or go to your nearest emergency room if you're in immediate danger</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="flex-shrink-0 w-5 h-5 bg-blue-100 text-blue-800 rounded-full text-xs font-medium flex items-center justify-center">2</span>
                  <span>Stay with a trusted friend, family member, or safe person until help arrives</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="flex-shrink-0 w-5 h-5 bg-blue-100 text-blue-800 rounded-full text-xs font-medium flex items-center justify-center">3</span>
                  <span>Remove any means of self-harm from your immediate environment</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="flex-shrink-0 w-5 h-5 bg-blue-100 text-blue-800 rounded-full text-xs font-medium flex items-center justify-center">4</span>
                  <span>Contact your healthcare provider or mental health professional</span>
                </li>
              </ol>
            </CardContent>
          </Card>

          {/* Additional Resources */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">Additional Crisis Resources</h4>
            <div className="text-sm text-gray-600 space-y-1">
              <p><strong>Crisis Text Line:</strong> Text HOME to 741741</p>
              <p><strong>Veterans Crisis Line:</strong> Call 1-800-273-8255, Press 1</p>
              <p><strong>Trans Lifeline:</strong> 877-565-8860</p>
              <p><strong>TrevorLifeline (LGBTQ):</strong> 1-866-488-7386</p>
            </div>
          </div>

          {/* Important Note */}
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Remember:</strong> This crisis intervention system is designed to help keep you safe. 
              Professional mental health support is the most important step right now. You are not alone, 
              and there are people who want to help you through this.
            </AlertDescription>
          </Alert>

          {/* Close Button */}
          <div className="flex justify-center pt-4">
            <Button 
              onClick={onClose} 
              variant="outline"
              className="min-w-32"
              data-testid="button-close-crisis-modal"
            >
              I Understand
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}