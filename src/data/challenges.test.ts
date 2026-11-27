import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { builtInChallenges, CATEGORY_INFO } from './challenges';

// Built from pieces so this file doesn't trip its own check.
const BANNED = new RegExp('\\b' + 'd' + 'are(s|d)?\\b', 'i');

describe('challenge data', () => {
  it('has unique ids, valid categories, and non-empty text', () => {
    const ids = new Set<string>();
    for (const c of builtInChallenges) {
      expect(c.id).toBeTruthy();
      expect(ids.has(c.id)).toBe(false);
      ids.add(c.id);
      expect(Object.keys(CATEGORY_INFO)).toContain(c.category);
      expect(c.text.trim().length).toBeGreaterThan(5);
    }
  });

  it('covers every category', () => {
    const used = new Set(builtInChallenges.map((c) => c.category));
    expect([...used].sort()).toEqual(Object.keys(CATEGORY_INFO).sort());
  });

  it('never uses the banned word anywhere in src/', () => {
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const p = join(dir, name);
        if (statSync(p).isDirectory()) walk(p);
        else if (BANNED.test(readFileSync(p, 'utf8'))) offenders.push(p);
      }
    };
    walk(fileURLToPath(new URL('..', import.meta.url)));
    expect(offenders).toEqual([]);
  });
});
