import { expect, test } from 'vitest';
import { samples } from '../src/content/samples.ts';
import { scan, summarize } from '../src/lib/scan.ts';

test('the three samples are frozen and ordered with the default first', () => {
  expect(Object.isFrozen(samples)).toBe(true);
  expect(samples.every(sample => Object.isFrozen(sample))).toBe(true);
  expect(samples.map(({ id, label }) => [id, label])).toEqual([
    ['legacy', 'An older login service'],
    ['half-fixed', 'Symmetric fixed, public-key not'],
    ['ready', 'Quantum-ready'],
  ]);
});

test.each([
  ['legacy', { broken: 4, alreadyWeak: 2, weakened: 1, safe: 0, total: 7, verdict: 'action-needed' }],
  ['half-fixed', { broken: 4, alreadyWeak: 0, weakened: 0, safe: 3, total: 7, verdict: 'action-needed' }],
  ['ready', { broken: 0, alreadyWeak: 0, weakened: 0, safe: 6, total: 6, verdict: 'looks-clear' }],
] as const)('%s gives the specified scorecard', (id, expected) => {
  const sample = samples.find(entry => entry.id === id);
  if (!sample) throw new Error(id);
  expect(summarize(scan(sample.text))).toEqual(expected);
});
