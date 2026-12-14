import { expect, test } from 'vitest';
import facts from '../docs/facts.md?raw';
import { RULES } from '../src/lib/rules.ts';

const cases = [
  ['rsa', 'rsa', 'RSA', 'public-key', 'broken',
    'ML-KEM for key exchange, ML-DSA or SLH-DSA for signatures', '09-rsa.html'],
  ['ec-sign', 'ECDSA', 'ECDSA / Schnorr / Ed25519', 'public-key', 'broken',
    'ML-DSA or SLH-DSA', '11-signatures.html'],
  ['ec-kex', 'ECDH', 'Elliptic-curve key exchange', 'public-key', 'broken',
    'ML-KEM', '13-quantum-attacks.html#scorecard'],
  ['dh', 'Diffie-Hellman', 'Diffie–Hellman', 'public-key', 'broken',
    'ML-KEM', '13-quantum-attacks.html#scorecard'],
  ['dsa', 'DSA', 'DSA', 'public-key', 'broken', 'ML-DSA or SLH-DSA', '11-signatures.html'],
  ['aes128', 'aes-128', 'AES-128', 'symmetric', 'weakened',
    'Use a 256-bit key (AES-256)', '04-inside-aes.html'],
  ['aes-strong', 'AES-256', 'AES-256 / ChaCha20', 'symmetric', 'safe',
    'No change needed', '04-inside-aes.html'],
  ['sha-strong', 'SHA-256', 'SHA-2 / SHA-3', 'hash', 'safe', 'No change needed', '06-hashes.html'],
  ['legacy-hash', 'MD5', 'MD5 / SHA-1', 'hash', 'already-weak', 'SHA-256 or SHA-3', '06-hashes.html'],
  ['legacy-cipher', 'DES', 'DES / 3DES / RC4', 'symmetric', 'already-weak', 'AES-256', '04-inside-aes.html'],
  ['pqc', 'ML-KEM', 'ML-KEM / ML-DSA / SLH-DSA', 'post-quantum', 'safe',
    'Already quantum-ready', '15-ml-kem.html'],
] as const;

test.each(cases)('%s matches with guidance', (id, token, algorithm, family, risk, fix, page) => {
  const rule = RULES.find(entry => entry.id === id);
  expect(rule).toMatchObject({ algorithm, family, risk, fix });
  if (!rule) throw new Error(id);
  const href = 'https://senter44.github.io/learning-notes/encryption/' + page;
  expect(rule.chapter.href).toBe(href);
  expect(facts).toContain(href);
  expect(rule.chapter.text.trim()).not.toBe('');
  expect(rule.reason.trim()).not.toBe('');
  expect(rule.pattern.flags).toBe('gi');
  const line = '(' + token + ') ' + token.toLowerCase();
  expect([...line.matchAll(rule.pattern)].map(match => match[0])).toEqual([token, token.toLowerCase()]);
  expect([...('a' + token + ' ' + token + 'z').matchAll(rule.pattern)]).toHaveLength(0);
});

test('the frozen catalog has exactly the specified rules with safe rules first', () => {
  expect(Object.isFrozen(RULES)).toBe(true);
  expect(RULES.map(rule => rule.id).sort()).toEqual(cases.map(([id]) => id).sort());
  expect(RULES.slice(0, 3).map(rule => rule.risk)).toEqual(['safe', 'safe', 'safe']);
  for (const rule of RULES) {
    expect(Object.isFrozen(rule)).toBe(true);
    expect(Object.isFrozen(rule.chapter)).toBe(true);
    expect(Object.isFrozen(rule.pattern)).toBe(true);
  }
});

test('the DSA rule itself excludes the post-quantum signatures regardless of case', () => {
  const dsa = RULES.find(rule => rule.id === 'dsa');
  if (!dsa) throw new Error('Missing DSA rule');
  const matches = [...'ML-DSA slh-dsa Dsa'.matchAll(dsa.pattern)];
  expect(matches.map(match => match[0])).toEqual(['Dsa']);
});

test.each([
  ['ec-sign', 'Schnorr Ed25519 ecdsaSign'],
  ['ec-kex', 'ECDHE X25519 Curve25519 secp256k1 secp384r1 prime256v1 P256 P-384 P521'],
  ['dh', 'DiffieHellman Diffie-Hellman DHE'],
  ['aes128', 'AES128 AES_128'],
  ['aes-strong', 'AES192 AES_256 ChaCha20'],
  ['sha-strong', 'SHA256 SHA_384 SHA-512 SHA3 SHA-3'],
  ['legacy-hash', 'SHA1 SHA_1 SHA-1'],
  ['legacy-cipher', '3DES TripleDES Triple-DES RC4'],
  ['pqc', 'Kyber ML-DSA Dilithium SLH-DSA SPHINCS'],
])('%s recognizes alternate spellings', (id, tokens) => {
  const rule = RULES.find(entry => entry.id === id);
  if (!rule) throw new Error(id);
  expect([...tokens.matchAll(rule.pattern)].map(match => match[0])).toEqual(tokens.split(' '));
});

test.each([
  ['dh', 'Diffie Hellman'],
  ['legacy-cipher', 'Triple DES'],
])('%s accepts the spaced spelling as one match', (id, token) => {
  const rule = RULES.find(entry => entry.id === id);
  if (!rule) throw new Error(id);
  expect([...token.matchAll(rule.pattern)].map(match => match[0])).toEqual([token]);
});
