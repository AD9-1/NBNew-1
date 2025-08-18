export interface MentalHealthResource {
  name: string;
  phone: string;
  website?: string;
  description: string;
  hours?: string;
  type: 'crisis' | 'support' | 'healthcare' | 'community';
}

export interface ProvincialResources {
  province: string;
  code: string;
  crisisLines: MentalHealthResource[];
  healthServices: MentalHealthResource[];
  communitySupport: MentalHealthResource[];
}

export const PROVINCIAL_RESOURCES: Record<string, ProvincialResources> = {
  'AB': {
    province: 'Alberta',
    code: 'AB',
    crisisLines: [
      {
        name: 'Alberta Mental Health Help Line',
        phone: '1-877-303-2642',
        website: 'https://www.albertahealthservices.ca/amh/page16759.aspx',
        description: '24/7 mental health crisis support',
        hours: '24/7',
        type: 'crisis'
      },
      {
        name: 'Kids Help Phone',
        phone: '1-800-668-6868',
        website: 'https://kidshelpphone.ca',
        description: 'Support for children and youth',
        hours: '24/7',
        type: 'crisis'
      }
    ],
    healthServices: [
      {
        name: 'Alberta Health Services Mental Health',
        phone: '811',
        website: 'https://www.albertahealthservices.ca/amh/amh.aspx',
        description: 'Provincial mental health services',
        hours: '24/7',
        type: 'healthcare'
      }
    ],
    communitySupport: [
      {
        name: 'Canadian Mental Health Association Alberta',
        phone: '1-403-297-1700',
        website: 'https://cmha.ca/alberta',
        description: 'Community mental health programs and support',
        type: 'community'
      }
    ]
  },
  'BC': {
    province: 'British Columbia',
    code: 'BC',
    crisisLines: [
      {
        name: 'BC Mental Health Support Line',
        phone: '310-6789',
        website: 'https://www2.gov.bc.ca/gov/content/mental-health-support-in-bc',
        description: '24/7 crisis support and information',
        hours: '24/7',
        type: 'crisis'
      },
      {
        name: 'Crisis Intervention & Suicide Prevention',
        phone: '1-800-784-2433',
        description: 'Crisis intervention and suicide prevention',
        hours: '24/7',
        type: 'crisis'
      }
    ],
    healthServices: [
      {
        name: 'HealthLink BC',
        phone: '811',
        website: 'https://www.healthlinkbc.ca',
        description: 'Health information and services',
        hours: '24/7',
        type: 'healthcare'
      }
    ],
    communitySupport: [
      {
        name: 'Canadian Mental Health Association BC',
        phone: '1-604-688-3234',
        website: 'https://cmha.bc.ca',
        description: 'Community mental health support and advocacy',
        type: 'community'
      }
    ]
  },
  'ON': {
    province: 'Ontario',
    code: 'ON',
    crisisLines: [
      {
        name: 'ConnexOntario Mental Health Helpline',
        phone: '1-866-531-2600',
        website: 'https://www.connexontario.ca',
        description: '24/7 mental health crisis support',
        hours: '24/7',
        type: 'crisis'
      },
      {
        name: 'Good2Talk',
        phone: '1-866-925-5454',
        description: 'Post-secondary student helpline',
        hours: '24/7',
        type: 'crisis'
      }
    ],
    healthServices: [
      {
        name: 'Telehealth Ontario',
        phone: '1-866-797-0000',
        website: 'https://www.ontario.ca/page/get-medical-advice-telehealth-ontario',
        description: 'Free health advice from registered nurses',
        hours: '24/7',
        type: 'healthcare'
      }
    ],
    communitySupport: [
      {
        name: 'Canadian Mental Health Association Ontario',
        phone: '1-416-977-5580',
        website: 'https://ontario.cmha.ca',
        description: 'Provincial mental health advocacy and support',
        type: 'community'
      }
    ]
  },
  'QC': {
    province: 'Quebec',
    code: 'QC',
    crisisLines: [
      {
        name: 'Suicide Action Montreal',
        phone: '1-866-277-3553',
        website: 'https://suicideactionmontreal.org',
        description: '24/7 suicide prevention and crisis support',
        hours: '24/7',
        type: 'crisis'
      },
      {
        name: 'Tel-Aide',
        phone: '514-935-1101',
        description: 'Emotional support and crisis intervention',
        hours: '24/7',
        type: 'crisis'
      }
    ],
    healthServices: [
      {
        name: 'Info-Santé',
        phone: '811',
        website: 'https://www.quebec.ca/sante/conseils-et-prevention/info-sante-811',
        description: 'Health information and nursing advice',
        hours: '24/7',
        type: 'healthcare'
      }
    ],
    communitySupport: [
      {
        name: 'Association canadienne pour la santé mentale - Québec',
        phone: '1-514-849-3291',
        website: 'https://acsm-ca.qc.ca',
        description: 'Mental health advocacy and community programs',
        type: 'community'
      }
    ]
  },
  'NS': {
    province: 'Nova Scotia',
    code: 'NS',
    crisisLines: [
      {
        name: 'Nova Scotia Mental Health Crisis Line',
        phone: '1-888-429-8167',
        description: '24/7 mental health crisis support',
        hours: '24/7',
        type: 'crisis'
      }
    ],
    healthServices: [
      {
        name: 'Nova Scotia Health Authority',
        phone: '811',
        website: 'http://www.nshealth.ca/mental-health-and-addictions',
        description: 'Provincial health services and mental health support',
        hours: '24/7',
        type: 'healthcare'
      }
    ],
    communitySupport: [
      {
        name: 'Canadian Mental Health Association Nova Scotia',
        phone: '1-902-466-6600',
        website: 'https://novascotia.cmha.ca',
        description: 'Community mental health programs',
        type: 'community'
      }
    ]
  }
};

export const TERRITORIES_RESOURCES: Record<string, ProvincialResources> = {
  'NT': {
    province: 'Northwest Territories',
    code: 'NT',
    crisisLines: [
      {
        name: 'NWT Help Line',
        phone: '1-800-661-0844',
        description: '24/7 crisis support',
        hours: '24/7',
        type: 'crisis'
      }
    ],
    healthServices: [
      {
        name: 'NWT Health and Social Services',
        phone: '867-767-9120',
        website: 'https://www.hss.gov.nt.ca/en/services/mental-health-and-addictions',
        description: 'Territorial mental health services',
        type: 'healthcare'
      }
    ],
    communitySupport: []
  },
  'YT': {
    province: 'Yukon',
    code: 'YT',
    crisisLines: [
      {
        name: 'Yukon Mental Health Services',
        phone: '867-456-3838',
        description: 'Mental health crisis support',
        type: 'crisis'
      }
    ],
    healthServices: [
      {
        name: 'Yukon Health and Social Services',
        phone: '811',
        website: 'https://yukon.ca/en/health-and-wellness/mental-wellness',
        description: 'Territorial health services',
        hours: '24/7',
        type: 'healthcare'
      }
    ],
    communitySupport: []
  },
  'NU': {
    province: 'Nunavut',
    code: 'NU',
    crisisLines: [
      {
        name: 'Nunavut Kamatsiaqtut Help Line',
        phone: '1-800-265-3333',
        description: '24/7 crisis support in Inuktitut, English, and French',
        hours: '24/7',
        type: 'crisis'
      }
    ],
    healthServices: [
      {
        name: 'Nunavut Department of Health',
        phone: '867-975-5700',
        website: 'https://www.gov.nu.ca/health/information/mental-health',
        description: 'Territorial mental health services',
        type: 'healthcare'
      }
    ],
    communitySupport: []
  }
};

export function getProvincialResources(provinceCode: string): ProvincialResources | null {
  return PROVINCIAL_RESOURCES[provinceCode] || TERRITORIES_RESOURCES[provinceCode] || null;
}

export function getAllProvinces(): { code: string; name: string }[] {
  const provinces = Object.values(PROVINCIAL_RESOURCES).map(p => ({ code: p.code, name: p.province }));
  const territories = Object.values(TERRITORIES_RESOURCES).map(t => ({ code: t.code, name: t.province }));
  return [...provinces, ...territories].sort((a, b) => a.name.localeCompare(b.name));
}