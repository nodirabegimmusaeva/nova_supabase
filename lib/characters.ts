export const CHARACTERS = [
  { name: 'Ri Jeong-hyeok', drama: 'Crash Landing on You', emoji: '🪖', tagline: "I'll protect you. Quietly. Forever.", color: '#2d4a3e', traits: { Romantic: 6, Chaotic: 2, Stoic: 9, Ambitious: 5, Loyal: 10, Logical: 7 } },
  { name: 'Yoon Se-ri', drama: 'Crash Landing on You', emoji: '👠', tagline: "I built this empire. I'll decide who joins me.", color: '#8b2252', traits: { Romantic: 7, Chaotic: 8, Stoic: 3, Ambitious: 10, Loyal: 6, Logical: 8 } },
  { name: 'Kim Shin', drama: 'Guardian: The Lonely and Great God', emoji: '🗡️', tagline: "Immortal, dramatic, and waiting for you.", color: '#4a3728', traits: { Romantic: 9, Chaotic: 5, Stoic: 4, Ambitious: 6, Loyal: 7, Logical: 5 } },
  { name: 'Sung Deok-sun', drama: 'Reply 1988', emoji: '🎮', tagline: "Life's a mess. Let's dance through it.", color: '#d4732a', traits: { Romantic: 5, Chaotic: 9, Stoic: 3, Ambitious: 4, Loyal: 10, Logical: 2 } },
  { name: 'Woo Young-woo', drama: 'Extraordinary Attorney Woo', emoji: '🐳', tagline: "The facts are clear. The whales are waiting.", color: '#1a5276', traits: { Romantic: 4, Chaotic: 3, Stoic: 6, Ambitious: 7, Loyal: 8, Logical: 10 } },
  { name: 'Ko Moon-young', drama: "It's Okay to Not Be Okay", emoji: '🖤', tagline: "My fairy tales are dark. So am I. Stay anyway.", color: '#2c2c2c', traits: { Romantic: 8, Chaotic: 7, Stoic: 5, Ambitious: 6, Loyal: 3, Logical: 4 } },
] as const;
export type Character = typeof CHARACTERS[number];
