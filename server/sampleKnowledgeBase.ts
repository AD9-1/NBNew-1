import RagDocumentService from "./services/ragDocumentService";

// Sample mental health knowledge base documents for testing the RAG system
const sampleDocuments = [
  {
    title: "Understanding Anxiety Disorders in Youth",
    content: `Anxiety disorders are among the most common mental health conditions affecting young people, with approximately 25-30% of adolescents experiencing some form of anxiety disorder during their teenage years. These conditions can significantly impact academic performance, social relationships, and overall quality of life.

Common types of anxiety disorders in youth include:
- Generalized Anxiety Disorder (GAD): Characterized by excessive worry about everyday situations
- Social Anxiety Disorder: Fear of social situations and being judged by others
- Panic Disorder: Recurrent panic attacks with physical symptoms like rapid heartbeat
- Specific Phobias: Intense fear of specific objects or situations

Early intervention is crucial. Evidence-based treatments include:
1. Cognitive Behavioral Therapy (CBT): Helps identify and change negative thought patterns
2. Exposure Therapy: Gradual exposure to feared situations in a controlled manner
3. Mindfulness-based interventions: Teaching present-moment awareness and acceptance
4. Family therapy: Involving parents and caregivers in the treatment process

Warning signs to watch for include persistent worry, avoidance behaviors, physical symptoms like headaches or stomachaches, difficulty sleeping, and changes in academic performance.`,
    category: "anxiety",
    sourceType: "clinical_guideline",
    language: "en",
    evidenceLevel: "high",
    targetAudience: "youth",
    tags: ["anxiety", "youth", "treatment", "therapy", "symptoms"],
    source: "American Psychological Association Clinical Guidelines"
  },
  {
    title: "Crisis Intervention Protocols for Mental Health Emergencies",
    content: `Mental health crises require immediate and appropriate response to ensure safety and provide effective support. A mental health crisis is any situation where an individual's behavior puts them at risk of hurting themselves or others, or prevents them from caring for themselves effectively.

Immediate assessment priorities:
1. Safety Assessment: Determine immediate risk to self or others
2. Mental Status Evaluation: Assess cognitive function and reality orientation
3. Suicide Risk Assessment: Use standardized tools like the Columbia Suicide Severity Rating Scale
4. Substance Use Screening: Check for intoxication or withdrawal

Crisis intervention steps:
1. ENSURE SAFETY FIRST - Remove any means of self-harm
2. LISTEN actively and validate feelings
3. ASSESS risk level using clinical protocols
4. CONNECT with appropriate resources
5. FOLLOW UP within 24-48 hours

Emergency contacts and resources:
- National Suicide Prevention Lifeline: 988
- Crisis Text Line: Text HOME to 741741
- Emergency Services: 911
- Local Crisis Mobile Teams: Available in most communities

Documentation requirements:
- Record all assessments and interventions
- Note risk factors and protective factors
- Document safety planning measures
- Ensure proper referral documentation`,
    category: "crisis",
    sourceType: "crisis_protocol",
    language: "en",
    evidenceLevel: "high",
    targetAudience: "general",
    tags: ["crisis", "emergency", "suicide", "assessment", "protocol"],
    source: "National Crisis Intervention Guidelines"
  },
  {
    title: "Mindfulness and Meditation Techniques for Stress Reduction",
    content: `Mindfulness-based interventions have shown significant effectiveness in reducing stress, anxiety, and depression symptoms. These practices can be easily integrated into daily routines and are particularly beneficial for individuals experiencing high levels of stress.

Core mindfulness techniques:

1. Breathing Meditation:
   - Find a comfortable position
   - Focus attention on the breath
   - When mind wanders, gently return to breath
   - Start with 5-10 minutes daily

2. Body Scan Meditation:
   - Systematically focus on different body parts
   - Notice sensations without judgment
   - Promotes body awareness and relaxation
   - Effective for tension release

3. Loving-Kindness Meditation:
   - Cultivate feelings of compassion
   - Start with self-compassion
   - Extend to loved ones, then to all beings
   - Reduces self-criticism and increases emotional well-being

4. Mindful Walking:
   - Focus on physical sensations of walking
   - Notice each step and movement
   - Can be done anywhere, anytime
   - Combines physical activity with mindfulness

Benefits supported by research:
- Reduced cortisol levels (stress hormone)
- Improved emotional regulation
- Enhanced focus and concentration
- Better sleep quality
- Reduced symptoms of anxiety and depression
- Increased self-awareness and acceptance

Getting started:
- Begin with short sessions (5-10 minutes)
- Use guided meditation apps or recordings
- Create a consistent practice schedule
- Be patient and non-judgmental with yourself`,
    category: "meditation",
    sourceType: "therapy_technique",
    language: "en",
    evidenceLevel: "high",
    targetAudience: "general",
    tags: ["mindfulness", "meditation", "stress", "techniques", "breathing"],
    source: "Mindfulness-Based Stress Reduction Research"
  },
  {
    title: "Mental Health Support for Veterans and Military Families",
    content: `Veterans and military families face unique mental health challenges related to service experiences, deployments, and transitions to civilian life. Understanding these specific needs is crucial for providing effective support and treatment.

Common mental health conditions in veterans:
- Post-Traumatic Stress Disorder (PTSD): Affects 11-20% of veterans
- Depression: Higher rates than civilian population
- Anxiety disorders: Often co-occurring with PTSD
- Substance use disorders: May develop as coping mechanisms
- Traumatic Brain Injury (TBI): Can affect cognitive and emotional functioning

Military culture considerations:
- Emphasis on strength and self-reliance
- Stigma around seeking mental health care
- Chain of command and hierarchy influences
- Group cohesion and unit identity
- Mission-focused mindset

Evidence-based treatments for veterans:
1. Cognitive Processing Therapy (CPT): Specifically designed for PTSD
2. Prolonged Exposure Therapy: Helps process traumatic memories
3. EMDR (Eye Movement Desensitization and Reprocessing): Effective for trauma
4. Acceptance and Commitment Therapy (ACT): Helps with values-based living

Veteran-specific resources:
- VA Mental Health Services: Comprehensive care through VA system
- Vet Centers: Community-based counseling services
- Veterans Crisis Line: 1-800-273-8255, Press 1
- Military Family Life Counselors: Support for families
- Peer support programs: Veteran-to-veteran assistance

Support strategies for families:
- Psychoeducation about military culture and trauma
- Family therapy to improve communication
- Support groups for military spouses and children
- Resilience training and coping skills development`,
    category: "veterans",
    sourceType: "clinical_guideline",
    language: "en",
    evidenceLevel: "high",
    targetAudience: "veterans",
    tags: ["veterans", "military", "ptsd", "trauma", "families"],
    source: "Department of Veterans Affairs Clinical Practice Guidelines"
  },
  {
    title: "Cultural Considerations in Indigenous Mental Health",
    content: `Indigenous communities have unique cultural perspectives on mental health and wellness that must be understood and respected in providing effective care. Historical trauma, cultural disruption, and ongoing systemic issues significantly impact mental health outcomes.

Key cultural concepts:
- Holistic wellness: Mind, body, spirit, and community interconnectedness
- Traditional healing practices: Medicine wheels, smudging, talking circles
- Collective identity: Community and family relationships central to well-being
- Connection to land and nature: Spiritual and healing significance
- Oral traditions: Storytelling as therapeutic practice

Historical trauma impacts:
- Intergenerational effects of colonization
- Residential school experiences
- Loss of language and cultural practices
- Disconnection from traditional lands
- Systemic discrimination and racism

Culturally responsive approaches:
1. Integrate traditional healing with Western practices
2. Involve elders and cultural leaders in treatment
3. Recognize spiritual dimensions of healing
4. Address community and family systems
5. Acknowledge historical and ongoing trauma

Best practices for care providers:
- Cultural humility and ongoing learning
- Collaboration with Indigenous healers
- Understanding of specific tribal/community cultures
- Trauma-informed care principles
- Community-based intervention approaches

Protective factors:
- Strong cultural identity and pride
- Connection to traditional practices
- Community support systems
- Access to traditional foods and medicines
- Participation in cultural ceremonies
- Storytelling and cultural transmission

Treatment considerations:
- Extended family involvement in healing
- Ceremony and ritual as therapeutic tools
- Group and community-based interventions
- Integration of traditional and contemporary approaches
- Emphasis on spiritual and relational healing`,
    category: "indigenous",
    sourceType: "cultural_guideline",
    language: "en",
    evidenceLevel: "medium",
    targetAudience: "indigenous",
    tags: ["indigenous", "cultural", "traditional", "healing", "community"],
    source: "Indigenous Mental Health Research Consortium"
  }
];

export async function initializeKnowledgeBase() {
  console.log("Initializing RAG knowledge base with sample documents...");
  
  try {
    const results = await RagDocumentService.bulkImportDocuments(sampleDocuments);
    console.log(`Knowledge base initialization complete:`);
    console.log(`- Successfully imported: ${results.successful} documents`);
    console.log(`- Failed to import: ${results.failed} documents`);
    
    if (results.errors.length > 0) {
      console.log("Import errors:", results.errors);
    }
    
    return results;
  } catch (error) {
    console.error("Failed to initialize knowledge base:", error);
    throw error;
  }
}

export { sampleDocuments };