export type PlayerId = 'p1' | 'p2';

export type Category = 'silly' | 'singing' | 'acting' | 'talking' | 'food' | 'movement';

export interface Challenge {
  id: string;
  text: string;
  category: Category;
  isCustom?: boolean;
}

export type Phase = 'setup' | 'choosing' | 'setting_odds' | 'picking' | 'reveal';

export type Result = 'match' | 'safe';

export interface Player {
  name: string;
}

export interface GameState {
  phase: Phase;
  players: Record<PlayerId, Player>;
  challenger: PlayerId;
  challenged: PlayerId;
  /** Shuffled challenge deck and the index of the card currently on top. */
  deck: Challenge[];
  deckPos: number;
  challenge: Challenge | null;
  odds: number | null;
  picks: Partial<Record<PlayerId, number>>;
  result: Result | null;
  round: number;
}

export type GameAction =
  | { type: 'setPlayers'; p1: string; p2: string; firstChallenged: PlayerId; deck: Challenge[] }
  | { type: 'chooseChallenge' }
  | { type: 'skipChallenge' }
  | { type: 'setOdds'; odds: number }
  | { type: 'lockPick'; playerId: PlayerId; number: number }
  | { type: 'reveal' }
  | { type: 'nextRound' }
  | { type: 'swapRoles' }
  | { type: 'reset' };

export const PLAYER_IDS: readonly PlayerId[] = ['p1', 'p2'];

export function otherPlayer(id: PlayerId): PlayerId {
  return id === 'p1' ? 'p2' : 'p1';
}
