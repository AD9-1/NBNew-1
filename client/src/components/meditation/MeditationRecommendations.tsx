import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface MeditationRecommendation {
  type: string;
  title: string;
  description: string;
  duration: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  benefits: string[];
  warnings?: string[];
}

interface MeditationRecommendationsProps {
  assessmentType: string;
  score: number;
  severityLevel: string;
}

export default function MeditationRecommendations({ 
  assessmentType, 
  score, 
  severityLevel 
}: MeditationRecommendationsProps) {
  
  const getMeditationRecommendations = (type: string, score: number): MeditationRecommendation[] => {
    const recommendations: MeditationRecommendation[] = [];
    
    switch (type.toLowerCase()) {
      case 'phq-9':
        if (score <= 4) {
          recommendations.push({
            type: 'wellness',
            title: 'Daily Mindfulness Practice',
            description: 'Regular mindfulness meditation to maintain mental wellness and prevent depressive symptoms.',
            duration: '10-20 minutes daily',
            difficulty: 'Beginner',
            benefits: ['Mood regulation', 'Stress reduction', 'Enhanced well-being', 'Prevention of depressive episodes']
          });
          recommendations.push({
            type: 'gratitude',
            title: 'Gratitude Meditation',
            description: 'Practice gratitude-focused meditation to enhance positive emotions.',
            duration: '5-15 minutes daily',
            difficulty: 'Beginner',
            benefits: ['Improved mood', 'Increased life satisfaction', 'Enhanced optimism']
          });
        } else if (score <= 9) {
          recommendations.push({
            type: 'mbct',
            title: 'Mindfulness-Based Cognitive Therapy (MBCT)',
            description: 'Structured MBCT program for mood regulation and preventing depression relapse.',
            duration: '30-45 minutes, 2-3x/week',
            difficulty: 'Intermediate',
            benefits: ['Mood regulation', 'Cognitive flexibility', 'Relapse prevention', 'Emotional awareness']
          });
        } else if (score <= 14) {
          recommendations.push({
            type: 'mbct-therapy',
            title: 'MBCT as Therapy Enhancement',
            description: 'Use MBCT alongside professional therapy to enhance treatment outcomes.',
            duration: '20-30 minutes daily',
            difficulty: 'Intermediate',
            benefits: ['Enhanced therapy outcomes', 'Improved emotional regulation', 'Reduced rumination'],
            warnings: ['Use alongside professional therapy', 'Not a standalone treatment']
          });
        } else {
          recommendations.push({
            type: 'supportive',
            title: 'Supportive Meditation',
            description: 'Gentle, supportive meditation practices as adjunct to primary treatment.',
            duration: '5-15 minutes as tolerated',
            difficulty: 'Beginner',
            benefits: ['Stress relief', 'Moment-to-moment coping', 'Relaxation'],
            warnings: ['Not a standalone treatment', 'Requires professional medical care', 'May not be appropriate during severe episodes']
          });
        }
        break;
        
      case 'gad-7':
        if (score <= 4) {
          recommendations.push({
            type: 'mindfulness',
            title: 'General Mindfulness & Relaxation',
            description: 'Basic mindfulness and relaxation techniques for overall well-being.',
            duration: '10-20 minutes daily',
            difficulty: 'Beginner',
            benefits: ['General relaxation', 'Stress management', 'Improved focus', 'Anxiety prevention']
          });
        } else if (score <= 9) {
          recommendations.push({
            type: 'mbsr',
            title: 'Mindfulness-Based Stress Reduction (MBSR)',
            description: 'Evidence-based MBSR program highly effective for mild anxiety.',
            duration: '30-45 minutes daily',
            difficulty: 'Intermediate',
            benefits: ['Significant anxiety reduction', 'Stress management', 'Improved emotional regulation', 'Better sleep']
          });
        } else if (score <= 14) {
          recommendations.push({
            type: 'mbsr-adjunct',
            title: 'MBSR as Treatment Adjunct',
            description: 'MBSR practices to complement primary anxiety treatment.',
            duration: '15-30 minutes daily',
            difficulty: 'Intermediate',
            benefits: ['Reduced anxiety symptoms', 'Enhanced treatment outcomes', 'Improved coping skills'],
            warnings: ['Use alongside professional treatment', 'Monitor anxiety levels']
          });
        } else {
          recommendations.push({
            type: 'gentle',
            title: 'Gentle Breathing Practices',
            description: 'Simple breathing exercises and gentle meditation for severe anxiety.',
            duration: '5-10 minutes as needed',
            difficulty: 'Beginner',
            benefits: ['Immediate calm', 'Panic reduction', 'Grounding'],
            warnings: ['Adjunct only', 'Professional treatment required', 'May increase anxiety if not properly guided']
          });
        }
        break;
        
      case 'pc-ptsd-5':
        if (score <= 2) {
          recommendations.push({
            type: 'stress-mindfulness',
            title: 'General Mindfulness for Stress',
            description: 'Basic mindfulness practices for general stress management.',
            duration: '10-20 minutes daily',
            difficulty: 'Beginner',
            benefits: ['Stress reduction', 'Emotional balance', 'Improved resilience']
          });
        } else {
          recommendations.push({
            type: 'trauma-sensitive',
            title: 'Trauma-Sensitive Mindfulness',
            description: 'Specially adapted mindfulness practices for trauma survivors.',
            duration: '5-15 minutes with professional guidance',
            difficulty: 'Advanced',
            benefits: ['Gradual healing', 'Nervous system regulation', 'Increased body awareness'],
            warnings: [
              'NEVER as standalone treatment',
              'Requires trauma-informed therapist guidance',
              'May trigger trauma responses',
              'Stop if dissociation or flashbacks occur',
              'Must be combined with trauma-specific therapy'
            ]
          });
        }
        break;
        
      case 'bdi-ii':
        if (score <= 13) {
          recommendations.push({
            type: 'wellness',
            title: 'Wellness Meditation',
            description: 'General wellness meditation practices for maintaining mental health.',
            duration: '15-25 minutes daily',
            difficulty: 'Beginner',
            benefits: ['Mood stability', 'Stress reduction', 'Emotional well-being']
          });
        } else if (score <= 19) {
          recommendations.push({
            type: 'mbct-helpful',
            title: 'MBCT for Mild Depression',
            description: 'MBCT practices that can be helpful for mild depression symptoms.',
            duration: '20-30 minutes daily',
            difficulty: 'Intermediate',
            benefits: ['Mood improvement', 'Reduced negative thinking', 'Enhanced emotional awareness']
          });
        } else if (score <= 28) {
          recommendations.push({
            type: 'relapse-prevention',
            title: 'MBCT for Relapse Prevention',
            description: 'MBCT specifically focused on preventing depression relapse.',
            duration: '30-45 minutes, structured program',
            difficulty: 'Intermediate',
            benefits: ['Relapse prevention', 'Early warning system', 'Improved therapy outcomes'],
            warnings: ['Best used after acute phase treatment', 'Combine with ongoing therapy']
          });
        } else {
          recommendations.push({
            type: 'supportive-only',
            title: 'Supportive Practices Only',
            description: 'Very gentle, supportive practices during severe depression.',
            duration: '5-10 minutes as tolerated',
            difficulty: 'Beginner',
            benefits: ['Momentary relief', 'Gentle self-care', 'Basic grounding'],
            warnings: ['Supportive only', 'Not therapeutic', 'Requires immediate professional care']
          });
        }
        break;
    }
    
    return recommendations;
  };

  const recommendations = getMeditationRecommendations(assessmentType, score);
  
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner': return 'bg-green-100 text-green-800';
      case 'Intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'Advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center">
          <i className="fas fa-leaf text-green-600 mr-2"></i>
          Meditation & Mindfulness Recommendations
        </CardTitle>
        <p className="text-sm text-gray-600">
          Based on your {assessmentType.toUpperCase()} assessment (Score: {score}, Level: {severityLevel})
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {recommendations.map((rec, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4">
            <div className="flex justify-between items-start mb-3">
              <h4 className="font-medium text-gray-900">{rec.title}</h4>
              <Badge className={getDifficultyColor(rec.difficulty)}>
                {rec.difficulty}
              </Badge>
            </div>
            
            <p className="text-sm text-gray-700 mb-3">{rec.description}</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
              <div>
                <p className="text-xs font-medium text-gray-500 mb-1">Duration</p>
                <p className="text-sm text-gray-900">{rec.duration}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 mb-1">Practice Type</p>
                <p className="text-sm text-gray-900 capitalize">{rec.type.replace('-', ' ')}</p>
              </div>
            </div>
            
            {rec.benefits.length > 0 && (
              <div className="mb-3">
                <p className="text-xs font-medium text-gray-500 mb-1">Benefits</p>
                <div className="flex flex-wrap gap-1">
                  {rec.benefits.map((benefit, idx) => (
                    <Badge key={idx} variant="secondary" className="text-xs">
                      {benefit}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            
            {rec.warnings && rec.warnings.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded p-3">
                <div className="flex items-start">
                  <i className="fas fa-exclamation-triangle text-amber-600 mr-2 mt-0.5 text-sm"></i>
                  <div>
                    <p className="text-xs font-medium text-amber-800 mb-1">Important Warnings</p>
                    <ul className="text-xs text-amber-700 space-y-1">
                      {rec.warnings.map((warning, idx) => (
                        <li key={idx}>• {warning}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
            
            <div className="flex space-x-2 mt-4">
              <Button size="sm" variant="outline" data-testid={`button-start-${rec.type}`}>
                <i className="fas fa-play mr-2"></i>
                Start Practice
              </Button>
              <Button size="sm" variant="ghost" data-testid={`button-learn-more-${rec.type}`}>
                Learn More
              </Button>
            </div>
          </div>
        ))}
        
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start">
            <i className="fas fa-info-circle text-blue-600 mr-2 mt-0.5"></i>
            <div>
              <p className="text-sm font-medium text-blue-900 mb-1">Professional Guidance Recommended</p>
              <p className="text-xs text-blue-800">
                These meditation recommendations are based on evidence-based research but should not replace professional mental health care. 
                Always consult with a qualified healthcare provider before starting any new wellness practices, especially if you're experiencing 
                moderate to severe symptoms.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}