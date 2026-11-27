import { describe, expect, it } from 'vitest';
import {
  checkMatch,
  cleanName,
  isValidOdds,
  isValidPick,
  MAX_ODDS,
  parseWholeNumber,
  validateOdds,
  validatePick,
} from './validation';

describe('parseWholeNumber', () => {
  it.each([
    ['42', 42],
    [' 7 ', 7],
    ['1,000', 1000],
    ['1 000 000', 1_000_000],
    ['5.0', 5],
    ['007', 7],
    [12, 12],
  ])('parses %j as %d', (input, expected) => {
    expect(parseWholeNumber(input)).toEqual({ ok: true, value: expected });
  });

  it.each([
    ['', 'empty'],
    ['   ', 'empty'],
    ['abc', 'not_number'],
    ['12abc', 'not_number'],
    ['1e5', 'not_number'],
    ['.', 'not_number'],
    ['-', 'not_number'],
    ['2.5', 'not_whole'],
    ['-3', 'negative'],
    [2.5, 'not_whole'],
    [-1, 'negative'],
    [NaN, 'not_number'],
    [Infinity, 'not_number'],
  ])('rejects %j (%s)', (input, reason) => {
    expect(parseWholeNumber(input)).toEqual({ ok: false, reason });
  });
});

describe('odds validation', () => {
  it('accepts the boundaries 2 and 1,000,000', () => {
    expect(validateOdds('2')).toEqual({ ok: true, value: 2 });
    expect(validateOdds('1,000,000')).toEqual({ ok: true, value: MAX_ODDS });
    expect(isValidOdds(2)).toBe(true);
    expect(isValidOdds(MAX_ODDS)).toBe(true);
  });

  it.each(['', '0', '1', '1000001', '2.5', '-10', 'ten'])('rejects %j with a friendly message', (input) => {
    const r = validateOdds(input);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.length).toBeGreaterThan(5);
  });

  it('formats the max in the too-high message', () => {
    const r = validateOdds('2000000');
    expect(!r.ok && r.error).toContain('1,000,000');
  });

  it('isValidOdds rejects non-integers and wrong types', () => {
    expect(isValidOdds(1)).toBe(false);
    expect(isValidOdds(2.5)).toBe(false);
    expect(isValidOdds(MAX_ODDS + 1)).toBe(false);
    expect(isValidOdds('10')).toBe(false);
    expect(isValidOdds(null)).toBe(false);
  });
});

describe('pick validation', () => {
  it('accepts 1..N', () => {
    expect(validatePick('1', 2)).toEqual({ ok: true, value: 1 });
    expect(validatePick('2', 2)).toEqual({ ok: true, value: 2 });
    expect(validatePick('1,000,000', MAX_ODDS)).toEqual({ ok: true, value: MAX_ODDS });
  });

  it.each(['0', '3', '-1', '1.5', '', 'x'])('rejects %j when N = 2', (input) => {
    expect(validatePick(input, 2).ok).toBe(false);
  });

  it('rejects picking before odds are set', () => {
    const r = validatePick('1', null);
    expect(r).toEqual({ ok: false, error: 'The odds need to be set first.' });
    expect(isValidPick(1, null)).toBe(false);
  });

  it('mentions the formatted range', () => {
    const r = validatePick('0', 5000);
    expect(!r.ok && r.error).toContain('between 1 and 5,000');
  });

  it('isValidPick checks bounds and integer-ness', () => {
    expect(isValidPick(1, 2)).toBe(true);
    expect(isValidPick(0, 2)).toBe(false);
    expect(isValidPick(3, 2)).toBe(false);
    expect(isValidPick(1.5, 2)).toBe(false);
    expect(isValidPick(1, 1)).toBe(false); // invalid odds
  });
});

describe('helpers', () => {
  it('checkMatch', () => {
    expect(checkMatch(3, 3)).toBe('match');
    expect(checkMatch(3, 4)).toBe('safe');
  });

  it('cleanName trims, collapses spaces, caps length, and falls back', () => {
    expect(cleanName('  Sam  ', 'Player 1')).toBe('Sam');
    expect(cleanName('Mary   Jo', 'x')).toBe('Mary Jo');
    expect(cleanName('   ', 'Player 2')).toBe('Player 2');
    expect(cleanName('a'.repeat(50), 'x')).toHaveLength(20);
  });
});
