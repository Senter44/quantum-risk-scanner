import type { CourseLink, Rule } from './types.ts';

function chapter(text: string, page: string): CourseLink {
  return Object.freeze({ text, href: 'https://senter44.github.io/learning-notes/encryption/' + page });
}

const aes = chapter('Inside AES', '04-inside-aes.html');
const hashes = chapter('Hashes', '06-hashes.html');
const signatures = chapter('Signatures', '11-signatures.html');
const scorecard = chapter('Quantum attacks', '13-quantum-attacks.html#scorecard');

const discreteLog = 'Shor solves the discrete logarithm.';
const signatureFix = 'ML-DSA or SLH-DSA';

function rule(entry: Rule): Rule {
  // matchAll works on a copy, so even the shared global pattern can be frozen.
  Object.freeze(entry.pattern);
  return Object.freeze(entry);
}

export const RULES: readonly Rule[] = Object.freeze([
  // S6, F2–F4
  rule({
    id: 'pqc',
    pattern: /\b(?:ML-KEM|Kyber|ML-DSA|Dilithium|SLH-DSA|SPHINCS\+?)\b/gi,
    algorithm: 'ML-KEM / ML-DSA / SLH-DSA',
    family: 'post-quantum',
    risk: 'safe',
    reason: 'These use problems with no known fast quantum attack.',
    fix: 'Already quantum-ready',
    chapter: chapter('ML-KEM', '15-ml-kem.html'),
  }),
  // S4, Q2
  rule({
    id: 'aes-strong',
    pattern: /\b(?:AES[-_]?(?:192|256)|ChaCha20)\b/gi,
    algorithm: 'AES-256 / ChaCha20',
    family: 'symmetric',
    risk: 'safe',
    reason: 'Grover reduces key search security to about half the key size in bits.',
    fix: 'No change needed',
    chapter: aes,
  }),
  // S5
  rule({
    id: 'sha-strong',
    pattern: /\b(?:SHA[-_]?(?:256|384|512)|SHA-?3)\b/gi,
    algorithm: 'SHA-2 / SHA-3',
    family: 'hash',
    risk: 'safe',
    reason: 'Grover reduces preimage strength to about half the output size in bits.',
    fix: 'No change needed',
    chapter: hashes,
  }),
  // S1, F2–F4
  rule({
    id: 'rsa',
    pattern: /\bRSA\b/gi,
    algorithm: 'RSA',
    family: 'public-key',
    risk: 'broken',
    reason: 'Shor factors the RSA modulus.',
    fix: 'ML-KEM for key exchange, ML-DSA or SLH-DSA for signatures',
    chapter: chapter('RSA', '09-rsa.html'),
  }),
  // S2, F3–F4. Include the exact function spelling from the brief's sample.
  rule({
    id: 'ec-sign',
    pattern: /\b(?:ECDSA(?:Sign)?|Schnorr|Ed25519)\b/gi,
    algorithm: 'ECDSA / Schnorr / Ed25519',
    family: 'public-key',
    risk: 'broken',
    reason: discreteLog,
    fix: signatureFix,
    chapter: signatures,
  }),
  // S2, F2
  rule({
    id: 'ec-kex',
    pattern: /\b(?:ECDHE?|X25519|Curve25519|secp\d{3}[rk]1|prime256v1|P-?(?:256|384|521))\b/gi,
    algorithm: 'Elliptic-curve key exchange',
    family: 'public-key',
    risk: 'broken',
    reason: discreteLog,
    fix: 'ML-KEM',
    chapter: scorecard,
  }),
  // S2, F2
  rule({
    id: 'dh',
    pattern: /\b(?:Diffie[-\s]?Hellman|DHE)\b/gi,
    algorithm: 'Diffie–Hellman',
    family: 'public-key',
    risk: 'broken',
    reason: discreteLog,
    fix: 'ML-KEM',
    chapter: scorecard,
  }),
  // S2, F3–F4
  rule({
    id: 'dsa',
    pattern: /(?<!ML-)(?<!SLH-)\bDSA\b/gi,
    algorithm: 'DSA',
    family: 'public-key',
    risk: 'broken',
    reason: discreteLog,
    fix: signatureFix,
    chapter: signatures,
  }),
  // S3, S4
  rule({
    id: 'aes128',
    pattern: /\bAES[-_]?128\b/gi,
    algorithm: 'AES-128',
    family: 'symmetric',
    risk: 'weakened',
    reason: 'Grover reduces key search security to about 64 bits.',
    fix: 'Use a 256-bit key (AES-256)',
    chapter: aes,
  }),
  // L1, S5
  rule({
    id: 'legacy-hash',
    pattern: /\b(?:MD5|SHA[-_]?1)\b/gi,
    algorithm: 'MD5 / SHA-1',
    family: 'hash',
    risk: 'already-weak',
    reason: 'These hashes are no longer collision-resistant.',
    fix: 'SHA-256 or SHA-3',
    chapter: hashes,
  }),
  // L2, S4
  rule({
    id: 'legacy-cipher',
    pattern: /\b(?:3DES|Triple[-\s]?DES|DES|RC4)\b/gi,
    algorithm: 'DES / 3DES / RC4',
    family: 'symmetric',
    risk: 'already-weak',
    reason: 'These legacy ciphers are already unsafe today.',
    fix: 'AES-256',
    chapter: aes,
  }),
]);
