import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
import { getProvincialResources, getAllProvinces, type MentalHealthResource } from "@/lib/provincialResources";

export default function CrisisResources() {
  const { user } = useAuth();
  const [selectedProvince, setSelectedProvince] = useState<string>((user as any)?.province || 'ON');
  const [resources, setResources] = useState<any>(null);

  const provinces = getAllProvinces();

  useEffect(() => {
    const provincialResources = getProvincialResources(selectedProvince);
    setResources(provincialResources);
  }, [selectedProvince]);

  const getResourceTypeColor = (type: string) => {
    switch (type) {
      case 'crisis': return 'bg-red-100 text-red-800';
      case 'healthcare': return 'bg-blue-100 text-blue-800';
      case 'support': return 'bg-green-100 text-green-800';
      case 'community': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getResourceTypeIcon = (type: string) => {
    switch (type) {
      case 'crisis': return 'fas fa-exclamation-triangle text-red-600';
      case 'healthcare': return 'fas fa-hospital text-blue-600';
      case 'support': return 'fas fa-hands-helping text-green-600';
      case 'community': return 'fas fa-users text-purple-600';
      default: return 'fas fa-info-circle text-gray-600';
    }
  };

  const formatPhoneNumber = (phone: string) => {
    // Format phone number for better readability
    if (phone.length === 11 && phone.startsWith('1')) {
      return `1-${phone.slice(1, 4)}-${phone.slice(4, 7)}-${phone.slice(7)}`;
    }
    return phone;
  };

  const ResourceCard = ({ resource }: { resource: MentalHealthResource }) => (
    <Card className="mb-4">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center space-x-2">
            <i className={`${getResourceTypeIcon(resource.type)} text-lg`}></i>
            <span>{resource.name}</span>
          </CardTitle>
          <Badge className={getResourceTypeColor(resource.type)}>
            {resource.type}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-gray-600 mb-4">{resource.description}</p>
        
        <div className="space-y-3">
          <div className="flex items-center space-x-3">
            <i className="fas fa-phone text-green-600"></i>
            <div>
              <span className="font-medium text-lg">{formatPhoneNumber(resource.phone)}</span>
              {resource.hours && (
                <p className="text-sm text-gray-500">Available: {resource.hours}</p>
              )}
            </div>
            <Button
              size="sm"
              className="bg-green-600 hover:bg-green-700 text-white ml-auto"
              onClick={() => window.open(`tel:${resource.phone}`)}
              data-testid={`button-call-${resource.name.replace(/\s+/g, '-').toLowerCase()}`}
            >
              <i className="fas fa-phone mr-2"></i>
              Call Now
            </Button>
          </div>

          {resource.website && (
            <div className="flex items-center space-x-3">
              <i className="fas fa-globe text-blue-600"></i>
              <div className="flex-1">
                <a
                  href={resource.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 text-sm underline"
                >
                  Visit Website
                </a>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="p-6 min-h-full pb-20 md:pb-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Mental Health Resources</h1>
        <p className="text-gray-600">Provincial and territorial mental health support resources</p>
      </div>

      {/* Emergency Notice */}
      <Card className="mb-6 bg-red-50 border-red-200">
        <CardContent className="p-4">
          <div className="flex items-start space-x-3">
            <i className="fas fa-exclamation-triangle text-red-600 text-xl mt-1"></i>
            <div>
              <h3 className="font-semibold text-red-900 mb-2">Emergency Support</h3>
              <p className="text-red-800 text-sm mb-3">
                If you're in immediate crisis or having thoughts of self-harm, please contact emergency services immediately.
              </p>
              <div className="flex space-x-2">
                <Button 
                  size="sm" 
                  className="bg-red-600 hover:bg-red-700 text-white"
                  onClick={() => window.open('tel:911')}
                  data-testid="button-call-911"
                >
                  Call 911
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => window.open('tel:18334564566')}
                  data-testid="button-call-talk-suicide"
                >
                  Talk Suicide Canada: 1-833-456-4566
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Province Selector */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Select Your Province or Territory</CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={selectedProvince} onValueChange={setSelectedProvince}>
            <SelectTrigger data-testid="select-province">
              <SelectValue placeholder="Select your province or territory" />
            </SelectTrigger>
            <SelectContent>
              {provinces.map((province) => (
                <SelectItem key={province.code} value={province.code}>
                  {province.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {resources && (
        <>
          {/* Crisis Lines */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <i className="fas fa-exclamation-triangle text-red-600"></i>
                <span>Crisis Support Lines - {resources.province}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {resources.crisisLines.length > 0 ? (
                resources.crisisLines.map((resource: MentalHealthResource, index: number) => (
                  <ResourceCard key={index} resource={resource} />
                ))
              ) : (
                <p className="text-gray-500">No crisis lines available for this region. Please contact 911 or the national crisis line.</p>
              )}
            </CardContent>
          </Card>

          {/* Health Services */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <i className="fas fa-hospital text-blue-600"></i>
                <span>Provincial Health Services</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {resources.healthServices.length > 0 ? (
                resources.healthServices.map((resource: MentalHealthResource, index: number) => (
                  <ResourceCard key={index} resource={resource} />
                ))
              ) : (
                <p className="text-gray-500">No specific health services listed for this region.</p>
              )}
            </CardContent>
          </Card>

          {/* Community Support */}
          {resources.communitySupport.length > 0 && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <i className="fas fa-users text-purple-600"></i>
                  <span>Community Support Organizations</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {resources.communitySupport.map((resource: MentalHealthResource, index: number) => (
                  <ResourceCard key={index} resource={resource} />
                ))}
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* National Resources */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <i className="fas fa-flag text-red-600"></i>
            <span>National Resources</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResourceCard resource={{
            name: 'Talk Suicide Canada',
            phone: '1-833-456-4566',
            website: 'https://talksuicide.ca',
            description: 'National suicide prevention service',
            hours: '24/7',
            type: 'crisis'
          }} />
          
          <ResourceCard resource={{
            name: 'Kids Help Phone',
            phone: '1-800-668-6868',
            website: 'https://kidshelpphone.ca',
            description: 'Support for children and youth across Canada',
            hours: '24/7',
            type: 'crisis'
          }} />
        </CardContent>
      </Card>
    </div>
  );
}