import { describe, expect, it } from 'vitest';
import { generateRoomCode, isValidRoomCode, normalizeRoomCode, ROOM_CODE_ALPHABET } from './roomCode';

describe('room codes', () => {
  it('alphabet excludes ambiguous characters', () => {
    for (const ch of '01OIL') expect(ROOM_CODE_ALPHABET).not.toContain(ch);
  });

  it('normalizes case and strips invalid characters', () => {
    expect(normalizeRoomCode(' ab-cd ')).toBe('ABCD');
    expect(normalizeRoomCode('abcdefghjk')).toHaveLength(6);
  });

  it('validates length and characters', () => {
    expect(isValidRoomCode('ABCD')).toBe(true);
    expect(isValidRoomCode('ABC')).toBe(false);
    expect(isValidRoomCode('ABCDEFG')).toBe(false);
    expect(isValidRoomCode('AB0D')).toBe(false);
  });

  it('generates valid codes', () => {
    for (let i = 0; i < 200; i++) expect(isValidRoomCode(generateRoomCode())).toBe(true);
    expect(generateRoomCode(4)).toHaveLength(4);
  });
});
