export interface AssessmentQuestion {
  id: string;
  text: string;
  options: { value: number; label: string }[];
}

export interface AssessmentResult {
  score: number;
  riskLevel: "none" | "mild" | "moderate" | "high";
  interpretation: string;
  recommendations: string[];
}

// PHQ-9 Assessment
export const PHQ9_QUESTIONS: AssessmentQuestion[] = [
  {
    id: "phq9_1",
    text: "Little interest or pleasure in doing things",
    options: [
      { value: 0, label: "Not at all" },
      { value: 1, label: "Several days" },
      { value: 2, label: "More than half the days" },
      { value: 3, label: "Nearly every day" },
    ],
  },
  {
    id: "phq9_2",
    text: "Feeling down, depressed, or hopeless",
    options: [
      { value: 0, label: "Not at all" },
      { value: 1, label: "Several days" },
      { value: 2, label: "More than half the days" },
      { value: 3, label: "Nearly every day" },
    ],
  },
  {
    id: "phq9_3",
    text: "Trouble falling or staying asleep, or sleeping too much",
    options: [
      { value: 0, label: "Not at all" },
      { value: 1, label: "Several days" },
      { value: 2, label: "More than half the days" },
      { value: 3, label: "Nearly every day" },
    ],
  },
  {
    id: "phq9_4",
    text: "Feeling tired or having little energy",
    options: [
      { value: 0, label: "Not at all" },
      { value: 1, label: "Several days" },
      { value: 2, label: "More than half the days" },
      { value: 3, label: "Nearly every day" },
    ],
  },
  {
    id: "phq9_5",
    text: "Poor appetite or overeating",
    options: [
      { value: 0, label: "Not at all" },
      { value: 1, label: "Several days" },
      { value: 2, label: "More than half the days" },
      { value: 3, label: "Nearly every day" },
    ],
  },
  {
    id: "phq9_6",
    text: "Feeling bad about yourself — or that you are a failure or have let yourself or your family down",
    options: [
      { value: 0, label: "Not at all" },
      { value: 1, label: "Several days" },
      { value: 2, label: "More than half the days" },
      { value: 3, label: "Nearly every day" },
    ],
  },
  {
    id: "phq9_7",
    text: "Trouble concentrating on things, such as reading the newspaper or watching television",
    options: [
      { value: 0, label: "Not at all" },
      { value: 1, label: "Several days" },
      { value: 2, label: "More than half the days" },
      { value: 3, label: "Nearly every day" },
    ],
  },
  {
    id: "phq9_8",
    text: "Moving or speaking so slowly that other people could have noticed? Or the opposite — being so fidgety or restless that you have been moving around a lot more than usual",
    options: [
      { value: 0, label: "Not at all" },
      { value: 1, label: "Several days" },
      { value: 2, label: "More than half the days" },
      { value: 3, label: "Nearly every day" },
    ],
  },
  {
    id: "phq9_9",
    text: "Thoughts that you would be better off dead or of hurting yourself in some way",
    options: [
      { value: 0, label: "Not at all" },
      { value: 1, label: "Several days" },
      { value: 2, label: "More than half the days" },
      { value: 3, label: "Nearly every day" },
    ],
  },
];

export function scorePHQ9(responses: Record<string, number>): AssessmentResult {
  const score = Object.values(responses).reduce((sum, value) => sum + value, 0);
  
  let riskLevel: "none" | "mild" | "moderate" | "high";
  let interpretation: string;
  let recommendations: string[];

  if (score <= 4) {
    riskLevel = "none";
    interpretation = "Minimal depression symptoms";
    recommendations = [
      "Continue current self-care practices",
      "Maintain regular exercise and sleep schedule",
      "Consider mindfulness or meditation practices",
    ];
  } else if (score <= 9) {
    riskLevel = "mild";
    interpretation = "Mild depression symptoms";
    recommendations = [
      "Consider counseling or therapy",
      "Engage in regular physical activity",
      "Practice stress management techniques",
      "Maintain social connections",
    ];
  } else if (score <= 14) {
    riskLevel = "moderate";
    interpretation = "Moderate depression symptoms";
    recommendations = [
      "Seek professional mental health support",
      "Consider therapy or counseling",
      "Discuss treatment options with healthcare provider",
      "Increase self-care and support system engagement",
    ];
  } else {
    riskLevel = "high";
    interpretation = "Severe depression symptoms";
    recommendations = [
      "Seek immediate professional help",
      "Contact your healthcare provider or mental health professional",
      "Consider emergency services if experiencing thoughts of self-harm",
      "Engage family/friends for additional support",
    ];
  }

  return { score, riskLevel, interpretation, recommendations };
}

// GAD-7 Assessment
export const GAD7_QUESTIONS: AssessmentQuestion[] = [
  {
    id: "gad7_1",
    text: "Feeling nervous, anxious, or on edge",
    options: [
      { value: 0, label: "Not at all" },
      { value: 1, label: "Several days" },
      { value: 2, label: "More than half the days" },
      { value: 3, label: "Nearly every day" },
    ],
  },
  {
    id: "gad7_2",
    text: "Not being able to stop or control worrying",
    options: [
      { value: 0, label: "Not at all" },
      { value: 1, label: "Several days" },
      { value: 2, label: "More than half the days" },
      { value: 3, label: "Nearly every day" },
    ],
  },
  {
    id: "gad7_3",
    text: "Worrying too much about different things",
    options: [
      { value: 0, label: "Not at all" },
      { value: 1, label: "Several days" },
      { value: 2, label: "More than half the days" },
      { value: 3, label: "Nearly every day" },
    ],
  },
  {
    id: "gad7_4",
    text: "Trouble relaxing",
    options: [
      { value: 0, label: "Not at all" },
      { value: 1, label: "Several days" },
      { value: 2, label: "More than half the days" },
      { value: 3, label: "Nearly every day" },
    ],
  },
  {
    id: "gad7_5",
    text: "Being so restless that it is hard to sit still",
    options: [
      { value: 0, label: "Not at all" },
      { value: 1, label: "Several days" },
      { value: 2, label: "More than half the days" },
      { value: 3, label: "Nearly every day" },
    ],
  },
  {
    id: "gad7_6",
    text: "Becoming easily annoyed or irritable",
    options: [
      { value: 0, label: "Not at all" },
      { value: 1, label: "Several days" },
      { value: 2, label: "More than half the days" },
      { value: 3, label: "Nearly every day" },
    ],
  },
  {
    id: "gad7_7",
    text: "Feeling afraid as if something awful might happen",
    options: [
      { value: 0, label: "Not at all" },
      { value: 1, label: "Several days" },
      { value: 2, label: "More than half the days" },
      { value: 3, label: "Nearly every day" },
    ],
  },
];

export function scoreGAD7(responses: Record<string, number>): AssessmentResult {
  const score = Object.values(responses).reduce((sum, value) => sum + value, 0);
  
  let riskLevel: "none" | "mild" | "moderate" | "high";
  let interpretation: string;
  let recommendations: string[];

  if (score <= 4) {
    riskLevel = "none";
    interpretation = "Minimal anxiety symptoms";
    recommendations = [
      "Continue current stress management practices",
      "Maintain regular exercise routine",
      "Practice relaxation techniques",
    ];
  } else if (score <= 9) {
    riskLevel = "mild";
    interpretation = "Mild anxiety symptoms";
    recommendations = [
      "Practice deep breathing exercises",
      "Consider mindfulness meditation",
      "Maintain regular sleep schedule",
      "Limit caffeine intake",
    ];
  } else if (score <= 14) {
    riskLevel = "moderate";
    interpretation = "Moderate anxiety symptoms";
    recommendations = [
      "Seek professional mental health support",
      "Consider cognitive behavioral therapy",
      "Practice anxiety management techniques",
      "Discuss treatment options with healthcare provider",
    ];
  } else {
    riskLevel = "high";
    interpretation = "Severe anxiety symptoms";
    recommendations = [
      "Seek immediate professional help",
      "Contact mental health professional",
      "Consider crisis support if experiencing panic attacks",
      "Engage support system for assistance",
    ];
  }

  return { score, riskLevel, interpretation, recommendations };
}

// PC-PTSD-5 Assessment
export const PCPTSD5_QUESTIONS: AssessmentQuestion[] = [
  {
    id: "pcptsd5_1",
    text: "In the past month, have you had nightmares about the event(s) or thought about the event(s) when you did not want to?",
    options: [
      { value: 0, label: "No" },
      { value: 1, label: "Yes" },
    ],
  },
  {
    id: "pcptsd5_2",
    text: "In the past month, have you tried hard not to think about the event(s) or went out of your way to avoid situations that reminded you of the event(s)?",
    options: [
      { value: 0, label: "No" },
      { value: 1, label: "Yes" },
    ],
  },
  {
    id: "pcptsd5_3",
    text: "In the past month, have you been constantly on guard, watchful, or easily startled?",
    options: [
      { value: 0, label: "No" },
      { value: 1, label: "Yes" },
    ],
  },
  {
    id: "pcptsd5_4",
    text: "In the past month, have you felt numb or detached from people, activities, or your surroundings?",
    options: [
      { value: 0, label: "No" },
      { value: 1, label: "Yes" },
    ],
  },
  {
    id: "pcptsd5_5",
    text: "In the past month, have you felt guilty or been unable to stop blaming yourself or others for the event(s) or any problems the event(s) may have caused?",
    options: [
      { value: 0, label: "No" },
      { value: 1, label: "Yes" },
    ],
  },
];

export function scorePCPTSD5(responses: Record<string, number>): AssessmentResult {
  const score = Object.values(responses).reduce((sum, value) => sum + value, 0);
  
  let riskLevel: "none" | "mild" | "moderate" | "high";
  let interpretation: string;
  let recommendations: string[];

  if (score <= 1) {
    riskLevel = "none";
    interpretation = "Minimal PTSD symptoms";
    recommendations = [
      "Continue current coping strategies",
      "Maintain social connections",
      "Practice self-care",
    ];
  } else if (score <= 2) {
    riskLevel = "mild";
    interpretation = "Mild PTSD symptoms";
    recommendations = [
      "Consider trauma-informed therapy",
      "Practice grounding techniques",
      "Maintain routine and structure",
      "Connect with support groups",
    ];
  } else if (score <= 3) {
    riskLevel = "moderate";
    interpretation = "Moderate PTSD symptoms";
    recommendations = [
      "Seek professional trauma therapy",
      "Consider EMDR or CPT therapy",
      "Engage with veteran/trauma support services",
      "Discuss treatment options with healthcare provider",
    ];
  } else {
    riskLevel = "high";
    interpretation = "Severe PTSD symptoms";
    recommendations = [
      "Seek immediate professional help",
      "Contact trauma specialist or PTSD clinic",
      "Consider intensive treatment programs",
      "Engage family support and crisis resources",
    ];
  }

  return { score, riskLevel, interpretation, recommendations };
}

// BDI-II Assessment (simplified version for demo)
export const BDI2_QUESTIONS: AssessmentQuestion[] = [
  {
    id: "bdi2_1",
    text: "Sadness",
    options: [
      { value: 0, label: "I do not feel sad" },
      { value: 1, label: "I feel sad much of the time" },
      { value: 2, label: "I am sad all the time" },
      { value: 3, label: "I am so sad or unhappy that I can't stand it" },
    ],
  },
  {
    id: "bdi2_2",
    text: "Pessimism",
    options: [
      { value: 0, label: "I am not discouraged about my future" },
      { value: 1, label: "I feel more discouraged about my future than I used to be" },
      { value: 2, label: "I do not expect things to work out for me" },
      { value: 3, label: "I feel my future is hopeless and will only get worse" },
    ],
  },
  // Note: BDI-II has 21 questions total, showing first 2 for demo
];

export function scoreBDI2(responses: Record<string, number>): AssessmentResult {
  const score = Object.values(responses).reduce((sum, value) => sum + value, 0);
  
  let riskLevel: "none" | "mild" | "moderate" | "high";
  let interpretation: string;
  let recommendations: string[];

  // Note: This is simplified scoring - full BDI-II has different thresholds
  if (score <= 13) {
    riskLevel = "none";
    interpretation = "Minimal depression";
    recommendations = [
      "Continue current wellness practices",
      "Maintain healthy lifestyle",
      "Monitor mood changes",
    ];
  } else if (score <= 19) {
    riskLevel = "mild";
    interpretation = "Mild depression";
    recommendations = [
      "Consider counseling support",
      "Increase physical activity",
      "Practice mood monitoring",
      "Engage social support",
    ];
  } else if (score <= 28) {
    riskLevel = "moderate";
    interpretation = "Moderate depression";
    recommendations = [
      "Seek professional mental health treatment",
      "Consider therapy or counseling",
      "Discuss medication options with doctor",
      "Increase support system engagement",
    ];
  } else {
    riskLevel = "high";
    interpretation = "Severe depression";
    recommendations = [
      "Seek immediate professional help",
      "Contact mental health crisis services",
      "Consider intensive treatment options",
      "Engage emergency support if needed",
    ];
  }

  return { score, riskLevel, interpretation, recommendations };
}
