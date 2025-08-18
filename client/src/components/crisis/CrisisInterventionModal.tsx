import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface CrisisInterventionModalProps {
  isOpen: boolean;
  onClose: () => void;
  assessmentType: string;
  score: number;
  severityLevel: string;
  hasExistingPhysician?: boolean;
}

export default function CrisisInterventionModal({
  isOpen,
  onClose,
  assessmentType,
  score,
  severityLevel,
  hasExistingPhysician = false
}: CrisisInterventionModalProps) {

  const isCrisisLevel = () => {
    switch (assessmentType.toLowerCase()) {
      case 'phq-9':
        return score >= 10; // Moderate and above - no solutions provided
      case 'gad-7':
        return score >= 10; // Moderate and above - no solutions provided
      case 'pc-ptsd-5':
        return score >= 3; // Positive screen - immediate referral needed
      case 'bdi-ii':
        return score >= 20; // Moderate and above - no solutions provided
      default:
        return false;
    }
  };

  const getCrisisMessage = () => {
    const messages = {
      'phq-9': score >= 20 ? 
        "Your assessment indicates severe depression requiring urgent psychiatric care and possible hospitalization if suicidal." :
        "Your assessment shows moderate to severe depression requiring formal psychotherapy and possible medication.",
      'gad-7': score >= 15 ? 
        "Your assessment indicates severe anxiety requiring psychiatric referral, intensive CBT, and medication." :
        "Your assessment shows moderate anxiety requiring formal CBT and consideration of medication.",
      'pc-ptsd-5': "Your screening is positive for PTSD. Full diagnostic assessment required with trauma-focused CBT, EMDR, or SSRIs/SNRIs.",
      'bdi-ii': score >= 29 ?
        "Your assessment indicates severe depression requiring intensive therapy, psychiatric intervention, and possible hospitalization if suicidal." :
        "Your assessment shows moderate depression requiring formal psychotherapy and consideration of medication."
    };
    return messages[assessmentType.toLowerCase() as keyof typeof messages] || "Your assessment indicates you need immediate professional support.";
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center text-red-700">
            <i className="fas fa-exclamation-triangle mr-2"></i>
            Immediate Support Needed
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Crisis Alert */}
          <Alert className="border-red-200 bg-red-50">
            <i className="fas fa-exclamation-triangle text-red-600"></i>
            <AlertDescription className="text-red-800">
              <strong>Important:</strong> {getCrisisMessage()}
              <br /><br />
              <strong>We cannot provide treatment solutions through this platform.</strong> Professional clinical intervention is required.
            </AlertDescription>
          </Alert>

          {/* Immediate Crisis Support */}
          <Card className="border-red-200">
            <CardHeader>
              <CardTitle className="text-red-700 flex items-center">
                <i className="fas fa-phone mr-2"></i>
                Immediate Crisis Support
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-red-100 border border-red-300 rounded-lg p-4">
                <h4 className="font-bold text-red-900 mb-2">If you're in immediate danger or having thoughts of self-harm:</h4>
                <div className="space-y-3">
                  <Button 
                    size="lg" 
                    className="w-full bg-red-600 hover:bg-red-700 text-white"
                    onClick={() => window.open('tel:988', '_self')}
                    data-testid="button-call-988"
                  >
                    <i className="fas fa-phone mr-2"></i>
                    Call 988 - Suicide & Crisis Lifeline
                  </Button>
                  <p className="text-sm text-red-800">
                    Available 24/7 for free, confidential crisis counseling and suicide prevention
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-gray-200 rounded p-3">
                  <h5 className="font-medium text-gray-900 mb-2">Emergency Services</h5>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    onClick={() => window.open('tel:911', '_self')}
                    data-testid="button-call-911"
                  >
                    <i className="fas fa-phone mr-2"></i>
                    Call 911
                  </Button>
                </div>
                
                <div className="border border-gray-200 rounded p-3">
                  <h5 className="font-medium text-gray-900 mb-2">Crisis Text Line</h5>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    onClick={() => window.open('sms:741741?body=HELLO', '_self')}
                    data-testid="button-text-crisis"
                  >
                    <i className="fas fa-sms mr-2"></i>
                    Text HELLO to 741741
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Professional Referral Options */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <i className="fas fa-user-md mr-2"></i>
                Professional Support Options
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {hasExistingPhysician ? (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-medium text-blue-900 mb-2">Contact Your Physician</h4>
                  <p className="text-sm text-blue-800 mb-3">
                    Since you have an existing physician, we strongly recommend contacting them immediately for proper evaluation and treatment.
                  </p>
                  <Button 
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    data-testid="button-contact-physician"
                  >
                    <i className="fas fa-phone mr-2"></i>
                    Contact My Physician
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                    <h4 className="font-medium text-amber-900 mb-2">No Regular Physician?</h4>
                    <p className="text-sm text-amber-800 mb-3">
                      We can connect you with qualified mental health professionals from our verified panel.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card className="border-green-200">
                      <CardContent className="p-4">
                        <div className="flex items-center mb-2">
                          <i className="fas fa-brain text-green-600 mr-2"></i>
                          <h5 className="font-medium">Psychologist Consultation</h5>
                        </div>
                        <p className="text-sm text-gray-600 mb-3">
                          Specialized mental health assessment and therapy
                        </p>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Initial Assessment:</span>
                            <Badge variant="secondary">$150 CAD</Badge>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Follow-up Sessions:</span>
                            <Badge variant="secondary">$120 CAD</Badge>
                          </div>
                        </div>
                        <Button 
                          size="sm" 
                          className="w-full mt-3"
                          data-testid="button-book-psychologist"
                        >
                          Book Psychologist
                        </Button>
                      </CardContent>
                    </Card>

                    <Card className="border-purple-200">
                      <CardContent className="p-4">
                        <div className="flex items-center mb-2">
                          <i className="fas fa-user-md text-purple-600 mr-2"></i>
                          <h5 className="font-medium">Psychiatrist Consultation</h5>
                        </div>
                        <p className="text-sm text-gray-600 mb-3">
                          Medical evaluation and medication management
                        </p>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Initial Assessment:</span>
                            <Badge variant="secondary">$250 CAD</Badge>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Follow-up Sessions:</span>
                            <Badge variant="secondary">$180 CAD</Badge>
                          </div>
                        </div>
                        <Button 
                          size="sm" 
                          className="w-full mt-3"
                          data-testid="button-book-psychiatrist"
                        >
                          Book Psychiatrist
                        </Button>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                    <p className="text-xs text-gray-600">
                      <i className="fas fa-shield-alt mr-1"></i>
                      All professionals are licensed, verified, and follow Canadian healthcare standards. 
                      Insurance coverage may apply - check with your provider.
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Immediate Safety Resources */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <i className="fas fa-shield-alt mr-2"></i>
                Additional Support Resources
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h5 className="font-medium text-gray-900">Crisis Lines</h5>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li>• Kids Help Phone: 1-800-668-6868</li>
                    <li>• Talk Suicide Canada: 1-833-456-4566</li>
                    <li>• LGBTQ2S+ Youth Line: 1-800-268-9688</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <h5 className="font-medium text-gray-900">Online Support</h5>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li>• Crisis Services Canada Chat</li>
                    <li>• Good2Talk (Post-secondary)</li>
                    <li>• ConnexOntario (Ontario)</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-between items-center pt-4 border-t">
            <Button variant="outline" onClick={onClose} data-testid="button-close-crisis-modal">
              I'll Seek Help Later
            </Button>
            <div className="space-x-2">
              <Button 
                variant="destructive"
                onClick={() => window.open('tel:988', '_self')}
                data-testid="button-call-988-footer"
              >
                <i className="fas fa-phone mr-2"></i>
                Call 988 Now
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}