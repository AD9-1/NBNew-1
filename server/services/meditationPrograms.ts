// Original meditation content created specifically for NeuroBridge
// These meditation scripts are designed for mental health support

export interface MeditationProgram {
  id: string;
  title: string;
  description: string;
  duration: number; // in seconds
  category: string;
  targetSymptoms: string[];
  script: string;
  backgroundMusic?: string;
  voiceGuide?: string;
}

export const MEDITATION_PROGRAMS: MeditationProgram[] = [
  {
    id: "anxiety-quick-calm",
    title: "Quick Calm for Anxiety",
    description: "A 5-minute breathing exercise to reduce immediate anxiety symptoms",
    duration: 300,
    category: "anxiety",
    targetSymptoms: ["anxiety", "panic", "worry", "nervousness"],
    script: `Welcome to Quick Calm. Find a comfortable position, either sitting or lying down.

Let's begin by taking a moment to notice how you're feeling right now. There's no need to change anything - just observe.

Now, we'll use a simple breathing technique called 4-7-8 breathing to help calm your nervous system.

Place one hand on your chest and one on your belly. We want the hand on your belly to move more than the one on your chest.

Breathe in slowly through your nose for 4 counts... 1, 2, 3, 4.

Hold your breath gently for 7 counts... 1, 2, 3, 4, 5, 6, 7.

Now exhale slowly through your mouth for 8 counts... 1, 2, 3, 4, 5, 6, 7, 8.

Excellent. Let's repeat this cycle three more times.

Inhale for 4... 1, 2, 3, 4.
Hold for 7... 1, 2, 3, 4, 5, 6, 7.
Exhale for 8... 1, 2, 3, 4, 5, 6, 7, 8.

Again, breathe in for 4... hold for 7... and out for 8.

One more time. In for 4, hold for 7, out for 8.

Now return to your natural breathing rhythm. Notice how your body feels now compared to when we started.

As you continue with your day, remember that this breath is always available to you. Whenever you feel anxiety rising, you can return to this 4-7-8 pattern.

You are safe. You are capable. You have the tools to manage difficult moments.

Take a moment to appreciate yourself for taking this time for your wellbeing.`,
    backgroundMusic: "gentle-nature-sounds",
    voiceGuide: "calm-female-voice"
  },

  {
    id: "mood-daily-lift",
    title: "Daily Mood Lift",
    description: "A 6-minute practice to gently elevate your mood and energy",
    duration: 360,
    category: "mood",
    targetSymptoms: ["depression", "low-mood", "sadness", "hopelessness"],
    script: `Welcome to Daily Mood Lift. This practice is designed to gently raise your spirits and connect you with your inner strength.

Begin by sitting comfortably with your spine straight but not rigid. Close your eyes or soften your gaze downward.

Take three deep breaths to arrive in this moment... inhale... exhale... inhale... exhale... and one more... inhale... exhale.

Now, bring to mind something that you're grateful for today. It can be something small - the warmth of your coffee, a text from a friend, or simply that you're here, taking care of yourself.

Feel that gratitude in your heart. Let it expand with each breath.

Now, we'll practice loving-kindness for yourself. Repeat these phrases silently, and really mean them:

"May I be happy. May I be healthy. May I be at peace. May I be free from suffering."

Again: "May I be happy. May I be healthy. May I be at peace. May I be free from suffering."

If your mind resists these kind wishes for yourself, that's okay. Notice the resistance with compassion and continue with the practice.

"May I be happy. May I be healthy. May I be at peace. May I be free from suffering."

Now, bring to mind your future self - perhaps you tomorrow, or next week. See yourself having navigated through today's challenges. Send that future self these wishes:

"May you be happy. May you be healthy. May you be at peace. May you be free from suffering."

Your future self is grateful for the care you're showing yourself right now.

Let's take a moment to connect with your body. Notice your feet on the ground. Feel the support beneath you. Your body is working hard to keep you healthy and strong.

Place a hand on your heart. Feel it beating steadily, reliably. Thank your heart for all it does.

Take a deep breath and on the exhale, say silently: "I am enough, just as I am."

Again: "I am enough, just as I am."

One more time: "I am enough, just as I am."

As we finish, take a moment to appreciate yourself for taking this time for your mental health. This is an act of courage and self-compassion.

When you're ready, slowly open your eyes and carry this sense of self-kindness with you.`,
    backgroundMusic: "uplifting-ambient",
    voiceGuide: "warm-encouraging-voice"
  },

  {
    id: "trauma-safe-moment",
    title: "Creating a Safe Moment",
    description: "A 7-minute grounding practice for trauma symptoms and feeling unsafe",
    duration: 420,
    category: "trauma",
    targetSymptoms: ["ptsd", "trauma", "flashbacks", "hypervigilance", "dissociation"],
    script: `Welcome to Creating a Safe Moment. This practice is designed to help you feel grounded and safe in your body right now.

First, let's connect with your environment. You are safe in this moment.

Look around the room and name five things you can see. Take your time... notice the colors, shapes, textures.

Now, four things you can touch. Feel the surface beneath you, the temperature of the air on your skin, perhaps the texture of your clothing.

Three things you can hear. Maybe it's the sound of your own breathing, sounds from outside, or the hum of electronics.

Two things you can smell. Take a gentle breath in through your nose.

And one thing you can taste. Perhaps just the taste in your mouth right now.

This is the 5-4-3-2-1 grounding technique. You can use this anytime you need to come back to the present moment.

Now, place both feet firmly on the ground. Feel the support of the earth beneath you. You are grounded. You are here. You are safe.

Take a slow, gentle breath in through your nose, and out through your mouth. There's no need to force anything - just breathe at your own pace.

Now, we'll do a simple body scan to help you reconnect with your body as a safe place.

Starting with your toes, gently wiggle them. Send breath to your feet. Your feet are safe.

Move awareness to your legs. Feel the strength in your legs. Your legs are safe and strong.

Bring attention to your torso. This is your core, your center. Place a hand here if it feels comfortable. Your center is safe.

Notice your arms and hands. Gently stretch your fingers. Your arms are safe and capable.

Finally, your head and neck. Gently nod yes, then no. Your head is safe. Your thoughts are your own.

You are in your body. Your body is safe. This moment is safe.

If difficult memories or feelings arise, that's okay. Acknowledge them: "I see you, and I'm safe now."

Remember: What happened to you was not your fault. You survived. You are here now, and you are safe.

Your nervous system is learning that it's safe to relax. With each practice, you're building your capacity to feel safe in your own body.

Take three more conscious breaths. With each exhale, release any tension you don't need.

When you're ready, open your eyes. You carry this safety with you.

You are brave. You are resilient. You are safe.`,
    backgroundMusic: "gentle-rain-sounds",
    voiceGuide: "calm-nurturing-voice"
  },

  {
    id: "deep-breathing-8min",
    title: "Deep Breathing Foundation",
    description: "An 8-minute foundational breathing practice for overall wellness",
    duration: 480,
    category: "anxiety",
    targetSymptoms: ["anxiety", "stress", "overwhelm", "tension"],
    script: `Welcome to Deep Breathing Foundation. In this practice, we'll explore the power of conscious breathing to calm your mind and body.

Find a comfortable seated position. Allow your spine to be tall but not rigid. Rest your hands comfortably on your lap or by your sides.

Close your eyes or soften your gaze. Take a moment to arrive here fully.

First, let's observe your natural breath without changing anything. Notice the rhythm, the depth, the quality of your breathing. There's no right or wrong way - just observe.

Now, we'll begin to deepen the breath gradually. Inhale slowly through your nose, allowing your belly to expand like a balloon filling with air.

Exhale through your mouth, letting the air flow out naturally, like a balloon slowly deflating.

Continue this pattern: Inhaling through the nose, expanding the belly... Exhaling through the mouth, releasing completely.

If your mind wanders, that's perfectly normal. Simply return your attention to the breath.

Now, let's add a count to create rhythm and focus. Inhale for 4 counts... 1, 2, 3, 4. Exhale for 6 counts... 1, 2, 3, 4, 5, 6.

The longer exhale activates your parasympathetic nervous system - your body's relaxation response.

Continue: In for 4... 1, 2, 3, 4. Out for 6... 1, 2, 3, 4, 5, 6.

Let each breath release tension from your body. With each exhale, let go of stress, worry, or any heaviness you're carrying.

Now, place one hand on your chest and one on your belly. As you breathe, notice which hand moves more. We want the hand on your belly to do most of the moving.

This is diaphragmatic breathing - breathing from your deep core muscles rather than shallow chest breathing.

In for 4, feeling your belly expand... Out for 6, feeling your belly gently contract.

If you notice tension in your shoulders, jaw, or anywhere else, consciously soften those areas with each exhale.

Continue this rhythm for several more breaths, allowing each breath to be a small act of self-care.

Your breath is always with you. In moments of stress, you can return to this conscious breathing to find calm and centeredness.

Now, gradually let your breathing return to its natural rhythm. Notice how you feel now compared to when we began.

Take a moment to appreciate yourself for taking this time to practice. This is an investment in your mental and physical health.

When you're ready, slowly open your eyes and carry this sense of calm with you into your day.

Remember: Your breath is your anchor. It's always available to bring you back to peace.`,
    backgroundMusic: "soft-ocean-waves",
    voiceGuide: "steady-calming-voice"
  },

  {
    id: "gratitude-flow-10min",
    title: "Gratitude Flow Practice",
    description: "A 10-minute practice to cultivate appreciation and positive emotions",
    duration: 600,
    category: "mood",
    targetSymptoms: ["depression", "negativity", "hopelessness", "low-mood"],
    script: `Welcome to Gratitude Flow. This practice will help you connect with appreciation and cultivate positive emotions, even during difficult times.

Settle into a comfortable position. Close your eyes and take three deep, cleansing breaths.

Gratitude is like a muscle - the more we exercise it, the stronger it becomes. Today, we'll gently train this muscle.

Begin by bringing to mind something small that you're grateful for right now. It might be:
- The fact that you're breathing
- A roof over your head
- A warm cup of something
- Clean water to drink
- This moment of peace

Don't worry if gratitude feels difficult today. Sometimes we start small. Even gratitude for the ability to rest right now is enough.

Place your hand on your heart and say silently: "Thank you for this moment."

Now, think of someone in your life who has shown you kindness. It could be a family member, friend, teacher, or even a stranger who smiled at you.

Visualize their face. Remember a specific act of kindness they showed you. Feel the warmth of that memory in your heart.

Send them silent appreciation: "Thank you for your kindness."

Next, bring to mind a challenge you've overcome. It doesn't have to be huge - perhaps getting through a difficult day, learning something new, or making a healthy choice.

Acknowledge your strength: "Thank you, body and mind, for carrying me through."

Now, let's practice gratitude for your body. Your heart has been beating without you having to think about it. Your lungs have been breathing. Your body has been working to keep you alive.

Place both hands on your body and say: "Thank you, body, for all you do."

Think of a place in nature that brings you peace. Maybe it's a beach, forest, mountain, or even a tree in your neighborhood.

Visualize yourself there. Feel grateful for the natural world: "Thank you, earth, for your beauty and healing."

Now, consider something you're looking forward to. It could be as simple as your next meal, seeing a friend, or the weekend.

Feel appreciation for future possibilities: "Thank you for hope and things to anticipate."

Let's expand our gratitude to include difficult experiences. This might feel challenging, but growth often comes through adversity.

Think of a recent difficulty. Instead of feeling grateful for the pain itself, can you find gratitude for:
- Your resilience in facing it
- The support you received
- The strength you didn't know you had
- The compassion it gave you for others

"Thank you for helping me grow stronger and more compassionate."

Now, take a moment to feel grateful for your ability to feel emotions - both pleasant and difficult ones. Your emotions are messengers, helping you navigate life.

"Thank you for my ability to feel."

As we near the end, place both hands on your heart and feel gratitude for yourself. For your courage in practicing self-care. For your commitment to your mental health. For simply being who you are.

"Thank you for being you. You are enough, exactly as you are."

Let this feeling of appreciation fill your entire being. Gratitude creates positive changes in your brain and body, strengthening your capacity for joy and resilience.

Take three more deep breaths, carrying this gratitude with you.

Remember: Gratitude is always available to you. Even in dark moments, there are small lights to be found.

When you're ready, slowly open your eyes and continue your day with this grateful heart.`,
    backgroundMusic: "peaceful-piano",
    voiceGuide: "warm-appreciative-voice"
  },

  {
    id: "body-scan-20min",
    title: "Gentle Body Scan for Trauma",
    description: "A 20-minute gentle body awareness practice for trauma recovery",
    duration: 1200,
    category: "trauma",
    targetSymptoms: ["ptsd", "trauma", "dissociation", "body-disconnection", "hypervigilance"],
    script: `Welcome to Gentle Body Scan for Trauma. This practice will help you reconnect with your body in a safe, gentle way.

Before we begin, remember: You are in control. If anything feels uncomfortable, you can stop at any time, open your eyes, or focus on your breathing instead.

Find a comfortable position, either lying down or sitting. Make sure you feel supported and safe.

Place one hand on your heart and one on your belly. Feel the rhythm of your breathing. This is your anchor - return here anytime you need to.

We'll move through your body slowly, simply noticing what's there without trying to change anything. If you encounter areas that feel numb, tense, or uncomfortable, that's completely normal.

Let's begin with your feet. Gently bring attention to your toes. Can you wiggle them slightly? There's no need to feel anything specific - just notice what's there.

Move to your feet. Feel them resting on the surface beneath you. Your feet carry you through life. Send them appreciation.

Now your calves and shins. Breathe into this area. If you feel tension, breathe with it rather than trying to release it. Your body knows what it needs.

Bring awareness to your knees. These joints support you and help you move through the world. Thank them for their service.

Your thighs - notice the strength here. These powerful muscles help you stand and walk. Honor their capability.

Moving to your hips and pelvis. This is your foundation, your center. Breathe gently here. If this area holds difficult memories, remind yourself: "I am safe now."

Your lower back and abdomen. Place a hand here if it feels okay. This is your core, your power center. Breathe softly into this space.

Your chest and heart area. Your heart has been beating steadily, keeping you alive. Place both hands on your heart and feel its rhythm. "Thank you, heart."

Your shoulders and upper back. Many of us carry tension here. Breathe into your shoulders. You don't have to carry the weight of the world.

Your arms - from shoulders to fingertips. These arms can hug, create, and protect. Flex your fingers gently. Your touch has the power to comfort and heal.

Your neck and throat. This is where your voice lives. Your voice matters. Your truth matters. Breathe gently here.

Your face and head. Soften your jaw, your forehead, around your eyes. Your face shows your emotions to the world. It's okay to feel.

Finally, sense your whole body as one integrated system. You are not broken. You are healing. Your body is working to restore balance and safety.

If you've experienced trauma, your nervous system learned to protect you. Thank it for keeping you alive. "Thank you for protecting me. I am learning to feel safe now."

Take a moment to send compassion to any part of your body that holds pain or difficult memories. These parts of you deserve love and care.

Your body is not your enemy. It's been doing its best to keep you safe and alive. With patience and practice, you can learn to feel at home in your body again.

Place both hands on your heart. Feel your aliveness. You survived. You are here. You are working to heal.

Take three deep breaths, sending love to your entire being.

Remember: Healing is not linear. Some days will feel easier than others, and that's okay. You are exactly where you need to be.

You have the right to take up space. You have the right to feel safe in your own body. You are worthy of love and healing.

When you're ready, slowly open your eyes. Move gently as you transition back to your day.

You are brave for doing this work. Keep being gentle with yourself.`,
    backgroundMusic: "healing-frequencies",
    voiceGuide: "trauma-informed-therapist-voice"
  }
];

export function getMeditationProgram(id: string): MeditationProgram | undefined {
  return MEDITATION_PROGRAMS.find(program => program.id === id);
}

export function getMeditationsByCategory(category: string): MeditationProgram[] {
  return MEDITATION_PROGRAMS.filter(program => program.category === category);
}

export function getMeditationsBySymptoms(symptoms: string[]): MeditationProgram[] {
  return MEDITATION_PROGRAMS.filter(program => 
    program.targetSymptoms.some(symptom => 
      symptoms.some(userSymptom => 
        symptom.toLowerCase().includes(userSymptom.toLowerCase()) ||
        userSymptom.toLowerCase().includes(symptom.toLowerCase())
      )
    )
  );
}

export function getMeditationsByDuration(minDuration: number, maxDuration: number): MeditationProgram[] {
  return MEDITATION_PROGRAMS.filter(program => 
    program.duration >= minDuration && program.duration <= maxDuration
  );
}