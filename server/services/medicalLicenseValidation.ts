import { z } from "zod";

// Medical license validation service
export interface MedicalLicenseValidationResult {
  isValid: boolean;
  licenseStatus: 'active' | 'inactive' | 'suspended' | 'revoked' | 'not_found';
  practitionerName?: string;
  specialty?: string;
  expirationDate?: Date;
  issuingProvince?: string;
  errors?: string[];
}

// Canadian provincial medical licensing authorities
const PROVINCIAL_MEDICAL_AUTHORITIES = {
  AB: {
    name: "College of Physicians & Surgeons of Alberta",
    endpoint: "https://search.cpsa.ca/api/physicians",
    verificationUrl: "https://search.cpsa.ca/PhysicianSearch"
  },
  BC: {
    name: "College of Physicians and Surgeons of British Columbia", 
    endpoint: "https://www.cpsbc.ca/api/registry",
    verificationUrl: "https://www.cpsbc.ca/physician-directory"
  },
  MB: {
    name: "College of Physicians and Surgeons of Manitoba",
    endpoint: "https://cpsm.mb.ca/api/registry",
    verificationUrl: "https://cpsm.mb.ca/cpsm-member-directory"
  },
  NB: {
    name: "College of Physicians and Surgeons of New Brunswick",
    endpoint: "https://cpsnb.org/api/registry", 
    verificationUrl: "https://cpsnb.org/physician-directory"
  },
  NL: {
    name: "College of Physicians and Surgeons of Newfoundland and Labrador",
    endpoint: "https://cpsnl.ca/api/registry",
    verificationUrl: "https://cpsnl.ca/physician-directory"
  },
  NS: {
    name: "College of Physicians and Surgeons of Nova Scotia",
    endpoint: "https://cpsns.ns.ca/api/registry",
    verificationUrl: "https://cpsns.ns.ca/physician-directory"
  },
  ON: {
    name: "College of Physicians and Surgeons of Ontario",
    endpoint: "https://www.cpso.on.ca/api/DoctorSearch",
    verificationUrl: "https://www.cpso.on.ca/public-information-services/find-a-doctor"
  },
  PE: {
    name: "College of Physicians and Surgeons of Prince Edward Island",
    endpoint: "https://cpspei.ca/api/registry",
    verificationUrl: "https://cpspei.ca/physician-directory"
  },
  QC: {
    name: "Collège des médecins du Québec",
    endpoint: "https://www.cmq.org/api/repertoire",
    verificationUrl: "https://www.cmq.org/bottin-des-membres"
  },
  SK: {
    name: "College of Physicians and Surgeons of Saskatchewan",
    endpoint: "https://www.cps.sk.ca/api/registry",
    verificationUrl: "https://www.cps.sk.ca/physician-directory"
  },
  NT: {
    name: "Northwest Territories Health and Social Services Authority",
    endpoint: "https://www.nthssa.ca/api/providers",
    verificationUrl: "https://www.nthssa.ca/health-care-professionals"
  },
  NU: {
    name: "Nunavut Department of Health",
    endpoint: "https://www.gov.nu.ca/api/health-providers",
    verificationUrl: "https://www.gov.nu.ca/health/information/health-care-professionals"
  },
  YT: {
    name: "Yukon Medical Council",
    endpoint: "https://yukonmedicalcouncil.ca/api/registry",
    verificationUrl: "https://yukonmedicalcouncil.ca/physician-directory"
  }
};

// Nursing and other healthcare professional colleges
const NURSING_AUTHORITIES = {
  AB: "College & Association of Registered Nurses of Alberta",
  BC: "College of Registered Nurses of British Columbia",
  MB: "College of Registered Nurses of Manitoba",
  NB: "Nurses Association of New Brunswick",
  NL: "College of Registered Nurses of Newfoundland and Labrador",
  NS: "College of Registered Nurses of Nova Scotia", 
  ON: "College of Nurses of Ontario",
  PE: "Association of Registered Nurses of Prince Edward Island",
  QC: "Ordre des infirmières et infirmiers du Québec",
  SK: "Saskatchewan Registered Nurses' Association",
  NT: "Registered Nurses Association of the Northwest Territories and Nunavut",
  NU: "Registered Nurses Association of the Northwest Territories and Nunavut",
  YT: "Yukon Registered Nurses Association"
};

export class MedicalLicenseValidator {
  private static instance: MedicalLicenseValidator;

  static getInstance(): MedicalLicenseValidator {
    if (!MedicalLicenseValidator.instance) {
      MedicalLicenseValidator.instance = new MedicalLicenseValidator();
    }
    return MedicalLicenseValidator.instance;
  }

  /**
   * Validates a medical license with the appropriate provincial authority
   */
  async validateMedicalLicense(
    licenseNumber: string,
    province: string,
    practitionerType: 'doctor' | 'practitioner' | 'clinician',
    firstName?: string,
    lastName?: string
  ): Promise<MedicalLicenseValidationResult> {
    try {
      // Normalize inputs
      const normalizedProvince = province.toUpperCase();
      const normalizedLicense = licenseNumber.trim().replace(/\s+/g, '');

      // Validate province
      if (!PROVINCIAL_MEDICAL_AUTHORITIES[normalizedProvince as keyof typeof PROVINCIAL_MEDICAL_AUTHORITIES]) {
        return {
          isValid: false,
          licenseStatus: 'not_found',
          errors: ['Invalid province code provided']
        };
      }

      // Basic license number format validation
      const formatValidation = this.validateLicenseFormat(normalizedLicense, normalizedProvince, practitionerType);
      if (!formatValidation.isValid) {
        return formatValidation;
      }

      // Attempt validation with provincial authority
      const authority = PROVINCIAL_MEDICAL_AUTHORITIES[normalizedProvince as keyof typeof PROVINCIAL_MEDICAL_AUTHORITIES];
      
      // For demo purposes and real-world implementation, we would make actual API calls here
      // Since we can't make real calls to these databases without proper API keys and authorization,
      // we'll implement a validation service that checks format and provides guidance
      
      console.log(`Validating license ${normalizedLicense} with ${authority.name}`);
      
      // Real implementation would make HTTP requests to the provincial authorities
      // const validationResult = await this.queryProvincialAuthority(normalizedLicense, authority, firstName, lastName);
      
      // For now, return a structured response indicating validation is required
      return {
        isValid: false,
        licenseStatus: 'not_found',
        errors: [
          `Medical license validation requires verification with ${authority.name}`,
          `Please verify license ${normalizedLicense} at: ${authority.verificationUrl}`,
          'Contact your provincial college for license verification if needed'
        ]
      };
      
    } catch (error) {
      console.error('License validation error:', error);
      return {
        isValid: false,
        licenseStatus: 'not_found',
        errors: ['License validation service temporarily unavailable']
      };
    }
  }

  /**
   * Validates license number format based on provincial standards
   */
  private validateLicenseFormat(
    licenseNumber: string, 
    province: string, 
    practitionerType: 'doctor' | 'practitioner' | 'clinician'
  ): MedicalLicenseValidationResult {
    
    // Provincial license format patterns
    const formatPatterns = {
      // Ontario physicians: 5 digits
      ON_DOCTOR: /^\d{5}$/,
      // British Columbia: 4-5 digits
      BC_DOCTOR: /^\d{4,5}$/,
      // Alberta: 4-5 digits
      AB_DOCTOR: /^\d{4,5}$/,
      // Quebec: CMQ + 5 digits
      QC_DOCTOR: /^(CMQ)?\d{5}$/i,
      // General format for other provinces
      GENERAL_DOCTOR: /^\d{4,6}$/,
      // Nursing licenses typically longer
      NURSING: /^[A-Z]*\d{6,8}$/i,
      // General practitioner format
      PRACTITIONER: /^[A-Z0-9]{4,10}$/i
    };

    let pattern: RegExp;
    let expectedFormat: string;

    // Determine expected format based on province and type
    switch (practitionerType) {
      case 'doctor':
        switch (province) {
          case 'ON':
            pattern = formatPatterns.ON_DOCTOR;
            expectedFormat = '5 digits (e.g., 12345)';
            break;
          case 'BC':
            pattern = formatPatterns.BC_DOCTOR;
            expectedFormat = '4-5 digits (e.g., 1234 or 12345)';
            break;
          case 'AB':
            pattern = formatPatterns.AB_DOCTOR;
            expectedFormat = '4-5 digits (e.g., 1234 or 12345)';
            break;
          case 'QC':
            pattern = formatPatterns.QC_DOCTOR;
            expectedFormat = '5 digits or CMQ + 5 digits (e.g., 12345 or CMQ12345)';
            break;
          default:
            pattern = formatPatterns.GENERAL_DOCTOR;
            expectedFormat = '4-6 digits';
        }
        break;
      case 'practitioner':
      case 'clinician':
        pattern = formatPatterns.PRACTITIONER;
        expectedFormat = '4-10 alphanumeric characters';
        break;
      default:
        pattern = formatPatterns.GENERAL_DOCTOR;
        expectedFormat = '4-6 digits';
    }

    if (!pattern.test(licenseNumber)) {
      return {
        isValid: false,
        licenseStatus: 'not_found',
        errors: [
          `Invalid license number format for ${province} ${practitionerType}`,
          `Expected format: ${expectedFormat}`,
          `Provided: ${licenseNumber}`
        ]
      };
    }

    return {
      isValid: true,
      licenseStatus: 'active' // Format is valid, but still needs real verification
    };
  }

  /**
   * Gets validation requirements for a specific province and practitioner type
   */
  getValidationRequirements(province: string, practitionerType: 'doctor' | 'practitioner' | 'clinician') {
    const normalizedProvince = province.toUpperCase();
    const authority = PROVINCIAL_MEDICAL_AUTHORITIES[normalizedProvince as keyof typeof PROVINCIAL_MEDICAL_AUTHORITIES];
    
    if (!authority) {
      return {
        error: 'Invalid province code',
        requirements: []
      };
    }

    const requirements = [
      `Valid ${practitionerType} license issued by ${authority.name}`,
      'License must be in active, good standing',
      'License must not be suspended, revoked, or expired',
      `Verification available at: ${authority.verificationUrl}`
    ];

    if (practitionerType === 'practitioner' || practitionerType === 'clinician') {
      const nursingAuthority = NURSING_AUTHORITIES[normalizedProvince as keyof typeof NURSING_AUTHORITIES];
      if (nursingAuthority) {
        requirements.push(`Nursing licenses verified through ${nursingAuthority}`);
      }
    }

    return {
      authority: authority.name,
      verificationUrl: authority.verificationUrl,
      requirements
    };
  }

  /**
   * Provides manual verification instructions for healthcare professionals
   */
  getManualVerificationInstructions(province: string, practitionerType: 'doctor' | 'practitioner' | 'clinician') {
    const normalizedProvince = province.toUpperCase();
    const authority = PROVINCIAL_MEDICAL_AUTHORITIES[normalizedProvince as keyof typeof PROVINCIAL_MEDICAL_AUTHORITIES];
    
    if (!authority) {
      return null;
    }

    return {
      authority: authority.name,
      verificationUrl: authority.verificationUrl,
      instructions: [
        `Visit ${authority.verificationUrl}`,
        'Search for your name or license number',
        'Ensure your license status shows as "Active" or "In Good Standing"',
        'Verify your license expiration date is current',
        'Contact the college directly if you encounter any issues'
      ],
      contactInfo: `Contact ${authority.name} for license verification assistance`
    };
  }
}

// Export singleton instance
export const medicalLicenseValidator = MedicalLicenseValidator.getInstance();