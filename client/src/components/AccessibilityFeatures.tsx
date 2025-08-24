import React, { useEffect } from 'react';

// Accessibility utilities and enhancements
export const AccessibilityFeatures = {
  // Skip links for keyboard navigation
  addSkipLinks: () => {
    const skipLink = document.createElement('a');
    skipLink.href = '#main-content';
    skipLink.textContent = 'Skip to main content';
    skipLink.className = 'sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-primary text-white px-4 py-2 rounded z-50';
    skipLink.setAttribute('tabindex', '0');
    document.body.insertBefore(skipLink, document.body.firstChild);
  },

  // ARIA live regions for dynamic content
  createLiveRegions: () => {
    // Polite announcements (non-urgent)
    const politeRegion = document.createElement('div');
    politeRegion.setAttribute('aria-live', 'polite');
    politeRegion.setAttribute('aria-atomic', 'true');
    politeRegion.className = 'sr-only';
    politeRegion.id = 'polite-announcements';
    document.body.appendChild(politeRegion);

    // Assertive announcements (urgent)
    const assertiveRegion = document.createElement('div');
    assertiveRegion.setAttribute('aria-live', 'assertive');
    assertiveRegion.setAttribute('aria-atomic', 'true');
    assertiveRegion.className = 'sr-only';
    assertiveRegion.id = 'assertive-announcements';
    document.body.appendChild(assertiveRegion);

    // Status announcements
    const statusRegion = document.createElement('div');
    statusRegion.setAttribute('role', 'status');
    statusRegion.setAttribute('aria-live', 'polite');
    statusRegion.className = 'sr-only';
    statusRegion.id = 'status-announcements';
    document.body.appendChild(statusRegion);
  },

  // Announce messages to screen readers
  announce: (message: string, priority: 'polite' | 'assertive' | 'status' = 'polite') => {
    const regionId = priority === 'assertive' ? 'assertive-announcements' : 
                    priority === 'status' ? 'status-announcements' : 'polite-announcements';
    
    const region = document.getElementById(regionId);
    if (region) {
      region.textContent = message;
      // Clear after announcement
      setTimeout(() => {
        region.textContent = '';
      }, 1000);
    }
  },

  // Focus management
  focusManagement: {
    // Trap focus within an element
    trapFocus: (element: HTMLElement) => {
      const focusableElements = element.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      const firstFocusableElement = focusableElements[0] as HTMLElement;
      const lastFocusableElement = focusableElements[focusableElements.length - 1] as HTMLElement;

      const handleTabKey = (e: KeyboardEvent) => {
        if (e.key === 'Tab') {
          if (e.shiftKey) {
            if (document.activeElement === firstFocusableElement) {
              lastFocusableElement.focus();
              e.preventDefault();
            }
          } else {
            if (document.activeElement === lastFocusableElement) {
              firstFocusableElement.focus();
              e.preventDefault();
            }
          }
        }
        if (e.key === 'Escape') {
          element.setAttribute('tabindex', '-1');
          element.focus();
        }
      };

      element.addEventListener('keydown', handleTabKey);
      firstFocusableElement.focus();

      return () => element.removeEventListener('keydown', handleTabKey);
    },

    // Move focus to element
    moveFocusTo: (selector: string, announce?: string) => {
      const element = document.querySelector(selector) as HTMLElement;
      if (element) {
        element.focus();
        if (announce) {
          AccessibilityFeatures.announce(announce, 'assertive');
        }
      }
    },

    // Save and restore focus
    saveFocus: () => document.activeElement as HTMLElement,
    restoreFocus: (element: HTMLElement) => element?.focus?.()
  },

  // Keyboard shortcuts
  keyboardShortcuts: {
    init: () => {
      document.addEventListener('keydown', (e) => {
        // Alt + M: Main navigation
        if (e.altKey && e.key === 'm') {
          e.preventDefault();
          AccessibilityFeatures.focusManagement.moveFocusTo('[role="navigation"] button', 'Main navigation focused');
        }

        // Alt + C: Chat section
        if (e.altKey && e.key === 'c') {
          e.preventDefault();
          AccessibilityFeatures.focusManagement.moveFocusTo('#chat-tab', 'Chat section focused');
        }

        // Alt + A: Assessments section
        if (e.altKey && e.key === 'a') {
          e.preventDefault();
          AccessibilityFeatures.focusManagement.moveFocusTo('#assessments-tab', 'Assessments section focused');
        }

        // Alt + P: Progress section
        if (e.altKey && e.key === 'p') {
          e.preventDefault();
          AccessibilityFeatures.focusManagement.moveFocusTo('#progress-tab', 'Progress section focused');
        }

        // Alt + H: Help/Crisis resources
        if (e.altKey && e.key === 'h') {
          e.preventDefault();
          AccessibilityFeatures.focusManagement.moveFocusTo('[data-testid="crisis-help-button"]', 'Crisis help resources focused');
        }

        // Escape: Close modals/dropdowns
        if (e.key === 'Escape') {
          const openModal = document.querySelector('[role="dialog"]:not([aria-hidden="true"])');
          if (openModal) {
            const closeButton = openModal.querySelector('[aria-label*="close"], .close-button');
            if (closeButton) {
              (closeButton as HTMLElement).click();
            }
          }
        }
      });
    }
  },

  // Color contrast and visual accessibility
  visualAccessibility: {
    // High contrast mode detection
    checkHighContrast: () => {
      return window.matchMedia('(prefers-contrast: high)').matches;
    },

    // Reduced motion detection
    checkReducedMotion: () => {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    },

    // Apply accessibility preferences
    applyPreferences: () => {
      if (AccessibilityFeatures.visualAccessibility.checkHighContrast()) {
        document.documentElement.classList.add('high-contrast');
      }
      
      if (AccessibilityFeatures.visualAccessibility.checkReducedMotion()) {
        document.documentElement.classList.add('reduced-motion');
      }
    }
  },

  // Form accessibility enhancements
  formAccessibility: {
    // Associate labels with form controls
    associateLabels: () => {
      const inputs = document.querySelectorAll('input, select, textarea');
      inputs.forEach((input, index) => {
        if (!input.getAttribute('aria-label') && !input.getAttribute('aria-labelledby')) {
          const label = document.querySelector(`label[for="${input.id}"]`);
          if (!label) {
            const placeholder = input.getAttribute('placeholder');
            if (placeholder) {
              input.setAttribute('aria-label', placeholder);
            }
          }
        }

        // Add required indicators
        if (input.hasAttribute('required')) {
          const label = document.querySelector(`label[for="${input.id}"]`);
          if (label && !label.textContent?.includes('*')) {
            label.innerHTML += ' <span aria-label="required" class="text-red-500">*</span>';
          }
        }
      });
    },

    // Error handling
    handleFormErrors: (errors: { [key: string]: string }) => {
      Object.entries(errors).forEach(([fieldName, errorMessage]) => {
        const field = document.querySelector(`[name="${fieldName}"]`) as HTMLElement;
        if (field) {
          field.setAttribute('aria-invalid', 'true');
          
          let errorId = `${fieldName}-error`;
          let errorElement = document.getElementById(errorId);
          
          if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.id = errorId;
            errorElement.className = 'text-red-600 text-sm mt-1';
            errorElement.setAttribute('role', 'alert');
            field.parentNode?.insertBefore(errorElement, field.nextSibling);
          }
          
          errorElement.textContent = errorMessage;
          field.setAttribute('aria-describedby', errorId);
          
          // Announce error
          AccessibilityFeatures.announce(`Error in ${fieldName}: ${errorMessage}`, 'assertive');
        }
      });
    }
  },

  // Initialize all accessibility features
  initialize: () => {
    AccessibilityFeatures.addSkipLinks();
    AccessibilityFeatures.createLiveRegions();
    AccessibilityFeatures.keyboardShortcuts.init();
    AccessibilityFeatures.visualAccessibility.applyPreferences();
    
    // Initialize after DOM is loaded
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        AccessibilityFeatures.formAccessibility.associateLabels();
      });
    } else {
      AccessibilityFeatures.formAccessibility.associateLabels();
    }

    console.log('[A11y] Accessibility features initialized');
  }
};

// React component for accessibility status
export function AccessibilityStatus() {
  useEffect(() => {
    AccessibilityFeatures.initialize();
  }, []);

  return (
    <div className="sr-only" id="accessibility-status">
      <h2>Accessibility Features Active</h2>
      <p>NeuroBridge includes comprehensive accessibility support:</p>
      <ul>
        <li>Keyboard navigation with Alt+M for main menu</li>
        <li>Screen reader compatibility</li>
        <li>High contrast and reduced motion support</li>
        <li>Focus management and skip links</li>
        <li>ARIA labels and live regions</li>
      </ul>
      <p>Press Alt+H for crisis help resources</p>
    </div>
  );
}