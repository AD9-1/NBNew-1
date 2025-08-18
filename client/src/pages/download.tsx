import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Download, 
  Smartphone, 
  Monitor, 
  Watch, 
  Apple, 
  Zap,
  Shield,
  Wifi,
  Heart,
  Info
} from "lucide-react";

export default function DownloadPage() {
  return (
    <div className="container mx-auto p-6 max-w-6xl" data-testid="download-page">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4" data-testid="title-download">
          Download NeuroBridge
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto" data-testid="subtitle-download">
          Access your mental health support platform across all devices - from smartwatches to desktop computers
        </p>
      </div>

      {/* Platform Availability Alert */}
      <Alert className="mb-8 border-blue-300 bg-blue-50" data-testid="alert-platform-availability">
        <Info className="h-4 w-4 text-blue-600" />
        <AlertDescription>
          <div className="text-blue-800">
            <h4 className="font-semibold mb-2">Universal Platform Support</h4>
            <p>
              NeuroBridge is designed to work seamlessly across all major operating systems and wearable devices, 
              ensuring your mental health support is always accessible wherever you are.
            </p>
          </div>
        </AlertDescription>
      </Alert>

      {/* Desktop Applications */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2" data-testid="section-desktop">
          <Monitor className="h-6 w-6 text-blue-500" />
          Desktop Applications
        </h2>
        
        <div className="grid md:grid-cols-2 gap-6">
          <Card data-testid="card-windows-download">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <Monitor className="h-8 w-8 text-blue-600" />
              </div>
              <CardTitle className="flex items-center justify-center gap-2">
                Windows
                <Badge variant="secondary">Coming Soon</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-gray-600 mb-4">
                Full-featured desktop application for Windows 10 and Windows 11
              </p>
              <ul className="text-sm text-gray-500 mb-6 space-y-1">
                <li>• Offline stress tracking</li>
                <li>• Desktop notifications for crisis alerts</li>
                <li>• Full wearable device integration</li>
                <li>• Clinical dashboard access</li>
              </ul>
              <Button 
                disabled 
                className="w-full bg-gray-300 text-gray-500 cursor-not-allowed"
                data-testid="button-windows-download"
              >
                <Download className="h-4 w-4 mr-2" />
                Download for Windows
              </Button>
              <p className="text-xs text-gray-500 mt-2">Available Q2 2025</p>
            </CardContent>
          </Card>

          <Card data-testid="card-mac-download">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Apple className="h-8 w-8 text-gray-700" />
              </div>
              <CardTitle className="flex items-center justify-center gap-2">
                macOS
                <Badge variant="secondary">Coming Soon</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-gray-600 mb-4">
                Native macOS application for Mac computers and MacBooks
              </p>
              <ul className="text-sm text-gray-500 mb-6 space-y-1">
                <li>• Apple HealthKit integration</li>
                <li>• Menu bar quick access</li>
                <li>• Touch Bar support</li>
                <li>• Keychain security</li>
              </ul>
              <Button 
                disabled 
                className="w-full bg-gray-300 text-gray-500 cursor-not-allowed"
                data-testid="button-mac-download"
              >
                <Download className="h-4 w-4 mr-2" />
                Download for Mac
              </Button>
              <p className="text-xs text-gray-500 mt-2">Available Q2 2025</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Mobile Applications */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2" data-testid="section-mobile">
          <Smartphone className="h-6 w-6 text-green-500" />
          Mobile Applications
        </h2>
        
        <div className="grid md:grid-cols-2 gap-6">
          <Card data-testid="card-ios-download">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <Apple className="h-8 w-8 text-blue-600" />
              </div>
              <CardTitle className="flex items-center justify-center gap-2">
                iOS App
                <Badge variant="secondary">Coming Soon</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-gray-600 mb-4">
                Native iOS app for iPhone and iPad with Apple Watch integration
              </p>
              <ul className="text-sm text-gray-500 mb-6 space-y-1">
                <li>• Apple Watch companion app</li>
                <li>• Siri shortcuts for quick logging</li>
                <li>• HealthKit data integration</li>
                <li>• Face ID/Touch ID security</li>
              </ul>
              <Button 
                disabled 
                className="w-full bg-gray-300 text-gray-500 cursor-not-allowed"
                data-testid="button-ios-download"
              >
                <Download className="h-4 w-4 mr-2" />
                Download from App Store
              </Button>
              <p className="text-xs text-gray-500 mt-2">Available Q1 2025</p>
            </CardContent>
          </Card>

          <Card data-testid="card-android-download">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <Smartphone className="h-8 w-8 text-green-600" />
              </div>
              <CardTitle className="flex items-center justify-center gap-2">
                Android App
                <Badge variant="secondary">Coming Soon</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-gray-600 mb-4">
                Native Android app with Wear OS support for smartwatches
              </p>
              <ul className="text-sm text-gray-500 mb-6 space-y-1">
                <li>• Wear OS companion app</li>
                <li>• Google Fit integration</li>
                <li>• Widget support</li>
                <li>• Biometric authentication</li>
              </ul>
              <Button 
                disabled 
                className="w-full bg-gray-300 text-gray-500 cursor-not-allowed"
                data-testid="button-android-download"
              >
                <Download className="h-4 w-4 mr-2" />
                Download from Play Store
              </Button>
              <p className="text-xs text-gray-500 mt-2">Available Q1 2025</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Wearable Device Support */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2" data-testid="section-wearables">
          <Watch className="h-6 w-6 text-purple-500" />
          Wearable Device Support
        </h2>
        
        <div className="grid md:grid-cols-3 gap-6">
          <Card data-testid="card-apple-watch">
            <CardHeader className="text-center">
              <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-3">
                <Apple className="h-6 w-6 text-blue-600" />
              </div>
              <CardTitle className="text-lg">Apple Watch</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-sm text-gray-600 mb-3">
                Comprehensive health monitoring with native watchOS app
              </p>
              <div className="space-y-2">
                <Badge variant="outline" className="text-xs">Heart Rate</Badge>
                <Badge variant="outline" className="text-xs">HRV</Badge>
                <Badge variant="outline" className="text-xs">Sleep Tracking</Badge>
                <Badge variant="outline" className="text-xs">Stress Detection</Badge>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-wear-os">
            <CardHeader className="text-center">
              <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-3">
                <Watch className="h-6 w-6 text-green-600" />
              </div>
              <CardTitle className="text-lg">Wear OS</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-sm text-gray-600 mb-3">
                Support for Samsung Galaxy Watch, Fossil, and other Wear OS devices
              </p>
              <div className="space-y-2">
                <Badge variant="outline" className="text-xs">SpO2 Monitoring</Badge>
                <Badge variant="outline" className="text-xs">Activity Tracking</Badge>
                <Badge variant="outline" className="text-xs">Voice Logging</Badge>
                <Badge variant="outline" className="text-xs">Quick Notifications</Badge>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-fitness-trackers">
            <CardHeader className="text-center">
              <div className="mx-auto w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-3">
                <Heart className="h-6 w-6 text-purple-600" />
              </div>
              <CardTitle className="text-lg">Fitness Trackers</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-sm text-gray-600 mb-3">
                Fitbit, Garmin, Polar, and other popular fitness trackers
              </p>
              <div className="space-y-2">
                <Badge variant="outline" className="text-xs">Fitbit Integration</Badge>
                <Badge variant="outline" className="text-xs">Garmin Connect</Badge>
                <Badge variant="outline" className="text-xs">Polar Flow</Badge>
                <Badge variant="outline" className="text-xs">API Sync</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Current Web Access */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2" data-testid="section-web-access">
          <Wifi className="h-6 w-6 text-blue-500" />
          Available Now - Web Access
        </h2>
        
        <Card className="border-green-300 bg-green-50" data-testid="card-web-access">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-800">
              <Zap className="h-5 w-5" />
              Instant Access - No Download Required
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-green-800 mb-3">Full Platform Features</h4>
                <ul className="space-y-2 text-sm text-green-700">
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    AI-powered mental health chatbot
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    Standardized assessments (PHQ-9, GAD-7, PC-PTSD-5, BDI-II)
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    Advanced stress tracking with wearable integration
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    Evidence-based MBCT meditation program
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    Crisis detection and intervention
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-green-800 mb-3">Clinical Integration</h4>
                <ul className="space-y-2 text-sm text-green-700">
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    Clinical dashboard for practitioners
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    Prescription analysis with AWS Comprehend Medical
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    Provincial mental health resources
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    GDPR and Quebec Law 25 compliance
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    Multi-language support (EN, FR, Inuktitut)
                  </li>
                </ul>
              </div>
            </div>
            <div className="mt-6 text-center">
              <Button 
                onClick={() => window.location.href = '/'} 
                className="bg-green-600 hover:bg-green-700 text-white px-8"
                data-testid="button-access-web-app"
              >
                <Zap className="h-4 w-4 mr-2" />
                Access Web Application Now
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Security & Privacy */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2" data-testid="section-security">
          <Shield className="h-6 w-6 text-green-500" />
          Security & Privacy
        </h2>
        
        <Card data-testid="card-security-features">
          <CardContent className="pt-6">
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-3">
                  <Shield className="h-6 w-6 text-green-600" />
                </div>
                <h4 className="font-semibold mb-2">End-to-End Encryption</h4>
                <p className="text-sm text-gray-600">
                  All personal health information is encrypted with AES-256-CBC encryption
                </p>
              </div>
              <div className="text-center">
                <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-3">
                  <Shield className="h-6 w-6 text-blue-600" />
                </div>
                <h4 className="font-semibold mb-2">Privacy Compliance</h4>
                <p className="text-sm text-gray-600">
                  Full GDPR and Quebec Law 25 compliance with user consent tracking
                </p>
              </div>
              <div className="text-center">
                <div className="mx-auto w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-3">
                  <Shield className="h-6 w-6 text-purple-600" />
                </div>
                <h4 className="font-semibold mb-2">Secure Wearable Sync</h4>
                <p className="text-sm text-gray-600">
                  OAuth-based secure authentication for all wearable device integrations
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}