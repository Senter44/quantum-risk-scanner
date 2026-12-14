import { expect, test, vi } from 'vitest';
import { scan } from '../src/lib/scan.ts';

// The catalog normally prevents collisions. Force them here without changing the exported rules.
vi.mock(import('../src/lib/rules.ts'), async importOriginal => {
  const { RULES } = await importOriginal();
  function withPattern(id: string, pattern: RegExp) {
    const rule = RULES.find(entry => entry.id === id);
    if (!rule) throw new Error(id);
    return Object.freeze({ ...rule, pattern: Object.freeze(pattern) });
  }
  return {
    RULES: Object.freeze([
      withPattern('aes-strong', /abcde/gi),
      withPattern('rsa', /cd|gh|kl|op/gi),
      withPattern('dsa', /fghi|jk|qr/gi),
    ]),
  };
});

test('a shorter, more severe match beats an earlier safe match', () => {
  expect(scan('abcde')).toMatchObject([{ match: 'cd', column: 3, risk: 'broken' }]);
});

test('a longer match wins at equal severity', () => {
  expect(scan('fghi')).toMatchObject([{ match: 'fghi', algorithm: 'DSA' }]);
});

test('equal length and severity favor rule order even when the winning match starts later', () => {
  expect(scan('jkl')).toMatchObject([{ match: 'kl', algorithm: 'RSA' }]);
});

test('adjacent matches and equal spans on separate lines remain distinct', () => {
  expect(scan('opqr\nopqr')).toMatchObject([
    { line: 1, match: 'op' }, { line: 1, match: 'qr' },
    { line: 2, match: 'op' }, { line: 2, match: 'qr' },
  ]);
});
