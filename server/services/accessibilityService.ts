import { db } from "../db";
import { 
  accessibilityPreferences, 
  type InsertAccessibilityPreferences,
  type AccessibilityPreferences 
} from "../../shared/schema";
import { eq } from "drizzle-orm";

export class AccessibilityService {
  /**
   * Get user's accessibility preferences
   */
  async getUserPreferences(userId: string): Promise<AccessibilityPreferences | null> {
    const [preferences] = await db
      .select()
      .from(accessibilityPreferences)
      .where(eq(accessibilityPreferences.userId, userId));
    
    return preferences || null;
  }

  /**
   * Update user's accessibility preferences
   */
  async updatePreferences(userId: string, preferences: Partial<InsertAccessibilityPreferences>): Promise<AccessibilityPreferences> {
    const [result] = await db
      .insert(accessibilityPreferences)
      .values({
        userId,
        ...preferences
      })
      .onConflictDoUpdate({
        target: accessibilityPreferences.userId,
        set: {
          ...preferences,
          updatedAt: new Date()
        }
      })
      .returning();
    
    return result;
  }

  /**
   * Get accessibility CSS based on user preferences
   */
  generateAccessibilityCSS(preferences: AccessibilityPreferences): string {
    let css = '';
    
    // Font size adjustments
    if (preferences.fontSize) {
      const fontSizeMap = {
        small: '0.875rem',
        medium: '1rem',
        large: '1.25rem',
        extra_large: '1.5rem'
      };
      
      css += `
        .accessibility-font-size {
          font-size: ${fontSizeMap[preferences.fontSize as keyof typeof fontSizeMap]} !important;
        }
        .accessibility-font-size h1 { font-size: calc(${fontSizeMap[preferences.fontSize as keyof typeof fontSizeMap]} * 2) !important; }
        .accessibility-font-size h2 { font-size: calc(${fontSizeMap[preferences.fontSize as keyof typeof fontSizeMap]} * 1.75) !important; }
        .accessibility-font-size h3 { font-size: calc(${fontSizeMap[preferences.fontSize as keyof typeof fontSizeMap]} * 1.5) !important; }
        .accessibility-font-size button { font-size: ${fontSizeMap[preferences.fontSize as keyof typeof fontSizeMap]} !important; }
        .accessibility-font-size input { font-size: ${fontSizeMap[preferences.fontSize as keyof typeof fontSizeMap]} !important; }
      `;
    }
    
    // High contrast mode
    if (preferences.highContrast) {
      css += `
        .accessibility-high-contrast {
          filter: contrast(150%) !important;
        }
        .accessibility-high-contrast,
        .accessibility-high-contrast * {
          background-color: #000000 !important;
          color: #ffffff !important;
          border-color: #ffffff !important;
        }
        .accessibility-high-contrast button,
        .accessibility-high-contrast .btn {
          background-color: #ffffff !important;
          color: #000000 !important;
          border: 2px solid #ffffff !important;
        }
        .accessibility-high-contrast button:hover,
        .accessibility-high-contrast .btn:hover {
          background-color: #cccccc !important;
          color: #000000 !important;
        }
        .accessibility-high-contrast a {
          color: #ffff00 !important;
          text-decoration: underline !important;
        }
        .accessibility-high-contrast input,
        .accessibility-high-contrast textarea,
        .accessibility-high-contrast select {
          background-color: #ffffff !important;
          color: #000000 !important;
          border: 2px solid #ffffff !important;
        }
      `;
    }
    
    // Reduced motion
    if (preferences.reduceMotion) {
      css += `
        .accessibility-reduce-motion *,
        .accessibility-reduce-motion *::before,
        .accessibility-reduce-motion *::after {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
          scroll-behavior: auto !important;
        }
      `;
    }
    
    // Keyboard navigation enhancements
    if (preferences.keyboardNavigation) {
      css += `
        .accessibility-keyboard-nav *:focus {
          outline: 3px solid #0066cc !important;
          outline-offset: 2px !important;
          box-shadow: 0 0 0 5px rgba(0, 102, 204, 0.3) !important;
        }
        .accessibility-keyboard-nav button:focus,
        .accessibility-keyboard-nav a:focus,
        .accessibility-keyboard-nav input:focus,
        .accessibility-keyboard-nav textarea:focus,
        .accessibility-keyboard-nav select:focus {
          background-color: #e6f3ff !important;
          border-color: #0066cc !important;
        }
        .accessibility-keyboard-nav .skip-link {
          position: absolute;
          top: -40px;
          left: 6px;
          background: #000;
          color: #fff;
          padding: 8px;
          text-decoration: none;
          z-index: 10000;
        }
        .accessibility-keyboard-nav .skip-link:focus {
          top: 6px;
        }
      `;
    }
    
    return css;
  }

  /**
   * Generate accessibility attributes for HTML elements
   */
  generateAccessibilityAttributes(preferences: AccessibilityPreferences): {
    containerAttributes: Record<string, string>;
    globalClasses: string[];
  } {
    const containerAttributes: Record<string, string> = {};
    const globalClasses: string[] = [];
    
    // Screen reader support
    if (preferences.screenReader) {
      containerAttributes['aria-live'] = 'polite';
      containerAttributes['role'] = 'main';
    }
    
    // High contrast
    if (preferences.highContrast) {
      globalClasses.push('accessibility-high-contrast');
    }
    
    // Font size
    if (preferences.fontSize) {
      globalClasses.push('accessibility-font-size');
    }
    
    // Reduced motion
    if (preferences.reduceMotion) {
      globalClasses.push('accessibility-reduce-motion');
    }
    
    // Keyboard navigation
    if (preferences.keyboardNavigation) {
      globalClasses.push('accessibility-keyboard-nav');
    }
    
    return {
      containerAttributes,
      globalClasses
    };
  }

  /**
   * Validate content for accessibility compliance
   */
  validateAccessibility(htmlContent: string): {
    isCompliant: boolean;
    issues: Array<{
      type: string;
      severity: 'error' | 'warning' | 'info';
      message: string;
      line?: number;
    }>;
    score: number;
  } {
    const issues: Array<{
      type: string;
      severity: 'error' | 'warning' | 'info';
      message: string;
      line?: number;
    }> = [];
    
    // Check for missing alt text on images
    const imgTags = htmlContent.match(/<img[^>]*>/gi) || [];
    imgTags.forEach((img, index) => {
      if (!img.includes('alt=')) {
        issues.push({
          type: 'missing_alt_text',
          severity: 'error',
          message: `Image missing alt text for screen readers`,
          line: index + 1
        });
      }
    });
    
    // Check for missing form labels
    const inputTags = htmlContent.match(/<input[^>]*>/gi) || [];
    inputTags.forEach((input, index) => {
      if (!input.includes('aria-label=') && !input.includes('placeholder=')) {
        issues.push({
          type: 'missing_form_label',
          severity: 'error',
          message: `Form input missing accessible label`,
          line: index + 1
        });
      }
    });
    
    // Check for proper heading hierarchy
    const headings = htmlContent.match(/<h[1-6][^>]*>/gi) || [];
    let lastHeadingLevel = 0;
    headings.forEach((heading, index) => {
      const level = parseInt(heading.charAt(2));
      if (level > lastHeadingLevel + 1) {
        issues.push({
          type: 'heading_hierarchy',
          severity: 'warning',
          message: `Heading level ${level} skips levels (should be ${lastHeadingLevel + 1})`,
          line: index + 1
        });
      }
      lastHeadingLevel = level;
    });
    
    // Check for missing focus indicators
    const interactiveElements = htmlContent.match(/<(button|a|input|textarea|select)[^>]*>/gi) || [];
    interactiveElements.forEach((element, index) => {
      if (!element.includes('tabindex') && !element.includes('data-testid')) {
        issues.push({
          type: 'missing_focus_indicator',
          severity: 'warning',
          message: `Interactive element may need explicit focus management`,
          line: index + 1
        });
      }
    });
    
    // Check color contrast (basic check for explicit styles)
    if (htmlContent.includes('color:') && htmlContent.includes('background')) {
      // This is a simplified check - in production, use a proper color contrast analyzer
      issues.push({
        type: 'color_contrast',
        severity: 'info',
        message: `Verify color contrast meets WCAG AA standards (4.5:1 ratio)`,
      });
    }
    
    // Calculate accessibility score
    const errorCount = issues.filter(i => i.severity === 'error').length;
    const warningCount = issues.filter(i => i.severity === 'warning').length;
    const totalElements = imgTags.length + inputTags.length + headings.length + interactiveElements.length;
    
    let score = 100;
    if (totalElements > 0) {
      score = Math.max(0, 100 - (errorCount * 20) - (warningCount * 10));
    }
    
    return {
      isCompliant: errorCount === 0 && warningCount <= 2,
      issues,
      score
    };
  }

  /**
   * Generate screen reader friendly text for complex UI elements
   */
  generateScreenReaderText(element: {
    type: 'chart' | 'progress' | 'status' | 'notification';
    data?: any;
    value?: number;
    max?: number;
    status?: string;
    message?: string;
  }): string {
    switch (element.type) {
      case 'chart':
        return `Chart showing ${element.data?.title || 'data visualization'}. ${element.data?.description || ''}`;
      
      case 'progress':
        const percentage = element.max ? Math.round((element.value! / element.max) * 100) : element.value;
        return `Progress: ${percentage}% complete`;
      
      case 'status':
        return `Status: ${element.status}`;
      
      case 'notification':
        return `Notification: ${element.message}`;
      
      default:
        return '';
    }
  }

  /**
   * Get default accessibility preferences for new users
   */
  getDefaultPreferences(): InsertAccessibilityPreferences {
    return {
      fontSize: 'medium',
      highContrast: false,
      reduceMotion: false,
      screenReader: false,
      keyboardNavigation: false,
      voiceInput: false,
      audioDescriptions: false,
      language: 'en',
      textToSpeech: false
    };
  }
}

export const accessibilityService = new AccessibilityService();