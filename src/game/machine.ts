import { shuffle, type Rng } from './shuffle';
import type { Challenge, GameAction, GameState } from './types';
import { otherPlayer } from './types';
import { checkMatch, cleanName, isValidOdds, isValidPick } from './validation';

export const DEFAULT_NAMES = { p1: 'Player 1', p2: 'Player 2' } as const;

export const initialGameState: GameState = {
  phase: 'setup',
  players: { p1: { name: DEFAULT_NAMES.p1 }, p2: { name: DEFAULT_NAMES.p2 } },
  challenger: 'p1',
  challenged: 'p2',
  deck: [],
  deckPos: 0,
  challenge: null,
  odds: null,
  picks: {},
  result: null,
  round: 0,
};

/** The card currently on top of the deck (or null if the deck is empty). */
export function currentCard(state: GameState): Challenge | null {
  return state.deck[state.deckPos] ?? null;
}

/** The card underneath the top one, for a stacked-deck look. */
export function nextCard(state: GameState): Challenge | null {
  if (state.deck.length < 2) return null;
  return state.deck[(state.deckPos + 1) % state.deck.length];
}

/** Whose secret pick is next: challenger first, then challenged. Null once both locked. */
export function nextPicker(state: GameState) {
  if (state.picks[state.challenger] === undefined) return state.challenger;
  if (state.picks[state.challenged] === undefined) return state.challenged;
  return null;
}

/**
 * Builds the reducer. Randomness is injected so tests can be deterministic;
 * given the same rng the reducer is a pure function of (state, action).
 */
export function createGameReducer(rng: Rng = Math.random) {
  /** Move to the next card; reshuffle when the deck runs out (avoiding an immediate repeat). */
  function advanceDeck(state: GameState): Pick<GameState, 'deck' | 'deckPos'> {
    const nextPos = state.deckPos + 1;
    if (nextPos < state.deck.length) return { deck: state.deck, deckPos: nextPos };
    const last = state.deck[state.deckPos];
    const deck = shuffle(state.deck, rng);
    if (deck.length > 1 && last && deck[0].id === last.id) {
      [deck[0], deck[deck.length - 1]] = [deck[deck.length - 1], deck[0]];
    }
    return { deck, deckPos: 0 };
  }

  function startRound(state: GameState, swap: boolean): GameState {
    return {
      ...state,
      phase: 'choosing',
      challenger: swap ? state.challenged : state.challenger,
      challenged: swap ? state.challenger : state.challenged,
      challenge: null,
      odds: null,
      picks: {},
      result: null,
      round: state.round + 1,
    };
  }

  return function gameReducer(state: GameState, action: GameAction): GameState {
    switch (action.type) {
      case 'setPlayers': {
        if (state.phase !== 'setup' || action.deck.length === 0) return state;
        return {
          ...initialGameState,
          phase: 'choosing',
          players: {
            p1: { name: cleanName(action.p1, DEFAULT_NAMES.p1) },
            p2: { name: cleanName(action.p2, DEFAULT_NAMES.p2) },
          },
          challenged: action.firstChallenged,
          challenger: otherPlayer(action.firstChallenged),
          deck: shuffle(action.deck, rng),
          deckPos: 0,
          round: 1,
        };
      }

      case 'skipChallenge': {
        if (state.phase !== 'choosing' || state.deck.length === 0) return state;
        return { ...state, ...advanceDeck(state) };
      }

      case 'chooseChallenge': {
        const card = currentCard(state);
        if (state.phase !== 'choosing' || !card) return state;
        // Advance now so next round starts on a fresh card.
        return { ...state, ...advanceDeck(state), phase: 'setting_odds', challenge: card };
      }

      case 'setOdds': {
        if (state.phase !== 'setting_odds' || !isValidOdds(action.odds)) return state;
        return { ...state, phase: 'picking', odds: action.odds, picks: {} };
      }

      case 'lockPick': {
        if (state.phase !== 'picking') return state;
        if (state.picks[action.playerId] !== undefined) return state;
        if (!isValidPick(action.number, state.odds)) return state;
        return { ...state, picks: { ...state.picks, [action.playerId]: action.number } };
      }

      case 'reveal': {
        const { p1, p2 } = state.picks;
        if (state.phase !== 'picking' || p1 === undefined || p2 === undefined) return state;
        return { ...state, phase: 'reveal', result: checkMatch(p1, p2) };
      }

      case 'nextRound': {
        if (state.phase !== 'reveal') return state;
        return startRound(state, false);
      }

      case 'swapRoles': {
        if (state.phase === 'reveal') return startRound(state, true);
        if (state.phase === 'choosing') {
          return { ...state, challenger: state.challenged, challenged: state.challenger };
        }
        return state;
      }

      case 'reset':
        return initialGameState;

      default:
        return state;
    }
  };
}

export const gameReducer = createGameReducer();
