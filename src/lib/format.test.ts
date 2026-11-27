import { expect, it } from 'vitest';
import { formatNumber } from './format';

it('formats with thousands separators', () => {
  expect(formatNumber(5)).toBe('5');
  expect(formatNumber(1000000)).toBe('1,000,000');
});
