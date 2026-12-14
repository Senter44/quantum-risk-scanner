import { expect, expectTypeOf, test } from 'vitest';
import type { CourseLink, Family, Finding, Risk, Rule, Summary } from '../src/lib/types.ts';

test('the public types have no runtime exports', async () => {
  expect(Object.keys(await import('../src/lib/types.ts'))).toEqual([]);
});

test('risk, family and course link have the specified types', () => {
  expectTypeOf<Risk>().toEqualTypeOf<'broken' | 'already-weak' | 'weakened' | 'safe'>();
  expectTypeOf<Family>().toEqualTypeOf<'public-key' | 'symmetric' | 'hash' | 'post-quantum'>();
  expectTypeOf<CourseLink>().toEqualTypeOf<Readonly<{ text: string; href: string }>>();
});

test('rules and findings share readonly guidance and have distinct detection fields', () => {
  type Guidance = {
    algorithm: string;
    family: Family;
    risk: Risk;
    reason: string;
    fix: string;
    chapter: CourseLink;
  };
  expectTypeOf<Rule>().toEqualTypeOf<Readonly<Guidance & { id: string; pattern: RegExp }>>();
  expectTypeOf<Finding>().toEqualTypeOf<Readonly<Guidance & {
    line: number;
    column: number;
    match: string;
  }>>();
});

test('summary exposes readonly counts and only the specified verdicts', () => {
  expectTypeOf<Summary>().toEqualTypeOf<Readonly<{
    broken: number;
    alreadyWeak: number;
    weakened: number;
    safe: number;
    total: number;
    verdict: 'action-needed' | 'legacy-weak' | 'review' | 'looks-clear';
  }>>();
});
