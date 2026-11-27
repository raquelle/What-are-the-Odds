import { formatNumber } from '../lib/format';
import type { Result } from './types';

export const MIN_ODDS = 2;
export const MAX_ODDS = 1_000_000;
export const MAX_NAME_LENGTH = 20;

export type Parsed = { ok: true; value: number } | { ok: false; error: string };

type WholeParse =
  | { ok: true; value: number }
  | { ok: false; reason: 'empty' | 'not_number' | 'not_whole' | 'negative' };

/**
 * Parse user input as a whole number. Accepts numbers or strings; strings may
 * contain thousands separators and surrounding whitespace ("1,000" -> 1000).
 */
export function parseWholeNumber(input: string | number): WholeParse {
  if (typeof input === 'number') {
    if (!Number.isFinite(input)) return { ok: false, reason: 'not_number' };
    if (!Number.isInteger(input)) return { ok: false, reason: 'not_whole' };
    if (input < 0) return { ok: false, reason: 'negative' };
    return { ok: true, value: input };
  }
  const s = input.replace(/[\s,_]/g, '');
  if (s === '') return { ok: false, reason: 'empty' };
  const m = /^(-?)(\d*)(?:\.(\d*))?$/.exec(s);
  if (!m || (m[2] === '' && (m[3] ?? '') === '')) return { ok: false, reason: 'not_number' };
  const [, sign, whole, frac = ''] = m;
  if (/[1-9]/.test(frac)) return { ok: false, reason: 'not_whole' };
  const value = Number(whole || '0');
  if (sign === '-' && value !== 0) return { ok: false, reason: 'negative' };
  return { ok: true, value };
}

export function isValidOdds(n: unknown): n is number {
  return typeof n === 'number' && Number.isInteger(n) && n >= MIN_ODDS && n <= MAX_ODDS;
}

export function isValidPick(n: unknown, odds: unknown): n is number {
  return isValidOdds(odds) && typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= odds;
}

export function validateOdds(input: string | number): Parsed {
  const p = parseWholeNumber(input);
  if (!p.ok) {
    switch (p.reason) {
      case 'empty':
        return { ok: false, error: 'Pick a number for the odds 🎯' };
      case 'not_number':
        return { ok: false, error: "That doesn't look like a number 🤔" };
      case 'not_whole':
        return { ok: false, error: 'Whole numbers only. No fractions here!' };
      case 'negative':
        return { ok: false, error: `Nice try! The odds have to be at least 1 in ${MIN_ODDS}.` };
    }
  }
  if (p.value < MIN_ODDS) return { ok: false, error: `The odds have to be at least 1 in ${MIN_ODDS}.` };
  if (p.value > MAX_ODDS) return { ok: false, error: `Whoa, easy! The max is 1 in ${formatNumber(MAX_ODDS)}.` };
  return { ok: true, value: p.value };
}

export function validatePick(input: string | number, odds: number | null): Parsed {
  if (!isValidOdds(odds)) return { ok: false, error: 'The odds need to be set first.' };
  const range = `between 1 and ${formatNumber(odds)}`;
  const p = parseWholeNumber(input);
  if (!p.ok) {
    switch (p.reason) {
      case 'empty':
        return { ok: false, error: `Type a secret number ${range} 🤫` };
      case 'not_number':
        return { ok: false, error: `That doesn't look like a number. Pick one ${range}.` };
      case 'not_whole':
        return { ok: false, error: 'Whole numbers only. No fractions here!' };
      case 'negative':
        return { ok: false, error: `No negatives! Pick a number ${range}.` };
    }
  }
  if (p.value < 1 || p.value > odds) return { ok: false, error: `Out of range! Pick a number ${range}.` };
  return { ok: true, value: p.value };
}

export function checkMatch(a: number, b: number): Result {
  return a === b ? 'match' : 'safe';
}

export function cleanName(input: string, fallback: string): string {
  const name = input.trim().replace(/\s+/g, ' ').slice(0, MAX_NAME_LENGTH);
  return name || fallback;
}
