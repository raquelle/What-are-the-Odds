import { describe, expect, it } from 'vitest';
import { createGameReducer, currentCard, initialGameState, nextCard, nextPicker } from './machine';
import type { Challenge, GameAction, GameState } from './types';
import { shuffle } from './shuffle';

const deck: Challenge[] = [
  { id: 'a', text: 'A', category: 'silly' },
  { id: 'b', text: 'B', category: 'singing' },
  { id: 'c', text: 'C', category: 'acting' },
];

/** Deterministic rng (mulberry32). */
function seeded(seed = 1) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const reducer = createGameReducer(seeded(42));
const run = (state: GameState, ...actions: GameAction[]) => actions.reduce(reducer, state);

const start = (firstChallenged: 'p1' | 'p2' = 'p2') =>
  run(initialGameState, { type: 'setPlayers', p1: 'Ana', p2: 'Ben', firstChallenged, deck });

const toPicking = (odds = 10) => run(start(), { type: 'chooseChallenge' }, { type: 'setOdds', odds });

describe('setup', () => {
  it('starts in setup', () => {
    expect(initialGameState.phase).toBe('setup');
    expect(initialGameState.round).toBe(0);
  });

  it('setPlayers moves to choosing with names, roles, round 1 and a shuffled deck', () => {
    const s = start();
    expect(s.phase).toBe('choosing');
    expect(s.players).toEqual({ p1: { name: 'Ana' }, p2: { name: 'Ben' } });
    expect(s.challenged).toBe('p2');
    expect(s.challenger).toBe('p1');
    expect(s.round).toBe(1);
    expect(s.deckPos).toBe(0);
    expect([...s.deck].map((c) => c.id).sort()).toEqual(['a', 'b', 'c']);
  });

  it('firstChallenged = p1 makes p2 the challenger', () => {
    const s = start('p1');
    expect(s.challenged).toBe('p1');
    expect(s.challenger).toBe('p2');
  });

  it('blank names fall back to defaults', () => {
    const s = run(initialGameState, { type: 'setPlayers', p1: '  ', p2: '', firstChallenged: 'p2', deck });
    expect(s.players.p1.name).toBe('Player 1');
    expect(s.players.p2.name).toBe('Player 2');
  });

  it('ignores setPlayers outside setup or with an empty deck', () => {
    const s = start();
    expect(reducer(s, { type: 'setPlayers', p1: 'X', p2: 'Y', firstChallenged: 'p1', deck })).toBe(s);
    const empty = reducer(initialGameState, { type: 'setPlayers', p1: 'X', p2: 'Y', firstChallenged: 'p1', deck: [] });
    expect(empty).toBe(initialGameState);
  });
});

describe('choosing', () => {
  it('skip advances the deck and stays in choosing', () => {
    const s = start();
    const first = currentCard(s);
    const s2 = reducer(s, { type: 'skipChallenge' });
    expect(s2.phase).toBe('choosing');
    expect(s2.deckPos).toBe(1);
    expect(currentCard(s2)).not.toEqual(first);
    expect(nextCard(s)).toEqual(currentCard(s2));
  });

  it('reshuffles when the deck runs out, without repeating the last card', () => {
    for (let seed = 1; seed < 50; seed++) {
      const r = createGameReducer(seeded(seed));
      let s = r(initialGameState, { type: 'setPlayers', p1: '', p2: '', firstChallenged: 'p2', deck });
      s = r(s, { type: 'skipChallenge' });
      s = r(s, { type: 'skipChallenge' });
      const last = currentCard(s)!;
      s = r(s, { type: 'skipChallenge' });
      expect(s.deckPos).toBe(0);
      expect(s.deck).toHaveLength(3);
      expect(currentCard(s)!.id).not.toBe(last.id);
    }
  });

  it('works with a single-card deck', () => {
    let s = run(initialGameState, { type: 'setPlayers', p1: '', p2: '', firstChallenged: 'p2', deck: [deck[0]] });
    s = reducer(s, { type: 'skipChallenge' });
    expect(currentCard(s)!.id).toBe('a');
    expect(nextCard(s)).toBeNull();
  });

  it('choose locks in the top card, advances the deck, and moves to setting_odds', () => {
    const s = start();
    const top = currentCard(s);
    const s2 = reducer(s, { type: 'chooseChallenge' });
    expect(s2.phase).toBe('setting_odds');
    expect(s2.challenge).toEqual(top);
    expect(s2.deckPos).toBe(1);
  });

  it('swapRoles during choosing swaps without changing the round', () => {
    const s = reducer(start(), { type: 'swapRoles' });
    expect(s.challenger).toBe('p2');
    expect(s.challenged).toBe('p1');
    expect(s.round).toBe(1);
  });

  it('ignores choose/skip outside choosing', () => {
    expect(reducer(initialGameState, { type: 'chooseChallenge' })).toBe(initialGameState);
    expect(reducer(initialGameState, { type: 'skipChallenge' })).toBe(initialGameState);
    const odds = reducer(start(), { type: 'chooseChallenge' });
    expect(reducer(odds, { type: 'skipChallenge' })).toBe(odds);
  });
});

describe('setting odds', () => {
  const s = run(start(), { type: 'chooseChallenge' });

  it.each([2, 10, 1_000_000])('accepts N = %d', (odds) => {
    const s2 = reducer(s, { type: 'setOdds', odds });
    expect(s2.phase).toBe('picking');
    expect(s2.odds).toBe(odds);
  });

  it.each([1, 0, -5, 2.5, 1_000_001, NaN])('rejects N = %d', (odds) => {
    expect(reducer(s, { type: 'setOdds', odds })).toBe(s);
  });

  it('ignores setOdds outside setting_odds', () => {
    const c = start();
    expect(reducer(c, { type: 'setOdds', odds: 10 })).toBe(c);
  });
});

describe('picking', () => {
  it('rejects picks before the odds are set', () => {
    const s = run(start(), { type: 'chooseChallenge' });
    expect(reducer(s, { type: 'lockPick', playerId: 'p1', number: 1 })).toBe(s);
    const c = start();
    expect(reducer(c, { type: 'lockPick', playerId: 'p1', number: 1 })).toBe(c);
  });

  it('challenger picks first, then challenged', () => {
    let s = toPicking();
    expect(nextPicker(s)).toBe('p1');
    s = reducer(s, { type: 'lockPick', playerId: 'p1', number: 3 });
    expect(nextPicker(s)).toBe('p2');
    s = reducer(s, { type: 'lockPick', playerId: 'p2', number: 4 });
    expect(nextPicker(s)).toBeNull();
    expect(s.picks).toEqual({ p1: 3, p2: 4 });
    expect(s.phase).toBe('picking');
  });

  it.each([0, 11, -1, 2.5, NaN])('rejects out-of-range or invalid pick %d (N = 10)', (number) => {
    const s = toPicking(10);
    expect(reducer(s, { type: 'lockPick', playerId: 'p1', number })).toBe(s);
  });

  it('N = 2 allows only 1 and 2', () => {
    const s = toPicking(2);
    expect(reducer(s, { type: 'lockPick', playerId: 'p1', number: 1 }).picks.p1).toBe(1);
    expect(reducer(s, { type: 'lockPick', playerId: 'p1', number: 2 }).picks.p1).toBe(2);
    expect(reducer(s, { type: 'lockPick', playerId: 'p1', number: 3 })).toBe(s);
  });

  it('N = 1,000,000 allows 1,000,000 but not more', () => {
    const s = toPicking(1_000_000);
    expect(reducer(s, { type: 'lockPick', playerId: 'p1', number: 1_000_000 }).picks.p1).toBe(1_000_000);
    expect(reducer(s, { type: 'lockPick', playerId: 'p1', number: 1_000_001 })).toBe(s);
  });

  it('a locked pick cannot be changed', () => {
    const s = run(toPicking(), { type: 'lockPick', playerId: 'p1', number: 3 });
    expect(reducer(s, { type: 'lockPick', playerId: 'p1', number: 5 })).toBe(s);
  });

  it('reveal requires both picks', () => {
    const s = toPicking();
    expect(reducer(s, { type: 'reveal' })).toBe(s);
    const one = reducer(s, { type: 'lockPick', playerId: 'p1', number: 3 });
    expect(reducer(one, { type: 'reveal' })).toBe(one);
  });
});

describe('reveal and next rounds', () => {
  const revealWith = (a: number, b: number) =>
    run(
      toPicking(),
      { type: 'lockPick', playerId: 'p1', number: a },
      { type: 'lockPick', playerId: 'p2', number: b },
      { type: 'reveal' },
    );

  it('match', () => {
    const s = revealWith(7, 7);
    expect(s.phase).toBe('reveal');
    expect(s.result).toBe('match');
  });

  it('safe', () => {
    expect(revealWith(7, 8).result).toBe('safe');
  });

  it('nextRound keeps roles, clears round data, increments round', () => {
    const s = reducer(revealWith(1, 1), { type: 'nextRound' });
    expect(s.phase).toBe('choosing');
    expect(s.challenger).toBe('p1');
    expect(s.challenged).toBe('p2');
    expect(s.round).toBe(2);
    expect(s.challenge).toBeNull();
    expect(s.odds).toBeNull();
    expect(s.picks).toEqual({});
    expect(s.result).toBeNull();
  });

  it('swapRoles from reveal swaps roles and starts the next round', () => {
    const s = reducer(revealWith(1, 2), { type: 'swapRoles' });
    expect(s.phase).toBe('choosing');
    expect(s.challenger).toBe('p2');
    expect(s.challenged).toBe('p1');
    expect(s.round).toBe(2);
    expect(s.picks).toEqual({});
  });

  it('the next round starts on a card after the chosen one', () => {
    const before = start();
    const chosen = currentCard(before)!;
    const s = run(
      before,
      { type: 'chooseChallenge' },
      { type: 'setOdds', odds: 2 },
      { type: 'lockPick', playerId: 'p1', number: 1 },
      { type: 'lockPick', playerId: 'p2', number: 2 },
      { type: 'reveal' },
      { type: 'nextRound' },
    );
    expect(currentCard(s)!.id).not.toBe(chosen.id);
  });

  it('nextRound and swapRoles are ignored in setting_odds/picking', () => {
    const s = toPicking();
    expect(reducer(s, { type: 'nextRound' })).toBe(s);
    expect(reducer(s, { type: 'swapRoles' })).toBe(s);
  });

  it('reset returns to setup', () => {
    expect(reducer(revealWith(1, 1), { type: 'reset' })).toBe(initialGameState);
  });
});

describe('shuffle', () => {
  it('keeps all items and does not mutate input', () => {
    const input = [1, 2, 3, 4, 5];
    const out = shuffle(input, seeded(3));
    expect(input).toEqual([1, 2, 3, 4, 5]);
    expect([...out].sort()).toEqual(input);
  });
});
