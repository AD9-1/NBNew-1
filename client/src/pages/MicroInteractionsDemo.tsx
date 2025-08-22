import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  BreathingOrb,
  SuccessPulse,
  GentleShake,
  FloatingElements,
  CalmingLoader,
  CalmingButton,
  CalmingFormField,
  CalmingProgress,
} from '@/components/ui/micro-interactions';
// Temporary implementation to avoid context issues
const useToastContext = () => ({
  success: (message: string) => console.log('Success:', message),
  error: (message: string) => console.log('Error:', message),
  info: (message: string) => console.log('Info:', message)
});

export default function MicroInteractionsDemo() {
  const [successTrigger, setSuccessTrigger] = useState(false);
  const [errorTrigger, setErrorTrigger] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState(false);
  
  const { success, error, info } = useToastContext();

  const handleSuccess = () => {
    setSuccessTrigger(true);
    success('Your progress has been saved successfully! Keep up the great work.');
    setTimeout(() => setSuccessTrigger(false), 600);
  };

  const handleError = () => {
    setErrorTrigger(true);
    error('Please check your input. Take a deep breath and try again.');
    setTimeout(() => setErrorTrigger(false), 500);
  };

  const handleLoading = () => {
    setLoading(true);
    info('Processing your wellness assessment...');
    setTimeout(() => setLoading(false), 3000);
  };

  const simulateProgress = () => {
    setProgress(0);
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          success('Meditation session completed! You did wonderfully.');
          return 100;
        }
        return prev + 10;
      });
    }, 500);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const email = formData.get('email') as string;
    
    if (!email || !email.includes('@')) {
      setFormError('Please enter a valid email address');
      setFormSuccess(false);
    } else {
      setFormError('');
      setFormSuccess(true);
      success('Thank you for joining our wellness community!');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-blue-900 relative overflow-hidden">
      <FloatingElements />
      
      <div className="relative z-10 container mx-auto px-4 py-8 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-4">
            Calming Mental Health Micro-Interactions
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Experience our thoughtfully designed animations that promote calm and well-being throughout your mental health journey.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          
          {/* Breathing Orb Section */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl p-6 shadow-lg"
          >
            <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">
              Breathing Exercise
            </h3>
            <div className="flex justify-center mb-4">
              <div className="relative">
                <BreathingOrb size={60} color="bg-blue-400" />
                <div className="absolute inset-0 flex items-center justify-center text-blue-600 dark:text-blue-300 text-sm font-medium">
                  Breathe
                </div>
              </div>
            </div>
            <p className="text-gray-600 dark:text-gray-300 text-sm text-center">
              Follow the gentle rhythm to center yourself
            </p>
          </motion.div>

          {/* Success/Error Interactions */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl p-6 shadow-lg"
          >
            <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">
              Feedback Interactions
            </h3>
            <div className="space-y-4">
              <SuccessPulse trigger={successTrigger}>
                <CalmingButton
                  variant="success"
                  onClick={handleSuccess}
                  className="w-full"
                  data-testid="button-success"
                >
                  Celebrate Success
                </CalmingButton>
              </SuccessPulse>
              
              <GentleShake trigger={errorTrigger}>
                <CalmingButton
                  variant="danger"
                  onClick={handleError}
                  className="w-full"
                  data-testid="button-error"
                >
                  Gentle Error
                </CalmingButton>
              </GentleShake>
            </div>
          </motion.div>

          {/* Loading States */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl p-6 shadow-lg"
          >
            <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">
              Mindful Loading
            </h3>
            <div className="space-y-4">
              {loading ? (
                <div className="flex flex-col items-center">
                  <CalmingLoader size={50} />
                  <p className="mt-2 text-gray-600 dark:text-gray-300 text-sm">
                    Processing with care...
                  </p>
                </div>
              ) : (
                <CalmingButton
                  onClick={handleLoading}
                  className="w-full"
                  data-testid="button-loading"
                >
                  Start Assessment
                </CalmingButton>
              )}
            </div>
          </motion.div>

          {/* Progress Tracking */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl p-6 shadow-lg"
          >
            <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">
              Progress Meditation
            </h3>
            <div className="space-y-4">
              <CalmingProgress 
                progress={progress} 
                label={`Meditation Progress: ${progress}%`}
              />
              <CalmingButton
                onClick={simulateProgress}
                disabled={progress > 0 && progress < 100}
                className="w-full"
                data-testid="button-progress"
              >
                {progress === 100 ? 'Complete!' : 'Start Meditation'}
              </CalmingButton>
            </div>
          </motion.div>

          {/* Form Validation */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl p-6 shadow-lg md:col-span-2"
          >
            <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">
              Wellness Community Signup
            </h3>
            <form onSubmit={handleFormSubmit} className="space-y-4">
              <CalmingFormField error={formError} success={formSuccess}>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email for wellness tips"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 
                           bg-white dark:bg-gray-700 text-gray-800 dark:text-white
                           focus:ring-2 focus:ring-blue-400 focus:border-transparent
                           transition-all duration-200"
                  data-testid="input-email"
                />
              </CalmingFormField>
              
              <CalmingButton
                type="submit"
                className="w-full"
                data-testid="button-submit"
              >
                Join Our Wellness Community
              </CalmingButton>
            </form>
          </motion.div>

          {/* Ambient Elements Showcase */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6 }}
            className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl p-6 shadow-lg"
          >
            <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">
              Ambient Wellness
            </h3>
            <div className="text-center">
              <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">
                Notice the gentle floating elements in the background - they represent the calm presence of support always available to you.
              </p>
              <div className="flex justify-center space-x-4">
                <div className="floating">
                  <div className="w-8 h-8 bg-blue-200 dark:bg-blue-800 rounded-full flex items-center justify-center">
                    💙
                  </div>
                </div>
                <div className="floating" style={{ animationDelay: '2s' }}>
                  <div className="w-8 h-8 bg-green-200 dark:bg-green-800 rounded-full flex items-center justify-center">
                    🌱
                  </div>
                </div>
                <div className="floating" style={{ animationDelay: '4s' }}>
                  <div className="w-8 h-8 bg-yellow-200 dark:bg-yellow-800 rounded-full flex items-center justify-center">
                    ☀️
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-12 text-center"
        >
          <p className="text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            These micro-interactions are designed with mental health in mind - gentle, reassuring, and purposeful. 
            Each animation aims to reduce anxiety and promote a sense of calm and progress in your wellness journey.
          </p>
        </motion.div>
      </div>
    </div>
  );
}