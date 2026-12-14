import type { Finding, Risk, Summary } from './lib/types.ts';

const risks = {
  broken: { label: 'Broken', suffix: 'is-broken' },
  'already-weak': { label: 'Already weak', suffix: 'is-legacy' },
  weakened: { label: 'Weakened', suffix: 'is-weak' },
  safe: { label: 'Safe', suffix: 'is-safe' },
};

const verdicts = {
  'action-needed': 'Action needed: quantum-breakable cryptography found',
  'legacy-weak': 'Legacy weak cryptography found',
  review: 'Worth a review',
  'looks-clear': 'Looks clear',
};

export function riskLabel(risk: Risk): string {
  return risks[risk].label;
}

export function riskClass(risk: Risk): string {
  return risks[risk].suffix;
}

export function verdictText(verdict: Summary['verdict']): string {
  return verdicts[verdict];
}

export function countsLine({ broken, alreadyWeak, weakened, safe }: Summary): string {
  return `${broken} broken · ${alreadyWeak} already weak · ${weakened} weakened · ${safe} safe`;
}

export function position({ line, column }: Finding): string {
  return `line ${line}, col ${column}`;
}
