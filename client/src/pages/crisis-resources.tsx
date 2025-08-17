import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function CrisisResources() {
  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <i className="fas fa-phone text-red-600 text-3xl"></i>
            <h1 className="text-3xl font-bold text-gray-900">Crisis Resources</h1>
          </div>
          <p className="text-gray-700 mb-6">
            If you're experiencing a mental health emergency or having thoughts of self-harm, 
            please reach out for immediate help.
          </p>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800 font-medium text-lg">
              🚨 Emergency: Call 911 or go to your nearest emergency room
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-1 gap-6 max-w-2xl mx-auto">
          {/* National Suicide Prevention Lifeline */}
          <Card className="border-2 border-primary/20">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl">National Suicide Prevention Lifeline</CardTitle>
                <span className="text-sm bg-green-100 text-green-800 px-3 py-1 rounded-full font-medium">
                  24/7
                </span>
              </div>
              <p className="text-gray-600">Free and confidential emotional support</p>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-3">
                <Button
                  asChild
                  className="bg-primary hover:bg-teal-700 text-white h-12"
                  data-testid="button-call-988"
                >
                  <a href="tel:988">
                    📞 Call 988
                  </a>
                </Button>
                <Button
                  asChild
                  className="bg-secondary hover:bg-blue-600 text-white h-12"
                  data-testid="button-text-crisis"
                >
                  <a href="sms:741741">
                    💬 Text HOME to 741741
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Veterans Crisis Line */}
          <Card className="border-2 border-green-200">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl">Veterans Crisis Line</CardTitle>
                <span className="text-sm bg-green-100 text-green-800 px-3 py-1 rounded-full font-medium">
                  24/7
                </span>
              </div>
              <p className="text-gray-600">Support for veterans and their families</p>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-3">
                <Button
                  asChild
                  variant="outline"
                  className="border-green-600 text-green-700 hover:bg-green-50 h-12"
                  data-testid="button-call-veterans"
                >
                  <a href="tel:1-800-273-8255">
                    📞 1-800-273-8255
                  </a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="border-green-600 text-green-700 hover:bg-green-50 h-12"
                  data-testid="button-text-veterans"
                >
                  <a href="sms:838255">
                    💬 Text 838255
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Indigenous Support */}
          <Card className="border-2 border-orange-200">
            <CardHeader>
              <CardTitle className="text-xl">Indigenous Support</CardTitle>
              <p className="text-gray-600">Culturally appropriate mental health resources</p>
            </CardHeader>
            <CardContent>
              <Button
                asChild
                variant="outline"
                className="w-full border-orange-600 text-orange-700 hover:bg-orange-50 h-12"
                data-testid="button-call-indigenous"
              >
                <a href="tel:1-855-242-3310">
                  📞 Hope for Wellness: 1-855-242-3310
                </a>
              </Button>
            </CardContent>
          </Card>

          {/* Additional Resources */}
          <Card className="border-2 border-blue-200">
            <CardHeader>
              <CardTitle className="text-xl">Additional Resources</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-3">
                  <Button
                    variant="outline"
                    className="border-blue-600 text-blue-700 hover:bg-blue-50 h-12 justify-start"
                    data-testid="button-crisis-text"
                  >
                    <i className="fas fa-mobile-alt mr-3"></i>
                    Crisis Text Line (741741)
                  </Button>
                  <Button
                    variant="outline"
                    className="border-blue-600 text-blue-700 hover:bg-blue-50 h-12 justify-start"
                    data-testid="button-teen-line"
                  >
                    <i className="fas fa-heart mr-3"></i>
                    Teen Line (Text TEEN to 839863)
                  </Button>
                </div>
                
                <div className="space-y-3 pt-4 border-t border-gray-200">
                  <h4 className="font-semibold text-gray-900">Online Resources</h4>
                  <div className="space-y-2">
                    <a
                      href="https://suicidepreventionlifeline.org"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center space-x-3 text-primary hover:text-teal-700 transition-colors"
                      data-testid="link-suicide-prevention"
                    >
                      <i className="fas fa-globe"></i>
                      <span>Suicide Prevention Website</span>
                    </a>
                    <a
                      href="https://www.veteranscrisisline.net"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center space-x-3 text-primary hover:text-teal-700 transition-colors"
                      data-testid="link-veterans-crisis"
                    >
                      <i className="fas fa-flag-usa"></i>
                      <span>Veterans Crisis Line Website</span>
                    </a>
                    <a
                      href="https://www.hopeforwellness.ca"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center space-x-3 text-primary hover:text-teal-700 transition-colors"
                      data-testid="link-hope-wellness"
                    >
                      <i className="fas fa-leaf"></i>
                      <span>Hope for Wellness Website</span>
                    </a>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Safety Planning */}
          <Card className="border-2 border-purple-200">
            <CardHeader>
              <CardTitle className="text-xl">Safety Planning</CardTitle>
              <p className="text-gray-600">Tools to help you stay safe during difficult times</p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <h4 className="font-semibold text-purple-900 mb-2">Warning Signs</h4>
                  <ul className="text-sm text-purple-800 space-y-1">
                    <li>• Recognize your personal warning signs of crisis</li>
                    <li>• Identify triggers that might lead to thoughts of suicide</li>
                    <li>• Know your coping strategies that work</li>
                  </ul>
                </div>
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <h4 className="font-semibold text-purple-900 mb-2">Support Network</h4>
                  <ul className="text-sm text-purple-800 space-y-1">
                    <li>• Family members and friends you can contact</li>
                    <li>• Mental health professionals in your area</li>
                    <li>• Crisis hotlines and emergency contacts</li>
                  </ul>
                </div>
                <Button
                  variant="outline"
                  className="w-full border-purple-600 text-purple-700 hover:bg-purple-50"
                  data-testid="button-safety-plan"
                >
                  <i className="fas fa-download mr-2"></i>
                  Download Safety Plan Template
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-lg max-w-2xl mx-auto">
          <div className="text-center">
            <h3 className="font-semibold text-blue-900 mb-2">Remember</h3>
            <p className="text-blue-800 text-sm">
              Your mental health matters. These resources are available 24/7, and reaching out for help 
              is a sign of strength. You are not alone, and there are people who want to help you through 
              difficult times.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
