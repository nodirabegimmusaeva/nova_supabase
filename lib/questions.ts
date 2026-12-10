export type Trait = 'Romantic' | 'Chaotic' | 'Stoic' | 'Ambitious' | 'Loyal' | 'Logical';
export const TRAITS: Trait[] = ['Romantic', 'Chaotic', 'Stoic', 'Ambitious', 'Loyal', 'Logical'];


export type TraitPoints = Partial<Record<Trait, number>>;
export type Question = { id: number; prompt: string; options: { label: string; points: TraitPoints }[] };

export const QUESTIONS: Question[] = [
  {
    id: 1,
    prompt: "It's Friday night. What's the vibe?",
    options: [
      { label: 'Dinner with my favorite people.', points: { Loyal: 2, Romantic: 1 } },
      { label: 'Grinding on my goals.', points: { Ambitious: 2, Logical: 1 } },
      { label: 'Spontaneous chaos, no plans.', points: { Chaotic: 2, Loyal: 1 } },
      { label: 'Alone time. Do not disturb.', points: { Stoic: 2, Logical: 1 } },
    ],
  },
  {
    id: 2,
    prompt: 'Your friend is going through a breakup. You...',
    options: [
      { label: 'Show up with snacks and stay all night.', points: { Loyal: 2, Romantic: 1 } },
      { label: 'Give them a step-by-step recovery plan.', points: { Logical: 2, Ambitious: 1 } },
      { label: 'Distract them with wild adventures.', points: { Chaotic: 2, Loyal: 1 } },
      { label: 'Say "that sucks" and give them space.', points: { Stoic: 2, Logical: 1 } },
    ],
  },
  {
    id: 3,
    prompt: 'How do you express love?',
    options: [
      { label: 'Grand gestures and poetic words.', points: { Romantic: 2, Chaotic: 1 } },
      { label: 'Quietly showing up, every day.', points: { Loyal: 2, Stoic: 1 } },
      { label: 'Teasing them relentlessly.', points: { Chaotic: 2, Romantic: 1 } },
      { label: 'Solving their problems.', points: { Logical: 2, Loyal: 1 } },
    ],
  },
  {
    id: 4,
    prompt: 'Someone cuts in line in front of you. You...',
    options: [
      { label: 'Call them out loudly.', points: { Chaotic: 2, Ambitious: 1 } },
      { label: 'Let it go. Not worth it.', points: { Stoic: 2, Logical: 1 } },
      { label: 'Passive-aggressive comment.', points: { Chaotic: 1, Logical: 1, Romantic: 1 } },
      { label: 'Report them to management.', points: { Logical: 2, Ambitious: 1 } },
    ],
  },
  {
    id: 5,
    prompt: "What's your hidden talent?",
    options: [
      { label: "Reading people's emotions.", points: { Loyal: 1, Romantic: 1, Logical: 1 } },
      { label: 'Making people laugh.', points: { Chaotic: 2, Loyal: 1 } },
      { label: 'Staying calm in chaos.', points: { Stoic: 2, Logical: 1 } },
      { label: 'Getting what I want.', points: { Ambitious: 2, Chaotic: 1 } },
    ],
  },
  {
    id: 6,
    prompt: 'Your ideal partner is...',
    options: [
      { label: 'Someone who protects me.', points: { Romantic: 1, Loyal: 1, Stoic: 1 } },
      { label: 'Someone who challenges me.', points: { Ambitious: 1, Chaotic: 1, Logical: 1 } },
      { label: 'Someone who gets me without words.', points: { Romantic: 1, Logical: 1, Stoic: 1 } },
      { label: 'Someone fun and unpredictable.', points: { Chaotic: 2, Romantic: 1 } },
    ],
  },
  {
    id: 7,
    prompt: "You're having a terrible day. What's your move?",
    options: [
      { label: 'Suit up and handle it alone. Nobody needs to see this.', points: { Stoic: 2, Logical: 1 } },
      { label: 'Call your person and vent for an hour.', points: { Loyal: 2, Romantic: 1 } },
      { label: "Channel it into work. I'll sleep when it's done.", points: { Ambitious: 2, Stoic: 1 } },
      { label: 'Make a dark joke about it and move on.', points: { Chaotic: 2, Romantic: 1 } },
    ],
  },
];
