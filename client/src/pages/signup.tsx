import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { AlertCircle, CheckCircle, ExternalLink } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useTranslation, SUPPORTED_LANGUAGES, type LanguageCode } from "@/lib/i18n";

const patientSignupSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Valid email is required"),
  role: z.literal("user"),
  province: z.string().min(2, "Province is required"),
  language: z.string().default("en"),
  emergencyContact: z.string().min(1, "Emergency contact name is required"),
  emergencyContactPhone: z.string().min(10, "Emergency contact phone is required"),
  emergencyContactEmail: z.string().email("Valid emergency contact email is required"),
  emergencyContactRelationship: z.string().min(1, "Relationship is required"),
  emergencyContactConsent: z.boolean().refine(val => val === true, "Emergency contact consent is required"),
  dataProcessingConsent: z.boolean().refine(val => val === true, "Data processing consent is required"),
  gdprConsent: z.boolean().refine(val => val === true, "GDPR consent is required"),
  quebecLaw25Consent: z.boolean().refine(val => val === true, "Quebec Law 25 consent is required"),
});

const clinicianSignupSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Valid email is required"),
  role: z.enum(["clinician", "doctor", "practitioner", "admin"]),
  licenseNumber: z.string().min(1, "License number is required for healthcare professionals"),
  province: z.string().min(2, "Province is required"),
  language: z.string().default("en"),
  dataProcessingConsent: z.boolean().refine(val => val === true, "Data processing consent is required"),
  gdprConsent: z.boolean().refine(val => val === true, "GDPR consent is required"),
  quebecLaw25Consent: z.boolean().refine(val => val === true, "Quebec Law 25 consent is required"),
});

type PatientSignupData = z.infer<typeof patientSignupSchema>;
type ClinicianSignupData = z.infer<typeof clinicianSignupSchema>;

const provinces = [
  { value: "AB", label: "Alberta" },
  { value: "BC", label: "British Columbia" },
  { value: "MB", label: "Manitoba" },
  { value: "NB", label: "New Brunswick" },
  { value: "NL", label: "Newfoundland and Labrador" },
  { value: "NS", label: "Nova Scotia" },
  { value: "ON", label: "Ontario" },
  { value: "PE", label: "Prince Edward Island" },
  { value: "QC", label: "Quebec" },
  { value: "SK", label: "Saskatchewan" },
  { value: "NT", label: "Northwest Territories" },
  { value: "NU", label: "Nunavut" },
  { value: "YT", label: "Yukon" },
];

const relationships = [
  "Spouse/Partner",
  "Parent",
  "Child",
  "Sibling",
  "Friend",
  "Other Family Member",
  "Guardian",
  "Other"
];

export default function Signup() {
  const [userType, setUserType] = useState<"patient" | "clinician">("patient");
  const [licenseValidation, setLicenseValidation] = useState<any>(null);
  const [showLicenseValidation, setShowLicenseValidation] = useState(false);
  const { toast } = useToast();
  const { t, currentLanguage, setLanguage, languages } = useTranslation();

  const isPatient = userType === "patient";
  const schema = isPatient ? patientSignupSchema : clinicianSignupSchema;

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      role: isPatient ? "user" : "clinician",
      licenseNumber: "",
      province: "",
      language: "en",
      emergencyContact: "",
      emergencyContactPhone: "",
      emergencyContactEmail: "",
      emergencyContactRelationship: "",
      emergencyContactConsent: false,
      dataProcessingConsent: false,
      gdprConsent: false,
      quebecLaw25Consent: false,
    }
  });

  // License validation mutation
  const licenseValidationMutation = useMutation({
    mutationFn: async (data: { licenseNumber: string; province: string; practitionerType: string; firstName: string; lastName: string }) => {
      const response = await fetch("/api/auth/validate-license", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "License validation failed");
      }
      return response.json();
    },
    onSuccess: (data) => {
      setLicenseValidation(data);
      toast({
        title: "License Validated",
        description: "Your medical license has been validated successfully.",
      });
    },
    onError: (error: any) => {
      // Handle validation errors and show manual verification instructions
      const errorData = error.response?.data || {};
      setLicenseValidation(errorData);
      
      if (errorData.manualVerification) {
        setShowLicenseValidation(true);
      }
      
      toast({
        title: "License Validation Required",
        description: errorData.message || "Please complete manual license verification.",
        variant: "destructive",
      });
    },
  });

  const signupMutation = useMutation({
    mutationFn: async (data: PatientSignupData | ClinicianSignupData) => {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Signup failed");
      }
      return response.json();
    },
    onSuccess: (data: any) => {
      if (data.requiresLicenseVerification) {
        toast({
          title: "Account Created - Verification Required",
          description: "Your account has been created but requires medical license verification before full access.",
        });
      } else {
        toast({
          title: "Account Created",
          description: "Your account has been created successfully. Please sign in to continue.",
        });
      }
      // Redirect to login
      window.location.href = "/api/login";
    },
    onError: (error: any) => {
      const errorData = error.response?.data || {};
      
      if (errorData.requiresManualReview) {
        setLicenseValidation(errorData);
        setShowLicenseValidation(true);
      }
      
      toast({
        title: "Signup Failed",
        description: errorData.message || "Failed to create account. Please try again.",
        variant: "destructive",
      });
    },
  });

  const validateLicense = () => {
    const formData = form.getValues();
    
    if (!formData.licenseNumber || !formData.province || !formData.firstName || !formData.lastName) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields before validating license.",
        variant: "destructive",
      });
      return;
    }

    licenseValidationMutation.mutate({
      licenseNumber: formData.licenseNumber,
      province: formData.province,
      practitionerType: formData.role,
      firstName: formData.firstName,
      lastName: formData.lastName,
    });
  };

  const onSubmit = (data: any) => {
    // For healthcare professionals, encourage license validation first
    if (!isPatient && !licenseValidation?.validation?.isValid) {
      toast({
        title: "License Validation Recommended", 
        description: "We recommend validating your license before creating your account.",
        variant: "destructive",
      });
    }
    
    signupMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-gray-900">
              {t('signup.title')}
            </CardTitle>
            <CardDescription>
              {t('signup.subtitle')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* User Type Selection */}
            <div className="space-y-4">
              <Label className="text-base font-semibold">I am a:</Label>
              <div className="grid grid-cols-2 gap-4">
                <Card 
                  className={`cursor-pointer transition-all ${userType === "patient" ? "ring-2 ring-blue-500 bg-blue-50" : "hover:bg-gray-50"}`}
                  onClick={() => setUserType("patient")}
                  data-testid="card-user-type-patient"
                >
                  <CardContent className="p-4 text-center">
                    <div className="text-lg font-semibold">{t('signup.patient')}</div>
                    <div className="text-sm text-gray-600">{t('signup.patient_description')}</div>
                  </CardContent>
                </Card>
                <Card 
                  className={`cursor-pointer transition-all ${userType === "clinician" ? "ring-2 ring-blue-500 bg-blue-50" : "hover:bg-gray-50"}`}
                  onClick={() => setUserType("clinician")}
                  data-testid="card-user-type-clinician"
                >
                  <CardContent className="p-4 text-center">
                    <div className="text-lg font-semibold">{t('signup.healthcare_professional')}</div>
                    <div className="text-sm text-gray-600">{t('signup.healthcare_description')}</div>
                  </CardContent>
                </Card>
              </div>
            </div>

            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">{t('signup.first_name')} *</Label>
                  <Input
                    id="firstName"
                    data-testid="input-first-name"
                    {...form.register("firstName")}
                    className={form.formState.errors.firstName ? "border-red-500" : ""}
                  />
                  {form.formState.errors.firstName && (
                    <p className="text-sm text-red-500">{form.formState.errors.firstName.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">{t('signup.last_name')} *</Label>
                  <Input
                    id="lastName"
                    data-testid="input-last-name"
                    {...form.register("lastName")}
                    className={form.formState.errors.lastName ? "border-red-500" : ""}
                  />
                  {form.formState.errors.lastName && (
                    <p className="text-sm text-red-500">{form.formState.errors.lastName.message}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">{t('signup.email')} *</Label>
                <Input
                  id="email"
                  type="email"
                  data-testid="input-email"
                  {...form.register("email")}
                  className={form.formState.errors.email ? "border-red-500" : ""}
                />
                {form.formState.errors.email && (
                  <p className="text-sm text-red-500">{form.formState.errors.email.message}</p>
                )}
              </div>

              {/* Professional Information for Clinicians */}
              {!isPatient && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="role">{t('signup.role')} *</Label>
                    <Select onValueChange={(value) => form.setValue("role", value as any)} defaultValue="clinician">
                      <SelectTrigger data-testid="select-role">
                        <SelectValue placeholder="Select your role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="doctor">{t('role.doctor')}</SelectItem>
                        <SelectItem value="practitioner">{t('role.practitioner')}</SelectItem>
                        <SelectItem value="clinician">{t('role.clinician')}</SelectItem>
                        <SelectItem value="admin">{t('role.admin')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="licenseNumber">{t('signup.license_number')} *</Label>
                    <div className="flex gap-2">
                      <Input
                        id="licenseNumber"
                        data-testid="input-license-number"
                        {...form.register("licenseNumber")}
                        placeholder="Enter your professional license number"
                        className={form.formState.errors.licenseNumber ? "border-red-500" : ""}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={validateLicense}
                        disabled={licenseValidationMutation.isPending}
                        data-testid="button-validate-license"
                      >
                        {licenseValidationMutation.isPending ? "Validating..." : t('signup.validate_license')}
                      </Button>
                    </div>
                    {form.formState.errors.licenseNumber && (
                      <p className="text-sm text-red-500">{form.formState.errors.licenseNumber.message}</p>
                    )}
                    
                    {/* License Validation Status */}
                    {licenseValidation?.validation && (
                      <Alert className={licenseValidation.validation.isValid ? "border-green-500 bg-green-50" : "border-yellow-500 bg-yellow-50"}>
                        <div className="flex items-center gap-2">
                          {licenseValidation.validation.isValid ? (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          ) : (
                            <AlertCircle className="h-4 w-4 text-yellow-600" />
                          )}
                          <AlertDescription>
                            {licenseValidation.validation.isValid 
                              ? `License validated: ${licenseValidation.validation.licenseStatus}`
                              : `License validation required: ${licenseValidation.validation.licenseStatus}`
                            }
                          </AlertDescription>
                        </div>
                      </Alert>
                    )}
                  </div>
                </>
              )}

              {/* Location and Language */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="province">{t('signup.province')} *</Label>
                  <Select onValueChange={(value) => form.setValue("province", value)}>
                    <SelectTrigger data-testid="select-province">
                      <SelectValue placeholder="Select province" />
                    </SelectTrigger>
                    <SelectContent>
                      {provinces.map((province) => (
                        <SelectItem key={province.value} value={province.value}>
                          {province.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.province && (
                    <p className="text-sm text-red-500">{form.formState.errors.province.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="language">{t('signup.language')}</Label>
                  <Select 
                    onValueChange={(value) => {
                      form.setValue("language", value);
                      setLanguage(value as LanguageCode);
                    }} 
                    defaultValue={currentLanguage}
                  >
                    <SelectTrigger data-testid="select-preferred-language">
                      <SelectValue placeholder="Select language" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(languages).map(([code, lang]) => (
                        <SelectItem key={code} value={code}>
                          {lang.flag} {lang.nativeName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Emergency Contact Information (Patients Only) */}
              {isPatient && (
                <div className="space-y-4 p-4 bg-yellow-50 rounded-lg border">
                  <h3 className="font-semibold text-gray-900">{t('signup.emergency_contact')} *</h3>
                  <p className="text-sm text-gray-600">
                    {t('signup.emergency_contact_description')}
                  </p>

                  <div className="space-y-2">
                    <Label htmlFor="emergencyContact">{t('signup.emergency_contact_name')} *</Label>
                    <Input
                      id="emergencyContact"
                      data-testid="input-emergency-contact"
                      {...form.register("emergencyContact")}
                      className={form.formState.errors.emergencyContact ? "border-red-500" : ""}
                    />
                    {form.formState.errors.emergencyContact && (
                      <p className="text-sm text-red-500">{form.formState.errors.emergencyContact.message}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="emergencyContactPhone">{t('signup.emergency_contact_phone')} *</Label>
                      <Input
                        id="emergencyContactPhone"
                        data-testid="input-emergency-phone"
                        {...form.register("emergencyContactPhone")}
                        placeholder="(555) 123-4567"
                        className={form.formState.errors.emergencyContactPhone ? "border-red-500" : ""}
                      />
                      {form.formState.errors.emergencyContactPhone && (
                        <p className="text-sm text-red-500">{form.formState.errors.emergencyContactPhone.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="emergencyContactEmail">{t('signup.emergency_contact_email')} *</Label>
                      <Input
                        id="emergencyContactEmail"
                        type="email"
                        data-testid="input-emergency-email"
                        {...form.register("emergencyContactEmail")}
                        className={form.formState.errors.emergencyContactEmail ? "border-red-500" : ""}
                      />
                      {form.formState.errors.emergencyContactEmail && (
                        <p className="text-sm text-red-500">{form.formState.errors.emergencyContactEmail.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="emergencyContactRelationship">{t('signup.emergency_contact_relationship')} *</Label>
                    <Select onValueChange={(value) => form.setValue("emergencyContactRelationship", value)}>
                      <SelectTrigger data-testid="select-emergency-relationship">
                        <SelectValue placeholder="Select relationship" />
                      </SelectTrigger>
                      <SelectContent>
                        {relationships.map((relationship) => (
                          <SelectItem key={relationship} value={relationship}>
                            {relationship}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {form.formState.errors.emergencyContactRelationship && (
                      <p className="text-sm text-red-500">{form.formState.errors.emergencyContactRelationship.message}</p>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="emergencyContactConsent"
                      data-testid="checkbox-emergency-consent"
                      checked={form.watch("emergencyContactConsent")}
                      onCheckedChange={(checked) => form.setValue("emergencyContactConsent", !!checked)}
                    />
                    <Label htmlFor="emergencyContactConsent" className="text-sm">
                      I authorize NeuroBridge to contact my emergency contact in case of crisis or emergency situations *
                    </Label>
                  </div>
                  {form.formState.errors.emergencyContactConsent && (
                    <p className="text-sm text-red-500">{form.formState.errors.emergencyContactConsent.message}</p>
                  )}
                </div>
              )}

              {/* Privacy Consents */}
              <div className="space-y-4 p-4 bg-blue-50 rounded-lg border">
                <h3 className="font-semibold text-gray-900">{t('signup.privacy_consent')} *</h3>
                
                <div className="space-y-3">
                  <div className="flex items-start space-x-2">
                    <Checkbox
                      id="dataProcessingConsent"
                      data-testid="checkbox-data-processing"
                      checked={form.watch("dataProcessingConsent")}
                      onCheckedChange={(checked) => form.setValue("dataProcessingConsent", !!checked)}
                    />
                    <Label htmlFor="dataProcessingConsent" className="text-sm">
                      I consent to the processing of my personal data for mental health support services
                    </Label>
                  </div>

                  <div className="flex items-start space-x-2">
                    <Checkbox
                      id="gdprConsent"
                      data-testid="checkbox-gdpr"
                      checked={form.watch("gdprConsent")}
                      onCheckedChange={(checked) => form.setValue("gdprConsent", !!checked)}
                    />
                    <Label htmlFor="gdprConsent" className="text-sm">
                      I acknowledge and consent to GDPR data protection regulations
                    </Label>
                  </div>

                  <div className="flex items-start space-x-2">
                    <Checkbox
                      id="quebecLaw25Consent"
                      data-testid="checkbox-quebec-law25"
                      checked={form.watch("quebecLaw25Consent")}
                      onCheckedChange={(checked) => form.setValue("quebecLaw25Consent", !!checked)}
                    />
                    <Label htmlFor="quebecLaw25Consent" className="text-sm">
                      I acknowledge and consent to Quebec Law 25 privacy protection requirements
                    </Label>
                  </div>
                </div>

                <div className="text-xs text-gray-600">
                  Your data is encrypted and protected according to healthcare privacy standards. 
                  You can withdraw consent at any time through your account settings.
                </div>
              </div>

              {/* License Validation Instructions */}
              {showLicenseValidation && licenseValidation?.manualVerification && (
                <Alert className="border-blue-500 bg-blue-50">
                  <AlertCircle className="h-4 w-4 text-blue-600" />
                  <AlertDescription>
                    <div className="space-y-2">
                      <p className="font-semibold">Manual License Verification Required</p>
                      <p className="text-sm">
                        Please verify your license with {licenseValidation.manualVerification.authority}:
                      </p>
                      <div className="space-y-1 text-sm">
                        {licenseValidation.manualVerification.instructions.map((instruction: string, index: number) => (
                          <p key={index}>• {instruction}</p>
                        ))}
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <a
                          href={licenseValidation.manualVerification.verificationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-blue-600 hover:underline"
                          data-testid="link-license-verification"
                        >
                          <ExternalLink className="h-3 w-3" />
                          Verify License Online
                        </a>
                      </div>
                    </div>
                  </AlertDescription>
                </Alert>
              )}

              <Button 
                type="submit" 
                className="w-full" 
                disabled={signupMutation.isPending}
                data-testid="button-create-account"
              >
                {signupMutation.isPending ? "Creating Account..." : t('signup.create_account')}
              </Button>
            </form>

            <div className="text-center text-sm text-gray-600">
              {t('signup.already_have_account')}{" "}
              <a href="/api/login" className="text-blue-600 hover:underline" data-testid="link-sign-in">
                {t('landing.sign_in')}
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}