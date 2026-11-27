/**
 * Room-code alphabet: uppercase letters and digits, minus easily-confused
 * characters (0/O, 1/I/L).
 */
export const ROOM_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const ROOM_CODE_MIN_LENGTH = 4;
export const ROOM_CODE_MAX_LENGTH = 6;

/** Uppercase and strip anything that isn't in the alphabet (spaces, dashes, typos like O/0). */
export function normalizeRoomCode(input: string): string {
  return input
    .toUpperCase()
    .split('')
    .filter((ch) => ROOM_CODE_ALPHABET.includes(ch))
    .join('')
    .slice(0, ROOM_CODE_MAX_LENGTH);
}

export function isValidRoomCode(code: string): boolean {
  if (code.length < ROOM_CODE_MIN_LENGTH || code.length > ROOM_CODE_MAX_LENGTH) return false;
  return [...code].every((ch) => ROOM_CODE_ALPHABET.includes(ch));
}

/** Generate a random room code using crypto-strength randomness. */
export function generateRoomCode(length = 5, rng: (max: number) => number = cryptoRandomInt): string {
  let code = '';
  for (let i = 0; i < length; i++) code += ROOM_CODE_ALPHABET[rng(ROOM_CODE_ALPHABET.length)];
  return code;
}

/** Uniform random integer in [0, max) without modulo bias. */
export function cryptoRandomInt(max: number): number {
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  let x: number;
  do {
    crypto.getRandomValues(buf);
    x = buf[0];
  } while (x >= limit);
  return x % max;
}
