import type { CourseLink, Risk } from '../lib/types.ts';

export const copy = {
  brand: 'Quantum Risk Scanner',
  title: 'Is your crypto ',
  question: 'quantum-safe?',
  intro: 'Paste your code or choose a sample to see the risks and how to fix them.',
  samples: 'Try a sample',
  input: 'Code input',
  placeholder: 'Paste or type code here',
  clear: 'Clear',
  score: 'Scorecard',
  live: 'Live',
  findings: 'Findings',
  single: 'Finding',
  empty: 'Looks clear. No recognized patterns found.',
  match: 'Match',
  risk: 'Risk',
  reason: 'Algorithm and reason',
  fix: 'Fix',
  course: 'Course',
  guide: 'Risk guide',
  chapters: 'Course chapters',
  // Scanner scope from "Do not say".
  limits: 'The scanner reads only the text here. It never connects to a network or inspects a running ' +
    'system. It can miss patterns and cannot prove your code is safe.',
};

export const levels: ReadonlyArray<{ risk: Risk; description: string }> = [
  { // Q1, S1–S2
    risk: 'broken',
    description: 'A large quantum computer could use Shor’s algorithm to break RSA, Diffie–Hellman ' +
      'and elliptic-curve cryptography.',
  },
  { // L1–L2
    risk: 'already-weak',
    description: 'MD5 and SHA-1 have already lost collision resistance. DES, Triple DES and RC4 ' +
      'are unsafe today.',
  },
  { // S3
    risk: 'weakened',
    description: 'Grover’s algorithm reduces AES-128 key search to about 64 bits of security. ' +
      'A larger key is preferable.',
  },
  { // S4–S6
    risk: 'safe',
    description: 'AES-256 and SHA-256 retain enough strength against Grover’s algorithm. ' +
      'ML-KEM, ML-DSA and SLH-DSA have no known fast quantum attack.',
  },
];

function chapter(text: string, page: string): CourseLink {
  return { text, href: 'https://senter44.github.io/learning-notes/encryption/' + page };
}

export const chapters = [
  chapter('Quantum attacks', '13-quantum-attacks.html'),
  chapter('RSA', '09-rsa.html'),
  chapter('Signatures', '11-signatures.html'),
  chapter('Inside AES', '04-inside-aes.html'),
  chapter('Hashes', '06-hashes.html'),
  chapter('ML-KEM', '15-ml-kem.html'),
  chapter('Hybrid migration', '16-hybrid-migration.html'),
] as const;
