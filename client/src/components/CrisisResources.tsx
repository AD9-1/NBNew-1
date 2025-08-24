import React, { useState } from 'react';

export interface CrisisResource {
  name: string;
  phone: string;
  text?: string;
  website: string;
  description: string;
  availability: string;
  languages: string[];
  region: string;
}

export const CRISIS_RESOURCES: CrisisResource[] = [
  // International
  {
    name: 'International Association for Suicide Prevention',
    phone: '+1-703-391-3100',
    website: 'https://www.iasp.info/resources/Crisis_Centres/',
    description: 'Global directory of crisis centers and suicide prevention resources',
    availability: '24/7 (varies by location)',
    languages: ['Multiple languages'],
    region: 'Global'
  },

  // United States
  {
    name: '988 Suicide & Crisis Lifeline',
    phone: '988',
    text: '988',
    website: 'https://988lifeline.org/',
    description: 'Free and confidential emotional support for people in suicidal crisis or emotional distress',
    availability: '24/7',
    languages: ['English', 'Spanish'],
    region: 'United States'
  },
  {
    name: 'Crisis Text Line',
    phone: '',
    text: 'HOME to 741741',
    website: 'https://www.crisistextline.org/',
    description: 'Free, 24/7 support for those in crisis via text messaging',
    availability: '24/7',
    languages: ['English', 'Spanish'],
    region: 'United States'
  },
  {
    name: 'Veterans Crisis Line',
    phone: '1-800-273-8255 (Press 1)',
    text: '838255',
    website: 'https://www.veteranscrisisline.net/',
    description: 'Specialized support for veterans and their families',
    availability: '24/7',
    languages: ['English', 'Spanish'],
    region: 'United States'
  },
  {
    name: 'SAMHSA National Helpline',
    phone: '1-800-662-4357',
    website: 'https://www.samhsa.gov/find-help/national-helpline',
    description: 'Treatment referral and information service for mental and substance use disorders',
    availability: '24/7',
    languages: ['English', 'Spanish'],
    region: 'United States'
  },

  // Canada
  {
    name: 'Talk Suicide Canada',
    phone: '1-833-456-4566',
    text: '45645',
    website: 'https://talksuicide.ca/',
    description: 'National suicide prevention service providing support in English and French',
    availability: '24/7',
    languages: ['English', 'French'],
    region: 'Canada'
  },
  {
    name: 'Kids Help Phone',
    phone: '1-800-668-6868',
    text: 'CONNECT to 686868',
    website: 'https://kidshelpphone.ca/',
    description: 'Professional counseling and support for young people',
    availability: '24/7',
    languages: ['English', 'French'],
    region: 'Canada'
  },
  {
    name: 'Canada Suicide Prevention Service',
    phone: '1-833-456-4566',
    text: '45645',
    website: 'https://www.crisisservicescanada.ca/',
    description: 'Pan-Canadian network of distress, crisis and suicide prevention line services',
    availability: '24/7',
    languages: ['English', 'French'],
    region: 'Canada'
  },

  // Quebec Specific
  {
    name: 'Association québécoise de prévention du suicide',
    phone: '1-866-APPELLE (1-866-277-3553)',
    website: 'https://aqps.info/',
    description: 'Quebec suicide prevention association with province-wide support',
    availability: '24/7',
    languages: ['French', 'English'],
    region: 'Quebec, Canada'
  },

  // UK
  {
    name: 'Samaritans',
    phone: '116 123',
    website: 'https://www.samaritans.org/',
    description: 'Emotional support for anyone in emotional distress, struggling to cope, or at risk of suicide',
    availability: '24/7',
    languages: ['English', 'Welsh', 'Irish'],
    region: 'United Kingdom & Ireland'
  },

  // Australia
  {
    name: 'Lifeline Australia',
    phone: '13 11 14',
    text: '0477 13 11 14',
    website: 'https://www.lifeline.org.au/',
    description: 'Crisis support and suicide prevention service',
    availability: '24/7',
    languages: ['English'],
    region: 'Australia'
  },

  // Indigenous Communities
  {
    name: 'National Indian Health Board Crisis Line',
    phone: '1-800-273-8255',
    website: 'https://www.nihb.org/',
    description: 'Culturally appropriate crisis support for Indigenous communities',
    availability: '24/7',
    languages: ['English', 'Native languages'],
    region: 'United States (Native American)'
  },
  {
    name: 'First Nations and Inuit Hope for Wellness Help Line',
    phone: '1-855-242-3310',
    website: 'https://www.hopeforwellness.ca/',
    description: 'Culturally sensitive support for Indigenous peoples in Canada',
    availability: '24/7',
    languages: ['English', 'French', 'Cree', 'Ojibwe', 'Inuktitut'],
    region: 'Canada (Indigenous)'
  }
];

export function CrisisResources({ embedded = false }: { embedded?: boolean }) {
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const regions = ['All', 'Global', 'United States', 'Canada', 'Quebec, Canada', 'United Kingdom & Ireland', 'Australia'];

  const filteredResources = CRISIS_RESOURCES.filter(resource => {
    const matchesRegion = selectedRegion === 'All' || resource.region === selectedRegion;
    const matchesSearch = searchTerm === '' || 
      resource.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resource.languages.some(lang => lang.toLowerCase().includes(searchTerm.toLowerCase()));
    
    return matchesRegion && matchesSearch;
  });

  const handleCall = (phone: string, name: string) => {
    if (phone) {
      window.location.href = `tel:${phone}`;
      
      // Log crisis intervention
      fetch('/api/crisis/intervention', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resource: name,
          action: 'phone_call',
          timestamp: new Date().toISOString()
        })
      }).catch(console.error);
    }
  };

  const handleText = (textNumber: string, name: string) => {
    if (textNumber) {
      window.location.href = `sms:${textNumber}`;
      
      // Log crisis intervention
      fetch('/api/crisis/intervention', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resource: name,
          action: 'text_message',
          timestamp: new Date().toISOString()
        })
      }).catch(console.error);
    }
  };

  const CrisisResourceCard = ({ resource }: { resource: CrisisResource }) => (
    <div className="bg-white border border-red-200 rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">{resource.name}</h3>
          <p className="text-sm text-gray-600 mb-2">{resource.description}</p>
          <div className="flex flex-wrap gap-2 mb-3">
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              {resource.region}
            </span>
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
              {resource.availability}
            </span>
          </div>
          <div className="text-xs text-gray-500 mb-4">
            <strong>Languages:</strong> {resource.languages.join(', ')}
          </div>
        </div>
      </div>
      
      <div className="flex flex-wrap gap-2 mb-4">
        {resource.phone && (
          <button
            onClick={() => handleCall(resource.phone, resource.name)}
            className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium text-sm"
            data-testid={`call-${resource.name}`}
            aria-label={`Call ${resource.name} at ${resource.phone}`}
          >
            📞 Call {resource.phone}
          </button>
        )}
        
        {resource.text && (
          <button
            onClick={() => handleText(resource.text, resource.name)}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
            data-testid={`text-${resource.name}`}
            aria-label={`Text ${resource.name} at ${resource.text}`}
          >
            💬 Text {resource.text}
          </button>
        )}
        
        <a
          href={resource.website}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium text-sm"
          data-testid={`website-${resource.name}`}
          aria-label={`Visit ${resource.name} website`}
        >
          🌐 Visit Website
        </a>
      </div>
    </div>
  );

  if (embedded) {
    return (
      <div className="space-y-4">
        <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <span className="text-red-400 text-xl">⚠️</span>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">
                <strong>If you're in immediate danger or having thoughts of self-harm, please reach out for help immediately.</strong>
              </p>
            </div>
          </div>
        </div>
        
        {filteredResources.slice(0, 3).map((resource, index) => (
          <CrisisResourceCard key={index} resource={resource} />
        ))}
        
        <div className="text-center">
          <button
            onClick={() => window.showCrisisResources()}
            className="text-blue-600 hover:text-blue-800 underline font-medium"
          >
            View All Crisis Resources
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-8" role="main" aria-labelledby="crisis-resources-title">
      <header className="text-center mb-8">
        <h1 id="crisis-resources-title" className="text-3xl font-bold text-gray-900 mb-4">Crisis Support Resources</h1>
        
        <div className="bg-red-50 border-l-4 border-red-400 p-6 mb-6 text-left">
          <div className="flex">
            <div className="flex-shrink-0">
              <span className="text-red-400 text-2xl">⚠️</span>
            </div>
            <div className="ml-3">
              <h2 className="text-lg font-medium text-red-800">Immediate Help Available</h2>
              <p className="mt-2 text-sm text-red-700">
                <strong>If you're in immediate danger, call your local emergency number (911, 112, etc.).</strong>
              </p>
              <p className="mt-1 text-sm text-red-700">
                If you're having thoughts of self-harm or suicide, please reach out to one of these resources immediately. They provide free, confidential support 24/7.
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="mb-8 space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label htmlFor="region-select" className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Region
            </label>
            <select
              id="region-select"
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
              aria-label="Filter crisis resources by region"
            >
              {regions.map(region => (
                <option key={region} value={region}>{region}</option>
              ))}
            </select>
          </div>
          
          <div className="flex-1">
            <label htmlFor="search-input" className="block text-sm font-medium text-gray-700 mb-2">
              Search Resources
            </label>
            <input
              id="search-input"
              type="text"
              placeholder="Search by name, description, or language..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
              aria-label="Search crisis resources"
            />
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-1">
        {filteredResources.length > 0 ? (
          filteredResources.map((resource, index) => (
            <CrisisResourceCard key={index} resource={resource} />
          ))
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-600">No resources found matching your criteria.</p>
            <button
              onClick={() => {
                setSelectedRegion('All');
                setSearchTerm('');
              }}
              className="mt-4 text-blue-600 hover:text-blue-800 underline"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      <footer className="mt-12 bg-gray-50 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Additional Support</h2>
        <div className="grid md:grid-cols-3 gap-4 text-sm">
          <div>
            <h3 className="font-medium text-gray-800 mb-2">Mental Health Apps</h3>
            <ul className="space-y-1 text-gray-600">
              <li>• Crisis Text Line (Free)</li>
              <li>• What's Up (Free)</li>
              <li>• MindShift (Free)</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium text-gray-800 mb-2">Online Chat Support</h3>
            <ul className="space-y-1 text-gray-600">
              <li>• Crisis Chat (7cupsoftea.com)</li>
              <li>• IMAlive.org</li>
              <li>• Supportiv.com</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium text-gray-800 mb-2">Professional Help</h3>
            <ul className="space-y-1 text-gray-600">
              <li>• Find a therapist near you</li>
              <li>• Employee assistance programs</li>
              <li>• Community health centers</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-6 pt-4 border-t border-gray-200 text-xs text-gray-500">
          <p>
            <strong>Disclaimer:</strong> NeuroBridge is a wellness support platform and does not provide emergency services. 
            For immediate medical emergencies, call your local emergency number. These resources are provided for informational 
            purposes and NeuroBridge is not responsible for the availability or quality of third-party services.
          </p>
        </div>
      </footer>
    </div>
  );
}