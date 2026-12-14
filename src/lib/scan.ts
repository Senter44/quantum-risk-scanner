import { RULES } from './rules.ts';
import type { Finding, Risk, Summary } from './types.ts';

const ranks = Object.freeze({ broken: 3, 'already-weak': 2, weakened: 1, safe: 0 });

export function severityRank(risk: Risk): number {
  return ranks[risk];
}

function comparePriority(a: Finding, b: Finding): number {
  // A stable sort preserves the original rule order on a complete tie.
  return severityRank(b.risk) - severityRank(a.risk) || b.match.length - a.match.length;
}

function scanLine(text: string, line: number): readonly Finding[] {
  const candidates: Finding[] = [];
  for (const { pattern, algorithm, family, risk, reason, fix, chapter } of RULES) {
    for (const match of text.matchAll(pattern)) {
      candidates.push(Object.freeze({
        line,
        column: match.index + 1,
        match: match[0],
        algorithm,
        family,
        risk,
        reason,
        fix,
        chapter,
      }));
    }
  }

  if (candidates.length < 2) return Object.freeze(candidates);
  const occupied = new Uint8Array(text.length);
  const kept = candidates.sort(comparePriority).filter(({ column, match }) => {
    const span = occupied.subarray(column - 1, column - 1 + match.length);
    if (span.includes(1)) return false;
    span.fill(1);
    return true;
  });
  return Object.freeze(kept.sort((a, b) => a.column - b.column));
}

export function scan(source: string): readonly Finding[] {
  if (typeof source !== 'string') throw new TypeError('Expected a string');
  return Object.freeze(source.split(/\r?\n/).flatMap((text, index) => scanLine(text, index + 1)));
}

export function summarize(findings: readonly Finding[]): Summary {
  const counts = { broken: 0, 'already-weak': 0, weakened: 0, safe: 0 };
  for (const { risk } of findings) counts[risk]++;
  const { broken, 'already-weak': alreadyWeak, weakened, safe } = counts;
  const verdict = broken ? 'action-needed'
    : alreadyWeak ? 'legacy-weak'
    : weakened ? 'review'
    : 'looks-clear';
  return Object.freeze({ broken, alreadyWeak, weakened, safe, total: findings.length, verdict });
}
