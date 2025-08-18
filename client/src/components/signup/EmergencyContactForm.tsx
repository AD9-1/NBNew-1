import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, Phone, Mail, User, Heart } from 'lucide-react';

interface EmergencyContactFormProps {
  formData: {
    emergencyContact: string;
    emergencyContactPhone: string;
    emergencyContactEmail: string;
    emergencyContactRelationship: string;
    emergencyContactConsent: boolean;
  };
  onUpdate: (updates: Partial<typeof formData>) => void;
  errors?: Record<string, string>;
}

export function EmergencyContactForm({ formData, onUpdate, errors = {} }: EmergencyContactFormProps) {
  return (
    <Card className="border-red-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-red-700">
          <AlertTriangle className="h-5 w-5" />
          Emergency Contact Information
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Contact Name */}
        <div className="space-y-2">
          <Label htmlFor="emergency-contact" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            Full Name
          </Label>
          <Input
            id="emergency-contact"
            type="text"
            placeholder="Enter emergency contact's full name"
            value={formData.emergencyContact}
            onChange={(e) => onUpdate({ emergencyContact: e.target.value })}
            className={errors.emergencyContact ? "border-red-500" : ""}
            data-testid="input-emergency-contact-name"
          />
          {errors.emergencyContact && (
            <p className="text-sm text-red-600">{errors.emergencyContact}</p>
          )}
        </div>

        {/* Phone Number */}
        <div className="space-y-2">
          <Label htmlFor="emergency-phone" className="flex items-center gap-2">
            <Phone className="h-4 w-4" />
            Phone Number
          </Label>
          <Input
            id="emergency-phone"
            type="tel"
            placeholder="(555) 123-4567"
            value={formData.emergencyContactPhone}
            onChange={(e) => onUpdate({ emergencyContactPhone: e.target.value })}
            className={errors.emergencyContactPhone ? "border-red-500" : ""}
            data-testid="input-emergency-contact-phone"
          />
          {errors.emergencyContactPhone && (
            <p className="text-sm text-red-600">{errors.emergencyContactPhone}</p>
          )}
        </div>

        {/* Email Address */}
        <div className="space-y-2">
          <Label htmlFor="emergency-email" className="flex items-center gap-2">
            <Mail className="h-4 w-4" />
            Email Address
          </Label>
          <Input
            id="emergency-email"
            type="email"
            placeholder="emergency-contact@example.com"
            value={formData.emergencyContactEmail}
            onChange={(e) => onUpdate({ emergencyContactEmail: e.target.value })}
            className={errors.emergencyContactEmail ? "border-red-500" : ""}
            data-testid="input-emergency-contact-email"
          />
          {errors.emergencyContactEmail && (
            <p className="text-sm text-red-600">{errors.emergencyContactEmail}</p>
          )}
        </div>

        {/* Relationship */}
        <div className="space-y-2">
          <Label htmlFor="emergency-relationship" className="flex items-center gap-2">
            <Heart className="h-4 w-4" />
            Relationship
          </Label>
          <Select
            value={formData.emergencyContactRelationship}
            onValueChange={(value) => onUpdate({ emergencyContactRelationship: value })}
          >
            <SelectTrigger 
              className={errors.emergencyContactRelationship ? "border-red-500" : ""}
              data-testid="select-emergency-contact-relationship"
            >
              <SelectValue placeholder="Select relationship" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="parent">Parent</SelectItem>
              <SelectItem value="spouse">Spouse/Partner</SelectItem>
              <SelectItem value="sibling">Sibling</SelectItem>
              <SelectItem value="child">Adult Child</SelectItem>
              <SelectItem value="friend">Close Friend</SelectItem>
              <SelectItem value="relative">Other Relative</SelectItem>
              <SelectItem value="guardian">Guardian</SelectItem>
              <SelectItem value="caregiver">Caregiver</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
          {errors.emergencyContactRelationship && (
            <p className="text-sm text-red-600">{errors.emergencyContactRelationship}</p>
          )}
        </div>

        {/* Consent Checkbox */}
        <div className="space-y-3">
          <div className="flex items-start space-x-3">
            <Checkbox
              id="emergency-consent"
              checked={formData.emergencyContactConsent}
              onCheckedChange={(checked) => onUpdate({ emergencyContactConsent: checked as boolean })}
              className={errors.emergencyContactConsent ? "border-red-500" : ""}
              data-testid="checkbox-emergency-contact-consent"
            />
            <div className="grid gap-1.5 leading-none">
              <label
                htmlFor="emergency-consent"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Emergency Contact Authorization
              </label>
              <p className="text-xs text-gray-500">
                I authorize NeuroBridge to contact this person during a mental health crisis or emergency. 
                This contact will be notified immediately if our system detects signs of self-harm or suicidal ideation.
              </p>
            </div>
          </div>
          {errors.emergencyContactConsent && (
            <p className="text-sm text-red-600">{errors.emergencyContactConsent}</p>
          )}
        </div>

        {/* Important Notice */}
        <Alert className="border-orange-300 bg-orange-50">
          <AlertTriangle className="h-4 w-4 text-orange-600" />
          <AlertDescription>
            <div className="text-orange-800">
              <strong>Crisis Response Protocol:</strong> In a mental health emergency, we will:
              <ul className="mt-2 space-y-1 text-sm">
                <li>• Contact 988 Crisis Line immediately</li>
                <li>• Send email and phone alerts to your emergency contact</li>
                <li>• Notify our clinical team for follow-up care</li>
                <li>• Document the incident for your safety records</li>
              </ul>
            </div>
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}