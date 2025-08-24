import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface EmotionalState {
  mood: 'calm' | 'energetic' | 'anxious' | 'happy' | 'sad' | 'focused' | 'stressed';
  intensity: number; // 0-100
}

interface AnimationProps {
  emotionalState: EmotionalState;
  isActive?: boolean;
  size?: 'small' | 'medium' | 'large';
  className?: string;
}

// Breathing Animation Component
export function BreathingAnimation({ emotionalState, isActive = true, size = 'medium', className = '' }: AnimationProps) {
  const sizeMap = {
    small: 'w-16 h-16',
    medium: 'w-24 h-24',
    large: 'w-32 h-32'
  };

  // Adjust breathing rate based on emotional state
  const getBreathingDuration = () => {
    switch (emotionalState.mood) {
      case 'anxious':
      case 'stressed':
        return 2 - (emotionalState.intensity * 0.01); // Faster when more intense
      case 'calm':
        return 4 + (emotionalState.intensity * 0.02); // Slower when more calm
      case 'energetic':
        return 2.5;
      default:
        return 3;
    }
  };

  const getBreathingColors = () => {
    switch (emotionalState.mood) {
      case 'calm':
        return ['rgba(59, 130, 246, 0.3)', 'rgba(147, 197, 253, 0.6)'];
      case 'anxious':
      case 'stressed':
        return ['rgba(239, 68, 68, 0.3)', 'rgba(252, 165, 165, 0.6)'];
      case 'happy':
        return ['rgba(34, 197, 94, 0.3)', 'rgba(134, 239, 172, 0.6)'];
      case 'energetic':
        return ['rgba(245, 158, 11, 0.3)', 'rgba(251, 191, 36, 0.6)'];
      case 'sad':
        return ['rgba(107, 114, 128, 0.3)', 'rgba(156, 163, 175, 0.6)'];
      default:
        return ['rgba(139, 92, 246, 0.3)', 'rgba(196, 181, 253, 0.6)'];
    }
  };

  const duration = getBreathingDuration();
  const [color1, color2] = getBreathingColors();

  return (
    <div className={`${sizeMap[size]} ${className} relative flex items-center justify-center`} data-testid="breathing-animation">
      <AnimatePresence>
        {isActive && (
          <>
            {/* Outer breathing circle */}
            <motion.div
              className="absolute rounded-full"
              style={{ background: `radial-gradient(circle, ${color2}, ${color1})` }}
              animate={{
                scale: [1, 1.4, 1],
                opacity: [0.6, 0.3, 0.6],
              }}
              transition={{
                duration: duration,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              initial={{ scale: 1, opacity: 0.6 }}
              exit={{ scale: 0, opacity: 0 }}
            />
            
            {/* Inner breathing circle */}
            <motion.div
              className="absolute w-3/4 h-3/4 rounded-full"
              style={{ background: `radial-gradient(circle, ${color1}, ${color2})` }}
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.8, 0.5, 0.8],
              }}
              transition={{
                duration: duration,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.2
              }}
              initial={{ scale: 1, opacity: 0.8 }}
              exit={{ scale: 0, opacity: 0 }}
            />

            {/* Center icon */}
            <motion.div
              className="relative z-10 text-white font-semibold text-xs flex items-center justify-center"
              animate={{
                scale: [1, 1.1, 1],
              }}
              transition={{
                duration: duration,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              🫁
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Screen reader text */}
      <span className="sr-only">
        Breathing animation for {emotionalState.mood} state, {duration} second cycle
      </span>
    </div>
  );
}

// Mood Ripple Animation
export function MoodRipple({ emotionalState, isActive = true, size = 'medium', className = '' }: AnimationProps) {
  const sizeMap = {
    small: 'w-20 h-20',
    medium: 'w-32 h-32',
    large: 'w-48 h-48'
  };

  const getMoodColor = () => {
    switch (emotionalState.mood) {
      case 'happy':
        return '#fbbf24'; // yellow
      case 'calm':
        return '#3b82f6'; // blue
      case 'energetic':
        return '#f97316'; // orange
      case 'sad':
        return '#6b7280'; // gray
      case 'anxious':
      case 'stressed':
        return '#ef4444'; // red
      case 'focused':
        return '#8b5cf6'; // purple
      default:
        return '#10b981'; // emerald
    }
  };

  const getRippleCount = () => {
    return Math.max(2, Math.floor(emotionalState.intensity / 25) + 1);
  };

  const color = getMoodColor();
  const rippleCount = getRippleCount();

  return (
    <div className={`${sizeMap[size]} ${className} relative flex items-center justify-center`} data-testid="mood-ripple">
      <AnimatePresence>
        {isActive && (
          <>
            {Array.from({ length: rippleCount }).map((_, index) => (
              <motion.div
                key={index}
                className="absolute rounded-full border-2"
                style={{ borderColor: color }}
                animate={{
                  scale: [0, 1.5, 2],
                  opacity: [1, 0.5, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: index * 0.4,
                  ease: "easeOut"
                }}
                initial={{ scale: 0, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
              />
            ))}
            
            {/* Center mood indicator */}
            <motion.div
              className="relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-white font-bold"
              style={{ backgroundColor: color }}
              animate={{
                scale: [1, 1.1, 1],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              {emotionalState.mood === 'happy' && '😊'}
              {emotionalState.mood === 'calm' && '😌'}
              {emotionalState.mood === 'energetic' && '⚡'}
              {emotionalState.mood === 'sad' && '😔'}
              {(emotionalState.mood === 'anxious' || emotionalState.mood === 'stressed') && '😰'}
              {emotionalState.mood === 'focused' && '🎯'}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <span className="sr-only">
        Mood visualization showing {emotionalState.mood} state with {emotionalState.intensity}% intensity
      </span>
    </div>
  );
}

// Floating Particles Animation
export function FloatingParticles({ emotionalState, isActive = true, className = '' }: AnimationProps) {
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; size: number; delay: number }>>([]);

  useEffect(() => {
    const particleCount = Math.floor(emotionalState.intensity / 10) + 3;
    const newParticles = Array.from({ length: particleCount }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 6 + 4,
      delay: Math.random() * 2
    }));
    setParticles(newParticles);
  }, [emotionalState.intensity]);

  const getParticleColor = () => {
    switch (emotionalState.mood) {
      case 'happy':
        return '#fde047';
      case 'calm':
        return '#67e8f9';
      case 'energetic':
        return '#fb923c';
      case 'sad':
        return '#9ca3af';
      case 'anxious':
      case 'stressed':
        return '#fca5a5';
      case 'focused':
        return '#c4b5fd';
      default:
        return '#86efac';
    }
  };

  const getMovementPattern = () => {
    switch (emotionalState.mood) {
      case 'calm':
        return { 
          y: [-5, 5, -5],
          transition: { duration: 4, repeat: Infinity, ease: "easeInOut" }
        };
      case 'energetic':
        return {
          y: [-10, 10, -10],
          x: [-3, 3, -3],
          transition: { duration: 1, repeat: Infinity, ease: "easeInOut" }
        };
      case 'anxious':
      case 'stressed':
        return {
          x: [-8, 8, -8],
          y: [-4, 4, -4],
          transition: { duration: 0.5, repeat: Infinity, ease: "easeInOut" }
        };
      default:
        return {
          y: [-7, 7, -7],
          transition: { duration: 3, repeat: Infinity, ease: "easeInOut" }
        };
    }
  };

  const color = getParticleColor();
  const movement = getMovementPattern();

  return (
    <div className={`relative w-full h-32 overflow-hidden ${className}`} data-testid="floating-particles">
      <AnimatePresence>
        {isActive && particles.map((particle) => (
          <motion.div
            key={particle.id}
            className="absolute rounded-full"
            style={{
              backgroundColor: color,
              width: particle.size,
              height: particle.size,
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              opacity: 0.6,
            }}
            animate={movement}
            initial={{ 
              scale: 0,
              opacity: 0
            }}
            exit={{ 
              scale: 0,
              opacity: 0
            }}
            transition={{
              ...movement.transition,
              delay: particle.delay,
            }}
          />
        ))}
      </AnimatePresence>
      
      <span className="sr-only">
        Floating particles representing {emotionalState.mood} emotional state
      </span>
    </div>
  );
}

// Heartbeat Animation
export function HeartbeatAnimation({ emotionalState, isActive = true, size = 'medium', className = '' }: AnimationProps) {
  const sizeMap = {
    small: 'text-2xl',
    medium: 'text-4xl',
    large: 'text-6xl'
  };

  const getHeartbeatRate = () => {
    switch (emotionalState.mood) {
      case 'anxious':
      case 'stressed':
        return 0.6 - (emotionalState.intensity * 0.002); // Faster when more stressed
      case 'calm':
        return 1.2 + (emotionalState.intensity * 0.008); // Slower when more calm
      case 'energetic':
        return 0.8;
      case 'happy':
        return 1.0;
      default:
        return 1.1;
    }
  };

  const getHeartColor = () => {
    switch (emotionalState.mood) {
      case 'happy':
        return 'text-pink-500';
      case 'calm':
        return 'text-blue-500';
      case 'energetic':
        return 'text-orange-500';
      case 'anxious':
      case 'stressed':
        return 'text-red-500';
      case 'sad':
        return 'text-gray-500';
      default:
        return 'text-red-400';
    }
  };

  const duration = getHeartbeatRate();
  const colorClass = getHeartColor();

  return (
    <div className={`${className} flex items-center justify-center`} data-testid="heartbeat-animation">
      <AnimatePresence>
        {isActive && (
          <motion.div
            className={`${sizeMap[size]} ${colorClass}`}
            animate={{
              scale: [1, 1.2, 1, 1.1, 1],
            }}
            transition={{
              duration: duration,
              repeat: Infinity,
              ease: "easeInOut",
              times: [0, 0.3, 0.5, 0.7, 1]
            }}
            initial={{ scale: 1 }}
            exit={{ scale: 0, opacity: 0 }}
          >
            ❤️
          </motion.div>
        )}
      </AnimatePresence>
      
      <span className="sr-only">
        Heartbeat animation reflecting {emotionalState.mood} state at {Math.round(60 / duration)} beats per minute
      </span>
    </div>
  );
}

// Combined Emotional Visualization Component
interface EmotionalVisualizationProps {
  emotionalState: EmotionalState;
  animationType?: 'breathing' | 'ripple' | 'particles' | 'heartbeat' | 'auto';
  isActive?: boolean;
  size?: 'small' | 'medium' | 'large';
  className?: string;
}

export function EmotionalVisualization({ 
  emotionalState, 
  animationType = 'auto', 
  isActive = true, 
  size = 'medium', 
  className = '' 
}: EmotionalVisualizationProps) {
  
  const getAutoAnimationType = () => {
    switch (emotionalState.mood) {
      case 'anxious':
      case 'stressed':
        return 'breathing';
      case 'calm':
        return 'ripple';
      case 'energetic':
        return 'particles';
      case 'happy':
        return 'heartbeat';
      default:
        return 'breathing';
    }
  };

  const actualAnimationType = animationType === 'auto' ? getAutoAnimationType() : animationType;

  const renderAnimation = () => {
    const props = { emotionalState, isActive, size, className };
    
    switch (actualAnimationType) {
      case 'breathing':
        return <BreathingAnimation {...props} />;
      case 'ripple':
        return <MoodRipple {...props} />;
      case 'particles':
        return <FloatingParticles {...props} />;
      case 'heartbeat':
        return <HeartbeatAnimation {...props} />;
      default:
        return <BreathingAnimation {...props} />;
    }
  };

  return (
    <div 
      className={`relative ${className}`} 
      data-testid="emotional-visualization"
      aria-label={`Emotional state visualization showing ${emotionalState.mood} mood with ${actualAnimationType} animation`}
    >
      {renderAnimation()}
    </div>
  );
}

export type { EmotionalState, AnimationProps, EmotionalVisualizationProps };