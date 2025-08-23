// Style constants for NeuroBridge
export const COLORS = {
  primary: '#0d9488',
  primaryDark: '#0f766e',
  primaryDarker: '#134e4a',
  secondary: '#7c3aed',
  inactive: '#e2e8f0',
  inactiveDark: '#cbd5e1',
  inactiveDarker: '#94a3b8',
  text: '#1f2937',
  textSecondary: '#6b7280',
  textInactive: '#475569',
  danger: '#dc2626',
  success: '#059669',
  warning: '#d97706',
  info: '#0ea5e9',
} as const;

export const TAB_STYLES = {
  active: `
    background: linear-gradient(145deg, ${COLORS.primary}, ${COLORS.primaryDark}, ${COLORS.primaryDarker});
    color: white;
    transform: rotateX(-5deg) translateZ(20px);
    box-shadow: 
      0 8px 25px rgba(13, 148, 136, 0.4),
      0 4px 12px rgba(13, 148, 136, 0.2),
      inset 0 2px 0 rgba(255,255,255,0.2),
      inset 0 -2px 0 rgba(0,0,0,0.1);
  `,
  inactive: `
    background: linear-gradient(145deg, ${COLORS.inactive}, ${COLORS.inactiveDark}, ${COLORS.inactiveDarker});
    color: ${COLORS.textInactive};
    transform: rotateX(-5deg) translateZ(8px);
    box-shadow: 
      0 4px 15px rgba(148, 163, 184, 0.3),
      0 2px 8px rgba(148, 163, 184, 0.15),
      inset 0 2px 0 rgba(255,255,255,0.3),
      inset 0 -2px 0 rgba(0,0,0,0.05);
  `,
  hoverActive: `
    transform: rotateX(-8deg) translateZ(25px) scale(1.02);
    box-shadow: 
      0 12px 30px rgba(13, 148, 136, 0.5),
      0 6px 18px rgba(13, 148, 136, 0.3),
      inset 0 2px 0 rgba(255,255,255,0.3),
      inset 0 -2px 0 rgba(0,0,0,0.15);
  `,
  hoverInactive: `
    transform: rotateX(-8deg) translateZ(15px) scale(1.02);
    box-shadow: 
      0 6px 20px rgba(148, 163, 184, 0.4),
      0 3px 12px rgba(148, 163, 184, 0.25),
      inset 0 2px 0 rgba(255,255,255,0.4),
      inset 0 -2px 0 rgba(0,0,0,0.08);
  `,
  base: `
    padding: 16px 28px;
    border: none;
    border-radius: 12px 12px 4px 4px;
    cursor: pointer;
    font-weight: 600;
    font-size: 15px;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    position: relative;
    overflow: hidden;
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