import { CHARACTERS } from './characters';
import { QUESTIONS, TRAITS, type Trait } from './questions';

export function scoreAnswers(answers: number[]): Record<Trait, number> {
  const scores: Record<Trait, number> = {
    Romantic: 0, Chaotic: 0, Stoic: 0, Ambitious: 0, Loyal: 0, Logical: 0,
  };
  answers.forEach((answer, index) => {
    const option = QUESTIONS[index]?.options[answer];
    if (!option) return;
    for (const trait of TRAITS) scores[trait] += option.points[trait] ?? 0;
  });
  return scores;
}

export function findMatch(scores: Record<Trait, number>) {
  const max = Math.max(...TRAITS.map((trait) => scores[trait]), 0) || 1;
  const normalized = TRAITS.map((trait) => scores[trait] / max);
  const distances = CHARACTERS.map((character) => {
    const characterMax = Math.max(...TRAITS.map((trait) => character.traits[trait])) || 1;
    const distance = Math.sqrt(TRAITS.reduce((sum, trait, index) =>
      sum + (normalized[index] - character.traits[trait] / characterMax) ** 2, 0));
    return { character, distance };
  });
  // Stable sorting preserves the character order when distances tie.
  const best = distances.reduce((winner, candidate) =>
    candidate.distance < winner.distance ? candidate : winner);
  return {
    character: best.character,
    score: Math.min(99, Math.max(60, Math.round(100 * (1 - best.distance / Math.sqrt(6))))),
  };
}
