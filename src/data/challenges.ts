import type { Category, Challenge } from '../game/types';
import raw from './challenges.json';

export const builtInChallenges = raw as Challenge[];

export const CATEGORY_INFO: Record<Category, { label: string; emoji: string }> = {
  silly: { label: 'Silly', emoji: '🤪' },
  singing: { label: 'Singing', emoji: '🎤' },
  acting: { label: 'Acting', emoji: '🎭' },
  talking: { label: 'Talking', emoji: '🗣️' },
  food: { label: 'Food', emoji: '🍕' },
  movement: { label: 'Movement', emoji: '💃' },
};
