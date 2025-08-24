// Common constants and enums used across the application

export const RISK_LEVELS = {
  none: 'none',
  mild: 'mild', 
  moderate: 'moderate',
  high: 'high'
} as const;

export const ASSESSMENT_TYPES = {
  PHQ9: 'PHQ-9',
  GAD7: 'GAD-7',
  PCPTSD5: 'PC-PTSD-5',
  BDIII: 'BDI-II',
  CHAT_ANALYSIS: 'CHAT_ANALYSIS'
} as const;

export const RISK_COLOR_MAP = {
  [RISK_LEVELS.none]: '#10b981',
  [RISK_LEVELS.mild]: '#f59e0b',
  [RISK_LEVELS.moderate]: '#f97316',
  [RISK_LEVELS.high]: '#dc2626'
} as const;

export type RiskLevel = keyof typeof RISK_LEVELS;
export type AssessmentType = typeof ASSESSMENT_TYPES[keyof typeof ASSESSMENT_TYPES];