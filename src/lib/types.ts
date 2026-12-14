export type Risk = 'broken' | 'already-weak' | 'weakened' | 'safe';
export type Family = 'public-key' | 'symmetric' | 'hash' | 'post-quantum';
export type CourseLink = Readonly<{ text: string; href: string }>;

export type Rule = Readonly<{
  id: string;
  pattern: RegExp;
  algorithm: string;
  family: Family;
  risk: Risk;
  reason: string;
  fix: string;
  chapter: CourseLink;
}>;

export type Finding = Readonly<{
  line: number;
  column: number;
  match: string;
  algorithm: string;
  family: Family;
  risk: Risk;
  reason: string;
  fix: string;
  chapter: CourseLink;
}>;

export type Summary = Readonly<{
  broken: number;
  alreadyWeak: number;
  weakened: number;
  safe: number;
  total: number;
  verdict: 'action-needed' | 'legacy-weak' | 'review' | 'looks-clear';
}>;
