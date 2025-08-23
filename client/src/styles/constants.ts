// Style constants for NeuroBridge - Modern Mental Wellness Design
export const COLORS = {
  primary: '#7dd3fc',        // Soft sky blue - calming and trustworthy
  primaryDark: '#38bdf8',    // Medium sky blue
  primaryDarker: '#0284c7',  // Deeper blue for depth
  secondary: '#86efac',      // Soft mint green - healing and balance
  accent: '#c4b5fd',         // Soft lavender - peaceful and soothing
  
  // Wellness state colors
  inactive: '#f1f5f9',       // Very soft blue-gray
  inactiveDark: '#e2e8f0',   // Light gray
  inactiveDarker: '#cbd5e1', // Medium gray
  
  // Traffic light stress indicators (calming versions)
  stressLow: '#a7f3d0',      // Soft green - calm state
  stressMed: '#fde68a',      // Soft yellow - alert state  
  stressHigh: '#fecaca',     // Soft coral - high stress (not alarming)
  
  // Text colors - warmer and gentler
  text: '#374151',           // Warm dark gray - readable but not harsh
  textSecondary: '#9ca3af',  // Soft gray - gentle secondary text
  textInactive: '#6b7280',   // Medium gray for inactive states
  
  // Status colors - softer and more supportive
  danger: '#f87171',         // Soft red - supportive not alarming
  success: '#6ee7b7',        // Soft green - positive well-being
  warning: '#fde68a',        // Soft yellow - gentle attention
  info: '#7dd3fc',           // Soft blue - informational
} as const;

// Modern design system for mental wellness
export const SPACING = {
  xs: '0.25rem',    // 4px
  sm: '0.5rem',     // 8px  
  md: '1rem',       // 16px
  lg: '1.5rem',     // 24px
  xl: '2rem',       // 32px
  xxl: '3rem'       // 48px
} as const;

export const SHADOWS = {
  soft: '0 1px 3px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.05)',
  medium: '0 4px 6px rgba(0, 0, 0, 0.05), 0 2px 4px rgba(0, 0, 0, 0.03)',
  large: '0 10px 15px rgba(0, 0, 0, 0.05), 0 4px 6px rgba(0, 0, 0, 0.03)',
  xl: '0 20px 25px rgba(0, 0, 0, 0.08), 0 10px 10px rgba(0, 0, 0, 0.02)'
} as const;

export const RADIUS = {
  sm: '0.5rem',     // 8px - gentle curves
  md: '0.75rem',    // 12px - medium curves
  lg: '1rem',       // 16px - large curves
  xl: '1.5rem',     // 24px - extra large
  xxl: '2rem'       // 32px - very rounded
} as const;

export const TAB_STYLES = {
  active: `
    background: linear-gradient(135deg, ${COLORS.primary}, ${COLORS.primaryDark});
    color: white;
    transform: translateY(-2px);
    box-shadow: ${SHADOWS.medium};
    border-radius: ${RADIUS.lg};
  `,
  inactive: `
    background: ${COLORS.inactive};
    color: ${COLORS.textInactive};
    transform: translateY(0px);
    box-shadow: ${SHADOWS.soft};
    border-radius: ${RADIUS.lg};
  `,
  hoverActive: `
    transform: translateY(-3px);
    box-shadow: ${SHADOWS.large};
  `,
  hoverInactive: `
    transform: translateY(-1px);
    box-shadow: ${SHADOWS.medium};
    background: ${COLORS.inactiveDark};
  `,
  base: `
    padding: ${SPACING.lg} ${SPACING.xl};
    border: none;
    cursor: pointer;
    font-weight: 600;
    font-size: 15px;
    transition: all 0.2s ease-out;
    position: relative;
    font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif;
  `
} as const;

export const HOVER_EVENTS = {
  mouseOver: (isActive: boolean): string => `
    if (!this.style.background.includes('0d9488')) {
      this.style.cssText += '${TAB_STYLES.hoverInactive}';
      const overlay = this.querySelector('div');
      if (overlay) overlay.style.opacity = '0.6';
    } else {
      this.style.cssText += '${TAB_STYLES.hoverActive}';
    }
  `,
  mouseOut: (isActive: boolean): string => `
    if (!this.style.background.includes('0d9488')) {
      this.style.cssText = '${TAB_STYLES.base}${TAB_STYLES.inactive}';
      const overlay = this.querySelector('div');
      if (overlay) overlay.style.opacity = '0';
    } else {
      this.style.cssText = '${TAB_STYLES.base}${TAB_STYLES.active}';
    }
  `
};