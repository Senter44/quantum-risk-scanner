import { expect, test } from 'vitest';
import { countsLine, position, riskClass, riskLabel, verdictText } from '../src/format.ts';
import { scan, summarize } from '../src/lib/scan.ts';

test.each([
  ['broken', 'Broken', 'is-broken'],
  ['already-weak', 'Already weak', 'is-legacy'],
  ['weakened', 'Weakened', 'is-weak'],
  ['safe', 'Safe', 'is-safe'],
] as const)('formats the %s badge', (risk, label, suffix) => {
  expect(riskLabel(risk)).toBe(label);
  expect(riskClass(risk)).toBe(suffix);
});

test.each([
  ['action-needed', 'Action needed: quantum-breakable cryptography found'],
  ['legacy-weak', 'Legacy weak cryptography found'],
  ['review', 'Worth a review'],
  ['looks-clear', 'Looks clear'],
] as const)('formats the %s verdict', (verdict, expected) => {
  expect(verdictText(verdict)).toBe(expected);
});

test('counts include zeroes and follow risk order', () => {
  expect(countsLine(summarize(scan('RSA DSA ECDH RSA MD5 DES AES-128'))))
    .toBe('4 broken · 2 already weak · 1 weakened · 0 safe');
  expect(countsLine(summarize(scan('SHA-256'))))
    .toBe('0 broken · 0 already weak · 0 weakened · 1 safe');
});

test('positions give the line and column of the original match', () => {
  const findings = scan('MD5\n' + ' '.repeat(22) + 'RSA');
  expect(findings.map(position)).toEqual(['line 1, col 1', 'line 2, col 23']);
});
