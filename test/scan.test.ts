import { expect, test } from 'vitest';
import { scan, severityRank, summarize } from '../src/lib/scan.ts';
import { RULES } from '../src/lib/rules.ts';

const snippet = [
  "const key = crypto.generateKeyPair('rsa', { modulusLength: 2048 });   // line 1",
  'const sig = ecdsaSign(secp256k1, msg);                                 // line 2',
  'const h = sha1(data);                                                  // line 3',
  "cipher = createCipheriv('aes-128-cbc', k, iv);                        // line 4",
  'kem = mlKem768.encapsulate(pk);  // ML-KEM                             // line 5',
];

test('the sample reports all six matches in source order with original casing', () => {
  const findings = scan(snippet.join('\n'));
  expect(findings.map(({ match, line, column, risk }) => [match, line, column, risk])).toEqual([
    ['rsa', 1, 37, 'broken'],
    ['ecdsaSign', 2, 13, 'broken'],
    ['secp256k1', 2, 23, 'broken'],
    ['sha1', 3, 11, 'already-weak'],
    ['aes-128', 4, 26, 'weakened'],
    ['ML-KEM', 5, 37, 'safe'],
  ]);
});

test('Windows and Unix line endings preserve positions including blank lines', () => {
  expect(scan(snippet.join('\r\n'))).toEqual(scan(snippet.join('\n')));
  expect(scan('\r\n\r\n RSA\r\n')).toMatchObject([{ line: 3, column: 2 }]);
});

test('benign text and unrelated identifiers do not match', () => {
  const benign = 'description address process codes aesthetic header reduces Hellmann WordPress';
  expect(scan(benign)).toEqual([]);
  expect(scan('ecdsaSigner preECDSA ecdsaSignature rsaKey mlKem768 DiffieHellmann')).toEqual([]);
});

test('post-quantum names never produce a second classical signature finding', () => {
  const tokens = ['ML-DSA', 'SLH-DSA', 'Kyber', 'Dilithium', 'ml-dsa', 'slh-DSA', 'ML-KEM', 'SPHINCS'];
  const findings = scan(tokens.join(' '));
  expect(findings.map(f => [f.match, f.risk, f.family])).toEqual(
    tokens.map(token => [token, 'safe', 'post-quantum']),
  );
  expect(scan('SPHINCS+')).toMatchObject([{ risk: 'safe', family: 'post-quantum' }]);
});

test('AES variants appear once each, in column order even when rule order differs', () => {
  expect(scan('AES-256')).toMatchObject([{ match: 'AES-256', risk: 'safe' }]);
  expect(scan('AES-128')).toMatchObject([{ match: 'AES-128', risk: 'weakened' }]);
  expect(scan('AES-128 AES-256')).toMatchObject([
    { column: 1, match: 'AES-128', risk: 'weakened' },
    { column: 9, match: 'AES-256', risk: 'safe' },
  ]);
});

test('every occurrence on a line is located independently of earlier scans', () => {
  const source = '  RSA, rsa RSA\nRSA';
  const first = scan(source);
  expect(first.map(f => [f.line, f.column])).toEqual([[1, 3], [1, 8], [1, 12], [2, 1]]);
  expect(scan(source)).toEqual(first);
});

test('a finding contains the original match and all the rule guidance', () => {
  const rsa = RULES.find(rule => rule.id === 'rsa');
  if (!rsa) throw new Error('Missing RSA rule');
  const { algorithm, family, risk, reason, fix, chapter } = rsa;
  expect(scan('rSa')).toEqual([
    { line: 1, column: 1, match: 'rSa', algorithm, family, risk, reason, fix, chapter },
  ]);
});

test('results, nested links, summaries and empty lists are frozen', () => {
  const findings = scan('SHA-1 RSA');
  expect(Object.isFrozen(findings)).toBe(true);
  expect(Object.isFrozen(scan(''))).toBe(true);
  for (const finding of findings) {
    expect(Object.isFrozen(finding)).toBe(true);
    expect(Object.isFrozen(finding.chapter)).toBe(true);
  }
  expect(Object.isFrozen(summarize(findings))).toBe(true);
  expect(findings.map(f => f.match)).toEqual(['SHA-1', 'RSA']);
});

test.each([1, null, undefined])('rejects non-string input %s', value => {
  // @ts-expect-error Exercise the runtime guard for callers outside TypeScript.
  expect(() => scan(value)).toThrow(TypeError);
});

test('severity ranks follow the specified priority', () => {
  expect(severityRank('broken')).toBe(3);
  expect(severityRank('already-weak')).toBe(2);
  expect(severityRank('weakened')).toBe(1);
  expect(severityRank('safe')).toBe(0);
});

test.each([
  ['RSA DSA ECDH', 3, 0, 0, 0, 'action-needed'],
  ['MD5', 0, 1, 0, 0, 'legacy-weak'],
  ['AES-128', 0, 0, 1, 0, 'review'],
  ['AES-256 SHA-256', 0, 0, 0, 2, 'looks-clear'],
  ['', 0, 0, 0, 0, 'looks-clear'],
  ['AES-256 AES-128 MD5 RSA', 1, 1, 1, 1, 'action-needed'],
  ['MD5 AES-128 SHA-3', 0, 1, 1, 1, 'legacy-weak'],
  ['SHA-512 AES-128', 0, 0, 1, 1, 'review'],
] as const)('summarizes "%s"', (source, broken, alreadyWeak, weakened, safe, verdict) => {
  const findings = scan(source);
  expect(summarize(findings)).toEqual({
    broken, alreadyWeak, weakened, safe, total: findings.length, verdict,
  });
});
