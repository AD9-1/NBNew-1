import React from 'react';

export function PrivacyPolicy() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-8 bg-white rounded-lg shadow-lg" role="main" aria-labelledby="privacy-title">
      <header>
        <h1 id="privacy-title" className="text-3xl font-bold text-gray-900 mb-2">Privacy Policy</h1>
        <p className="text-sm text-gray-600 mb-8">Effective Date: August 24, 2025 | Last Updated: August 24, 2025</p>
      </header>

      <nav className="mb-8" aria-label="Privacy Policy Table of Contents">
        <h2 className="text-lg font-semibold mb-4 text-gray-800">Table of Contents</h2>
        <ol className="list-decimal list-inside space-y-2 text-blue-600">
          <li><a href="#overview" className="hover:underline">Overview</a></li>
          <li><a href="#information-collection" className="hover:underline">Information We Collect</a></li>
          <li><a href="#information-use" className="hover:underline">How We Use Your Information</a></li>
          <li><a href="#information-sharing" className="hover:underline">Information Sharing and Disclosure</a></li>
          <li><a href="#data-storage" className="hover:underline">Data Storage and Security</a></li>
          <li><a href="#your-rights" className="hover:underline">Your Rights and Choices</a></li>
          <li><a href="#health-data" className="hover:underline">Health Information Protection</a></li>
          <li><a href="#international-transfers" className="hover:underline">International Data Transfers</a></li>
          <li><a href="#children-privacy" className="hover:underline">Children's Privacy</a></li>
          <li><a href="#changes" className="hover:underline">Changes to This Policy</a></li>
          <li><a href="#contact" className="hover:underline">Contact Information</a></li>
        </ol>
      </nav>

      <main className="prose prose-gray max-w-none">
        <section id="overview" className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Overview</h2>
          <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-4">
            <p className="text-sm text-blue-800">
              <strong>Important:</strong> NeuroBridge is a wellness support platform designed to complement, not replace, professional medical care. This platform is not intended to diagnose, treat, cure, or prevent any medical condition.
            </p>
          </div>
          <p className="mb-4">
            NeuroBridge ("we," "our," or "us") is committed to protecting your privacy and personal information. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our performance wellness platform and mobile application.
          </p>
          <p className="mb-4">
            Our platform is designed with privacy-first principles and complies with applicable data protection regulations, including:
          </p>
          <ul className="list-disc list-inside mb-4 space-y-2">
            <li>General Data Protection Regulation (GDPR) - European Union</li>
            <li>Personal Information Protection and Electronic Documents Act (PIPEDA) - Canada</li>
            <li>California Consumer Privacy Act (CCPA) - California, USA</li>
            <li>Health Insurance Portability and Accountability Act (HIPAA) - USA (where applicable)</li>
            <li>Quebec Law 25 - Quebec, Canada</li>
          </ul>
        </section>

        <section id="information-collection" className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Information We Collect</h2>
          
          <h3 className="text-xl font-semibold text-gray-800 mb-3">2.1 Information You Provide</h3>
          <ul className="list-disc list-inside mb-4 space-y-2">
            <li><strong>Account Information:</strong> Name, email address, profile picture, language preferences</li>
            <li><strong>Assessment Data:</strong> Responses to wellness questionnaires (PHQ-9, GAD-7, PC-PTSD-5, BDI-II)</li>
            <li><strong>Chat Messages:</strong> Conversations with our AI wellness support system</li>
            <li><strong>Emergency Contacts:</strong> Contact information for emergency situations (with your explicit consent)</li>
            <li><strong>Progress Tracking:</strong> Self-reported wellness metrics, mood entries, stress levels</li>
            <li><strong>Meditation Data:</strong> Session preferences, duration, and completion status</li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-800 mb-3">2.2 Automatically Collected Information</h3>
          <ul className="list-disc list-inside mb-4 space-y-2">
            <li><strong>Usage Data:</strong> Feature usage, session duration, navigation patterns</li>
            <li><strong>Device Information:</strong> Device type, operating system, browser information</li>
            <li><strong>Log Data:</strong> IP address, access times, error logs (anonymized where possible)</li>
            <li><strong>Performance Data:</strong> App performance metrics, crash reports</li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-800 mb-3">2.3 Third-Party Integrations</h3>
          <ul className="list-disc list-inside mb-4 space-y-2">
            <li><strong>Wearable Devices:</strong> Health and fitness data from connected devices (with explicit consent)</li>
            <li><strong>Authentication:</strong> Profile information from Replit Auth (name, email, profile picture)</li>
          </ul>
        </section>

        <section id="information-use" className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">3. How We Use Your Information</h2>
          
          <h3 className="text-xl font-semibold text-gray-800 mb-3">3.1 Primary Uses</h3>
          <ul className="list-disc list-inside mb-4 space-y-2">
            <li>Provide personalized wellness assessments and insights</li>
            <li>Generate AI-powered wellness support and recommendations</li>
            <li>Track your progress over time and identify patterns</li>
            <li>Deliver crisis intervention services when risk factors are detected</li>
            <li>Improve our platform's effectiveness and user experience</li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-800 mb-3">3.2 Legal Basis for Processing (GDPR)</h3>
          <ul className="list-disc list-inside mb-4 space-y-2">
            <li><strong>Consent:</strong> Wellness assessments, AI chat, wearable integration</li>
            <li><strong>Legitimate Interest:</strong> Platform improvement, security, fraud prevention</li>
            <li><strong>Vital Interest:</strong> Emergency contact notifications for safety</li>
            <li><strong>Contract Performance:</strong> Account management, service delivery</li>
          </ul>
        </section>

        <section id="information-sharing" className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Information Sharing and Disclosure</h2>
          
          <div className="bg-green-50 border-l-4 border-green-400 p-4 mb-4">
            <p className="text-sm text-green-800">
              <strong>Privacy Commitment:</strong> We do not sell, rent, or trade your personal information to third parties for marketing purposes.
            </p>
          </div>

          <h3 className="text-xl font-semibold text-gray-800 mb-3">4.1 Limited Sharing Scenarios</h3>
          <ul className="list-disc list-inside mb-4 space-y-2">
            <li><strong>Emergency Situations:</strong> Contacting your designated emergency contacts when we detect high-risk assessment results</li>
            <li><strong>Service Providers:</strong> Trusted third-party providers (cloud hosting, AI services) under strict data protection agreements</li>
            <li><strong>Legal Compliance:</strong> When required by law, court order, or to protect safety</li>
            <li><strong>Business Transfer:</strong> In case of merger or acquisition (with continued privacy protections)</li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-800 mb-3">4.2 Third-Party Services</h3>
          <ul className="list-disc list-inside mb-4 space-y-2">
            <li><strong>OpenAI:</strong> AI chat responses (anonymized data only)</li>
            <li><strong>Neon Database:</strong> Secure data storage with encryption</li>
            <li><strong>Replit:</strong> Authentication services</li>
          </ul>
        </section>

        <section id="data-storage" className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Data Storage and Security</h2>
          
          <h3 className="text-xl font-semibold text-gray-800 mb-3">5.1 Security Measures</h3>
          <ul className="list-disc list-inside mb-4 space-y-2">
            <li>End-to-end encryption for sensitive wellness data</li>
            <li>Regular security audits and penetration testing</li>
            <li>Multi-factor authentication and access controls</li>
            <li>SOC 2 Type II compliant data centers</li>
            <li>Automated backup and disaster recovery systems</li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-800 mb-3">5.2 Data Retention</h3>
          <ul className="list-disc list-inside mb-4 space-y-2">
            <li><strong>Account Data:</strong> Retained while account is active + 90 days after deletion</li>
            <li><strong>Assessment Data:</strong> Retained for 7 years for continuity of care</li>
            <li><strong>Chat Logs:</strong> Retained for 2 years for quality improvement</li>
            <li><strong>Usage Analytics:</strong> Anonymized data retained for 3 years</li>
          </ul>
        </section>

        <section id="your-rights" className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Your Rights and Choices</h2>
          
          <h3 className="text-xl font-semibold text-gray-800 mb-3">6.1 Universal Rights</h3>
          <ul className="list-disc list-inside mb-4 space-y-2">
            <li><strong>Access:</strong> Request copies of your personal information</li>
            <li><strong>Correction:</strong> Update or correct inaccurate information</li>
            <li><strong>Deletion:</strong> Request deletion of your personal information</li>
            <li><strong>Portability:</strong> Export your data in a machine-readable format</li>
            <li><strong>Opt-out:</strong> Withdraw consent for data processing</li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-800 mb-3">6.2 Additional Rights (GDPR/PIPEDA)</h3>
          <ul className="list-disc list-inside mb-4 space-y-2">
            <li><strong>Restriction:</strong> Limit how we process your information</li>
            <li><strong>Objection:</strong> Object to processing based on legitimate interests</li>
            <li><strong>Automated Decision-Making:</strong> Opt-out of automated profiling</li>
            <li><strong>Data Protection Officer:</strong> Contact our DPO with privacy concerns</li>
            <li><strong>Supervisory Authority:</strong> File complaints with data protection authorities</li>
          </ul>

          <div className="bg-blue-50 border border-blue-200 rounded p-4 mb-4">
            <p className="text-sm text-blue-800">
              <strong>Exercising Your Rights:</strong> Email us at privacy@neurobridge.app or use the "Data Rights" section in your account settings.
            </p>
          </div>
        </section>

        <section id="health-data" className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Health Information Protection</h2>
          
          <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-4">
            <p className="text-sm text-red-800">
              <strong>Medical Disclaimer:</strong> NeuroBridge is not a healthcare provider and does not provide medical diagnosis, treatment, or advice. Always consult qualified healthcare professionals for medical concerns.
            </p>
          </div>

          <h3 className="text-xl font-semibold text-gray-800 mb-3">7.1 Health Data Handling</h3>
          <ul className="list-disc list-inside mb-4 space-y-2">
            <li>Wellness data is encrypted at rest and in transit</li>
            <li>Access limited to authorized personnel on a need-to-know basis</li>
            <li>Regular audits of health data access and usage</li>
            <li>Compliance with applicable health information regulations</li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-800 mb-3">7.2 Crisis Intervention</h3>
          <p className="mb-4">
            If our system detects indicators of severe distress or crisis in your assessments, we may:
          </p>
          <ul className="list-disc list-inside mb-4 space-y-2">
            <li>Automatically notify your designated emergency contact</li>
            <li>Provide immediate access to crisis support resources</li>
            <li>Display emergency helpline numbers and crisis text lines</li>
            <li>Log the intervention for quality assurance purposes</li>
          </ul>
        </section>

        <section id="international-transfers" className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">8. International Data Transfers</h2>
          <p className="mb-4">
            Your information may be transferred to and processed in countries other than your residence. We ensure adequate protection through:
          </p>
          <ul className="list-disc list-inside mb-4 space-y-2">
            <li><strong>Adequacy Decisions:</strong> Transfers to countries with adequate protection levels</li>
            <li><strong>Standard Contractual Clauses:</strong> EU-approved data transfer agreements</li>
            <li><strong>Privacy Shield Successor:</strong> US-EU data transfer frameworks where applicable</li>
            <li><strong>Binding Corporate Rules:</strong> Internal data protection standards</li>
          </ul>
        </section>

        <section id="children-privacy" className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">9. Children's Privacy</h2>
          <p className="mb-4">
            NeuroBridge is designed for users 18 years and older. We do not knowingly collect personal information from children under 18. If you believe we have inadvertently collected such information, please contact us immediately.
          </p>
          <p className="mb-4">
            For users aged 13-17, parental or guardian consent is required before using our services.
          </p>
        </section>

        <section id="changes" className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">10. Changes to This Policy</h2>
          <p className="mb-4">
            We may update this Privacy Policy periodically. Material changes will be communicated through:
          </p>
          <ul className="list-disc list-inside mb-4 space-y-2">
            <li>Email notifications to registered users</li>
            <li>In-app notifications and banners</li>
            <li>Updated effective date at the top of this policy</li>
            <li>30-day notice period for significant changes</li>
          </ul>
        </section>

        <section id="contact" className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">11. Contact Information</h2>
          
          <div className="bg-gray-50 border border-gray-200 rounded p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Data Protection Contacts</h3>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-gray-700 mb-2">Privacy Inquiries</h4>
                <p className="text-sm text-gray-600">
                  <strong>Email:</strong> privacy@neurobridge.app<br />
                  <strong>Response Time:</strong> Within 72 hours
                </p>
              </div>
              
              <div>
                <h4 className="font-semibold text-gray-700 mb-2">Data Protection Officer</h4>
                <p className="text-sm text-gray-600">
                  <strong>Email:</strong> dpo@neurobridge.app<br />
                  <strong>Phone:</strong> +1-800-NEURO-DPO
                </p>
              </div>
              
              <div>
                <h4 className="font-semibold text-gray-700 mb-2">EU Representative</h4>
                <p className="text-sm text-gray-600">
                  NeuroBridge EU Privacy Services<br />
                  privacy-eu@neurobridge.app
                </p>
              </div>
              
              <div>
                <h4 className="font-semibold text-gray-700 mb-2">Emergency Contact</h4>
                <p className="text-sm text-gray-600">
                  For urgent privacy concerns:<br />
                  emergency-privacy@neurobridge.app
                </p>
              </div>
            </div>
            
            <div className="mt-6 pt-4 border-t border-gray-200">
              <h4 className="font-semibold text-gray-700 mb-2">Supervisory Authorities</h4>
              <p className="text-sm text-gray-600 mb-2">
                You have the right to lodge complaints with data protection authorities:
              </p>
              <ul className="text-sm text-gray-600 space-y-1">
                <li><strong>EU:</strong> Your local Data Protection Authority</li>
                <li><strong>Canada:</strong> Office of the Privacy Commissioner of Canada</li>
                <li><strong>California:</strong> California Privacy Protection Agency</li>
                <li><strong>Quebec:</strong> Commission d'accès à l'information du Québec</li>
              </ul>
            </div>
          </div>
        </section>

        <footer className="border-t border-gray-200 pt-6 mt-8">
          <p className="text-sm text-gray-600">
            This Privacy Policy is effective as of August 24, 2025, and will remain in effect except with respect to any changes in its provisions in the future, which will be in effect immediately after being posted on this page.
          </p>
          <p className="text-sm text-gray-600 mt-2">
            <strong>Language:</strong> This Privacy Policy is provided in English. In case of conflicts with translated versions, the English version shall prevail.
          </p>
        </footer>
      </main>
    </div>
  );
}