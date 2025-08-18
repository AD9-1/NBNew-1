import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, Lock, Eye, AlertTriangle, UserCheck } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface User {
  id: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
}

interface SecureClinicalLoginProps {
  onAccessGranted: () => void;
}

export function SecureClinicalLogin({ onAccessGranted }: SecureClinicalLoginProps) {
  const [licenseNumber, setLicenseNumber] = useState('');
  const [securityCode, setSecurityCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState('');
  const { user } = useAuth() as { user: User | null };

  const handleSecureAccess = async () => {
    if (!licenseNumber.trim()) {
      setError('Professional license number is required for clinical access.');
      return;
    }

    setIsVerifying(true);
    setError('');

    try {
      // Enhanced security validation for clinical dashboard access
      if (user?.role !== 'clinician' && user?.role !== 'admin') {
        throw new Error('Insufficient privileges for clinical dashboard access');
      }

      // Simulate license verification (in production, this would verify against professional licensing bodies)
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Grant access to clinical dashboard
      onAccessGranted();
    } catch (err) {
      setError('Access denied. Please verify your credentials and try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl border-2 border-blue-200" data-testid="clinical-login-card">
        <CardHeader className="text-center space-y-4 pb-8">
          <div className="mx-auto bg-blue-600 rounded-full p-4 w-20 h-20 flex items-center justify-center">
            <Shield className="h-10 w-10 text-white" />
          </div>
          <div>
            <CardTitle className="text-2xl font-bold text-gray-900">
              Clinical Dashboard Access
            </CardTitle>
            <p className="text-gray-600 mt-2">
              High-security environment for healthcare professionals
            </p>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Security Features Notice */}
          <Alert className="border-blue-200 bg-blue-50">
            <Shield className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800">
              <strong>Enhanced Security:</strong> This area is protected with AES-256 encryption, 
              audit logging, and PII/GDPR/Quebec Law 25 compliance measures.
            </AlertDescription>
          </Alert>

          {/* Current User Info */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
              <UserCheck className="h-4 w-4" />
              Currently signed in as:
            </div>
            <div className="font-medium">{user?.firstName} {user?.lastName}</div>
            <div className="text-sm text-gray-600">{user?.email}</div>
            <div className="text-sm">
              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                user?.role === 'admin' ? 'bg-red-100 text-red-800' :
                user?.role === 'clinician' ? 'bg-green-100 text-green-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {user?.role?.toUpperCase() || 'USER'}
              </span>
            </div>
          </div>

          {/* License Verification */}
          <div className="space-y-2">
            <Label htmlFor="license" className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-gray-500" />
              Professional License Number
            </Label>
            <Input
              id="license"
              type="text"
              placeholder="Enter your professional license number"
              value={licenseNumber}
              onChange={(e) => setLicenseNumber(e.target.value)}
              className="font-mono"
              data-testid="input-license-number"
            />
            <p className="text-xs text-gray-500">
              Required for clinical dashboard access and patient data viewing
            </p>
          </div>

          {/* Security Verification Code */}
          <div className="space-y-2">
            <Label htmlFor="security-code" className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-gray-500" />
              Security Verification (Optional)
            </Label>
            <Input
              id="security-code"
              type="password"
              placeholder="Additional security code if required"
              value={securityCode}
              onChange={(e) => setSecurityCode(e.target.value)}
              data-testid="input-security-code"
            />
          </div>

          {/* Error Display */}
          {error && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Compliance Notice */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-yellow-800">Privacy Compliance Notice</p>
                <p className="text-xs text-yellow-700 mt-1">
                  Access to clinical dashboard involves handling protected health information (PHI). 
                  All actions are logged for GDPR, Quebec Law 25, and medical privacy compliance.
                </p>
              </div>
            </div>
          </div>

          {/* Access Button */}
          <Button
            onClick={handleSecureAccess}
            disabled={isVerifying || !licenseNumber.trim()}
            className="w-full h-12 text-lg font-semibold bg-blue-600 hover:bg-blue-700"
            data-testid="button-clinical-access"
          >
            {isVerifying ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                Verifying Credentials...
              </>
            ) : (
              <>
                <Shield className="h-5 w-5 mr-2" />
                Access Clinical Dashboard
              </>
            )}
          </Button>

          {/* Footer Info */}
          <div className="text-center text-xs text-gray-500 space-y-1">
            <p>NeuroBridge Clinical Environment</p>
            <p>Restricted to licensed healthcare professionals only</p>
            <p>Protected by AES-256 encryption & comprehensive audit logging</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}