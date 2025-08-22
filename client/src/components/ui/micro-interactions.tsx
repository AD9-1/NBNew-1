import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertCircle, Heart, Leaf, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';

// Breathing animation for calming effect
export const BreathingOrb = ({ size = 40, color = "bg-blue-400" }: { size?: number; color?: string }) => {
  return (
    <motion.div
      className={cn("rounded-full opacity-20", color)}
      style={{ width: size, height: size }}
      animate={{
        scale: [1, 1.2, 1],
        opacity: [0.2, 0.4, 0.2],
      }}
      transition={{
        duration: 4,
        repeat: Infinity,
        ease: "easeInOut"
      }}
    />
  );
};

// Gentle pulse for success states
export const SuccessPulse = ({ children, trigger }: { children: React.ReactNode; trigger: boolean }) => {
  return (
    <motion.div
      animate={trigger ? {
        scale: [1, 1.05, 1],
        boxShadow: [
          "0 0 0 0 rgba(34, 197, 94, 0)",
          "0 0 0 10px rgba(34, 197, 94, 0.1)",
          "0 0 0 0 rgba(34, 197, 94, 0)"
        ]
      } : {}}
      transition={{
        duration: 0.6,
        ease: "easeOut"
      }}
    >
      {children}
    </motion.div>
  );
};

// Calming shake for error states (gentle, not jarring)
export const GentleShake = ({ children, trigger }: { children: React.ReactNode; trigger: boolean }) => {
  return (
    <motion.div
      animate={trigger ? {
        x: [0, -2, 2, -2, 2, 0],
        boxShadow: [
          "0 0 0 0 rgba(239, 68, 68, 0)",
          "0 0 0 8px rgba(239, 68, 68, 0.1)",
          "0 0 0 0 rgba(239, 68, 68, 0)"
        ]
      } : {}}
      transition={{
        duration: 0.5,
        ease: "easeInOut"
      }}
    >
      {children}
    </motion.div>
  );
};

// Floating elements for ambient background
export const FloatingElements = () => {
  const elements = [
    { icon: Heart, delay: 0, duration: 8 },
    { icon: Leaf, delay: 2, duration: 10 },
    { icon: Sun, delay: 4, duration: 12 },
  ];

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {elements.map((Element, index) => (
        <motion.div
          key={index}
          className="absolute text-blue-200/10 dark:text-blue-400/10"
          style={{
            left: `${20 + index * 30}%`,
            top: `${10 + index * 20}%`,
          }}
          animate={{
            y: [-20, -40, -20],
            x: [-10, 10, -10],
            rotate: [0, 5, -5, 0],
            opacity: [0.1, 0.2, 0.1],
          }}
          transition={{
            duration: Element.duration,
            delay: Element.delay,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <Element.icon size={24} />
        </motion.div>
      ))}
    </div>
  );
};

// Toast notification with calming animations
interface ToastProps {
  type: 'success' | 'error' | 'info';
  message: string;
  isVisible: boolean;
  onClose: () => void;
}

export const CalmingToast = ({ type, message, isVisible, onClose }: ToastProps) => {
  const icons = {
    success: CheckCircle,
    error: AlertCircle,
    info: Heart,
  };

  const colors = {
    success: 'bg-green-50 border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-800 dark:text-green-300',
    error: 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-300',
    info: 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-300',
  };

  const Icon = icons[type];

  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(onClose, 4000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -50, scale: 0.9 }}
          transition={{
            type: "spring",
            stiffness: 100,
            damping: 15
          }}
          className={cn(
            "fixed top-4 right-4 z-50 p-4 rounded-lg border shadow-lg max-w-sm",
            colors[type]
          )}
        >
          <div className="flex items-start space-x-3">
            <motion.div
              animate={{
                scale: [1, 1.1, 1],
                rotate: type === 'success' ? [0, 5, -5, 0] : 0,
              }}
              transition={{
                duration: 0.6,
                ease: "easeOut"
              }}
            >
              <Icon size={20} />
            </motion.div>
            <div className="flex-1">
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="text-sm font-medium"
              >
                {message}
              </motion.p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              data-testid="toast-close"
            >
              ×
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Loading state with calming animation
export const CalmingLoader = ({ size = 40 }: { size?: number }) => {
  return (
    <div className="flex items-center justify-center">
      <motion.div
        className="relative"
        style={{ width: size, height: size }}
      >
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute border-2 border-blue-400/30 rounded-full"
            style={{
              width: size - i * 8,
              height: size - i * 8,
              top: i * 4,
              left: i * 4,
            }}
            animate={{
              rotate: 360,
              scale: [1, 1.1, 1],
            }}
            transition={{
              rotate: {
                duration: 2 + i * 0.5,
                repeat: Infinity,
                ease: "linear"
              },
              scale: {
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 0.2
              }
            }}
          />
        ))}
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          animate={{
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <Heart size={size / 3} className="text-blue-500" />
        </motion.div>
      </motion.div>
    </div>
  );
};

// Button with calming hover and press animations
export const CalmingButton = ({ 
  children, 
  onClick, 
  variant = 'primary',
  disabled = false,
  className = '',
  ...props 
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'success' | 'danger';
  disabled?: boolean;
  className?: string;
  [key: string]: any;
}) => {
  const variants = {
    primary: 'bg-blue-500 hover:bg-blue-600 text-white',
    secondary: 'bg-gray-200 hover:bg-gray-300 text-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-white',
    success: 'bg-green-500 hover:bg-green-600 text-white',
    danger: 'bg-red-500 hover:bg-red-600 text-white',
  };

  return (
    <motion.button
      whileHover={!disabled ? { 
        scale: 1.02,
        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)"
      } : {}}
      whileTap={!disabled ? { 
        scale: 0.98,
        transition: { duration: 0.1 }
      } : {}}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "px-4 py-2 rounded-lg font-medium transition-all duration-200",
        "focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-opacity-50",
        disabled && "opacity-50 cursor-not-allowed",
        variants[variant],
        className
      )}
      {...props}
    >
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
      >
        {children}
      </motion.span>
    </motion.button>
  );
};

// Form field with validation animations
export const CalmingFormField = ({ 
  error, 
  success, 
  children 
}: { 
  error?: string; 
  success?: boolean; 
  children: React.ReactNode;
}) => {
  return (
    <div className="relative">
      <GentleShake trigger={!!error}>
        <SuccessPulse trigger={success || false}>
          {children}
        </SuccessPulse>
      </GentleShake>
      
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="mt-1 text-sm text-red-600 dark:text-red-400"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Progress indicator with breathing animation
export const CalmingProgress = ({ progress, label }: { progress: number; label?: string }) => {
  return (
    <div className="w-full">
      {label && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-sm text-gray-600 dark:text-gray-400 mb-2"
        >
          {label}
        </motion.div>
      )}
      
      <div className="relative h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{
            duration: 0.8,
            ease: "easeOut"
          }}
        />
        
        <motion.div
          className="absolute inset-0 bg-blue-400/20"
          animate={{
            opacity: [0, 0.5, 0],
            scaleX: [1, 1.05, 1],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      </div>
    </div>
  );
};