import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n";

export default function Landing() {
  const { t } = useTranslation();
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-4xl mx-auto text-center">
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <i className="fas fa-brain text-primary text-4xl"></i>
            <h1 className="text-4xl font-bold text-gray-900">{t('landing.title')}</h1>
          </div>
          <p className="text-xl text-gray-600 mb-8">
            {t('landing.description')}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <i className="fas fa-comments text-primary"></i>
                <span>{t('mental_health.ai_chat')}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Multilingual AI companion providing 24/7 emotional support and guidance
              </p>
            </CardContent>
          </Card>

          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <i className="fas fa-clipboard-list text-primary"></i>
                <span>{t('mental_health.assessments')}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Standardized screening tools including PHQ-9, GAD-7, and PC-PTSD-5
              </p>
            </CardContent>
          </Card>

          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <i className="fas fa-chart-line text-primary"></i>
                <span>Progress Tracking</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Visual stress tracking and meditation progress with wearable integration
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            Culturally Informed Mental Health Care
          </h2>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            Our platform provides privacy-first, consent-driven mental health support 
            with specialized resources for youth, veterans, and Indigenous communities. 
            Access multilingual support, evidence-based assessments, and guided meditation 
            tailored to your cultural background and needs.
          </p>
          
          <div className="flex flex-wrap justify-center gap-4 mb-6">
            <div className="flex items-center space-x-2 bg-blue-50 px-4 py-2 rounded-lg">
              <span className="text-2xl">🇺🇸</span>
              <span className="text-sm font-medium">English</span>
            </div>
            <div className="flex items-center space-x-2 bg-blue-50 px-4 py-2 rounded-lg">
              <span className="text-2xl">🇫🇷</span>
              <span className="text-sm font-medium">Français</span>
            </div>
            <div className="flex items-center space-x-2 bg-blue-50 px-4 py-2 rounded-lg">
              <span className="text-2xl">🏔️</span>
              <span className="text-sm font-medium">Inuktitut</span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="bg-primary hover:bg-teal-700 text-white px-8 py-3 text-lg"
              onClick={() => window.location.href = '/api/login'}
              data-testid="button-login"
            >
              {t('landing.sign_in')}
            </Button>
            
            <Button 
              size="lg" 
              variant="outline"
              className="border-primary text-primary hover:bg-primary hover:text-white px-8 py-3 text-lg"
              onClick={() => window.location.href = '/signup'}
              data-testid="button-signup"
            >
              {t('landing.create_account')}
            </Button>
          </div>
          
          <p className="text-sm text-gray-500">
            Secure authentication powered by privacy-first technology
          </p>
        </div>

        <div className="mt-12 p-6 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center justify-center space-x-2 mb-2">
            <i className="fas fa-phone text-red-600"></i>
            <h3 className="font-semibold text-red-900">{t('landing.crisis_support')}</h3>
          </div>
          <p className="text-red-800 text-sm mb-3">
            {t('landing.crisis_description')}:
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button variant="outline" size="sm" asChild>
              <a href="tel:988" className="text-red-700 border-red-300 hover:bg-red-50">
                📞 Call 988
              </a>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <a href="sms:741741" className="text-red-700 border-red-300 hover:bg-red-50">
                💬 Text HOME to 741741
              </a>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
