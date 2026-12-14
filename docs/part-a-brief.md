# Part A brief for Codex: the scanner library

You are Codex, building Part A of a public teaching tool: a **quantum-readiness scanner**. It reads a piece
of source code or configuration as text and reports the cryptography a quantum computer would break, with the
post-quantum fix. Part A is the logic only, with the tests written first. There is no page in Part A.
Afterwards Claude will read every file, run the tests, and recompute the findings by hand.

Before you start, read:
- this brief, all of it;
- `docs/facts.md`: the only source of outside facts. Every risk verdict and every fix must match a row there.

Work only inside this folder (`site/`). No network access; do not install packages and do not fetch URLs.
Do not run git. Do not edit `docs/facts.md` or this brief.

## What the scanner is, and is not

- It reads **text that the caller passes in**. Nothing else. The core function takes a string and returns
  findings.
- It makes **no network calls**, opens **no sockets**, reads **no files on its own**, and handles **no
  credentials or keys**. It never changes the input. It only reports.
- It flags weak cryptography so a person can plan to replace it. It is defensive, a teaching linter, not an
  attack tool. It never runs, breaks or exploits anything.
- It recognises names and spellings of algorithms. It cannot see every use of cryptography and it does not
  prove that code is safe. The page will say so.

## The idea in one line

Match known cryptographic algorithm names in the text, and for each one report how a quantum computer affects
it (from the course scorecard in `docs/facts.md`) and what to use instead.

## Files to create

```
src/lib/types.ts       Risk, Family, CourseLink, Rule, Finding, Summary types
src/lib/rules.ts       the detection rules (data), each tied to a facts.md row
src/lib/scan.ts        scan(source), summarize(findings), severityRank
test/*.test.ts         one test file per source file at least
docs/part-a-codex-report.md   your report
```

Already set up by Claude: `package.json` scripts (`dev`, `build`, `preview`, `test`, `coverage`,
`typecheck`), `tsconfig.json`, `vite.config.ts` (`base: './'`), `vitest.config.ts` (tests in
`test/**/*.test.ts`, coverage per file at 80% for `src/**/*.ts`), and the tools in `node_modules`
(TypeScript, Vite, Vitest with v8 coverage, jsdom, `@types/node`). Node is 24. Because of
`erasableSyntaxOnly`: no `enum`, no `namespace`, no constructor parameter properties. Relative imports keep
their `.ts` extension.

## Rules for all code

- Write each test file before the code it tests. Run it, see it fail, then write the code.
- Files under 400 lines. Functions under 50 lines. Lines at most 110 characters.
- No `any`. No `console` in `src/`. No `innerHTML`. Immutable data: freeze the rules and every returned
  object (`Object.freeze`), and never mutate the input.
- Throw `TypeError` for a non-string input.
- Coverage at least 80% per file.

## `types.ts`

```ts
export type Risk = 'broken' | 'already-weak' | 'weakened' | 'safe';
export type Family = 'public-key' | 'symmetric' | 'hash' | 'post-quantum';
export type CourseLink = Readonly<{ text: string; href: string }>;
export type Rule = Readonly<{
  id: string; pattern: RegExp; algorithm: string; family: Family;
  risk: Risk; reason: string; fix: string; chapter: CourseLink;
}>;
export type Finding = Readonly<{
  line: number; column: number; match: string; algorithm: string; family: Family;
  risk: Risk; reason: string; fix: string; chapter: CourseLink;
}>;
export type Summary = Readonly<{
  broken: number; alreadyWeak: number; weakened: number; safe: number;
  total: number; verdict: 'action-needed' | 'legacy-weak' | 'review' | 'looks-clear';
}>;
```

## `rules.ts`

Export `RULES: readonly Rule[]`, frozen. Each `reason` and `fix` must restate a `facts.md` row (keep them
short; do not add numbers or names the facts file does not have). `href` values are the course URLs in
`facts.md`. Patterns are case-insensitive and **global** (`gi`), anchored with `\b` word boundaries.

| id | pattern (case-insensitive, global) | algorithm | family | risk | fix | chapter |
|---|---|---|---|---|---|---|
| rsa | `\bRSA\b` | RSA | public-key | broken | ML-KEM for key exchange, ML-DSA or SLH-DSA for signatures | 09-rsa |
| ec-sign | `\bECDSA\b`, `\bSchnorr\b`, `\bEd25519\b` | ECDSA / Schnorr / Ed25519 | public-key | broken | ML-DSA or SLH-DSA | 11-signatures |
| ec-kex | `\bECDHE?\b`, `\bX25519\b`, `\bCurve25519\b`, `\bsecp\d{3}[rk]1\b`, `\bprime256v1\b`, `\bP-?(256\|384\|521)\b` | Elliptic-curve key exchange | public-key | broken | ML-KEM | 13-quantum-attacks#scorecard |
| dh | `\bDiffie[-\s]?Hellman\b`, `\bDHE\b` | Diffie–Hellman | public-key | broken | ML-KEM | 13-quantum-attacks#scorecard |
| dsa | `(?<!ML-)(?<!SLH-)\bDSA\b` | DSA | public-key | broken | ML-DSA or SLH-DSA | 11-signatures |
| aes128 | `\bAES[-_]?128\b` | AES-128 | symmetric | weakened | Use a 256-bit key (AES-256) | 04-inside-aes |
| aes-strong | `\bAES[-_]?(192\|256)\b`, `\bChaCha20\b` | AES-256 / ChaCha20 | symmetric | safe | No change needed | 04-inside-aes |
| sha-strong | `\bSHA[-_]?(256\|384\|512)\b`, `\bSHA-?3\b` | SHA-2 / SHA-3 | hash | safe | No change needed | 06-hashes |
| legacy-hash | `\bMD5\b`, `\bSHA[-_]?1\b` | MD5 / SHA-1 | hash | already-weak | SHA-256 or SHA-3 | 06-hashes |
| legacy-cipher | `\b3DES\b`, `\bTriple[-\s]?DES\b`, `\bDES\b`, `\bRC4\b` | DES / 3DES / RC4 | symmetric | already-weak | AES-256 | 04-inside-aes |
| pqc | `\bML-KEM\b`, `\bKyber\b`, `\bML-DSA\b`, `\bDilithium\b`, `\bSLH-DSA\b`, `\bSPHINCS\+?\b` | ML-KEM / ML-DSA / SLH-DSA | post-quantum | safe | Already quantum-ready | 15-ml-kem |

A rule with several tokens may be one rule whose pattern joins them with `|`. Put the `pqc` and `aes-strong`
and `sha-strong` rules **before** the broken/weak ones in the array, so that on an overlap the safe match is
found first (see the dedup rule in `scan.ts`). `ML-DSA` and `SLH-DSA` must never be reported as DSA; the
lookbehind in the `dsa` pattern handles that, and a test must prove it.

## `scan.ts`

- `severityRank(risk: Risk): number` — broken 3, already-weak 2, weakened 1, safe 0.
- `scan(source: string): readonly Finding[]`:
  - Throw `TypeError` if `source` is not a string.
  - Split into lines (keep `\n` and `\r\n`). For each line and each rule, use `matchAll` to find every match,
    recording the 1-based line and 1-based column and the matched text.
  - **Dedup overlaps:** if two findings cover overlapping characters on the same line, keep the one with the
    higher `severityRank`; on a tie keep the longer match; on a further tie keep the earlier rule. So
    `AES-256` is reported once as safe, never also as a bare match.
  - Return the findings sorted by line, then column, each frozen.
- `summarize(findings): Summary` — count each risk; `total` is the length; `verdict` is `action-needed` if
  any `broken`, else `legacy-weak` if any `already-weak`, else `review` if any `weakened`, else `looks-clear`.

## Tests (write first)

1. Each rule matches its own algorithm on a simple line with the right `algorithm`, `family`, `risk`, `fix`
   and `chapter.href` (href present in `facts.md`).
2. A realistic snippet with several algorithms returns findings in source order with correct line and column:
   ```
   const key = crypto.generateKeyPair('rsa', { modulusLength: 2048 });   // line 1
   const sig = ecdsaSign(secp256k1, msg);                                 // line 2
   const h = sha1(data);                                                  // line 3
   cipher = createCipheriv('aes-128-cbc', k, iv);                        // line 4
   kem = mlKem768.encapsulate(pk);  // ML-KEM                             // line 5
   ```
   Expect: RSA broken (line 1), ECDSA broken + secp256k1 broken (line 2), SHA-1 already-weak (line 3),
   AES-128 weakened (line 4), ML-KEM safe (line 5).
3. **No false positives:** a benign file with the words `description`, `address`, `process`, `codes`,
   `aesthetic`, `header`, `reduces`, `Hellmann` (two n), `WordPress` returns an empty array.
4. `ML-DSA`, `SLH-DSA`, `Kyber` and `Dilithium` are reported `safe` / post-quantum, never as DSA or broken.
5. Overlap: `AES-256` gives one safe finding; `AES-128` gives one weakened finding; a line with both gives
   two findings in column order.
6. `summarize` counts and verdict for: an all-broken input (`action-needed`); only MD5 (`legacy-weak`); only
   AES-128 (`review`); only AES-256 and SHA-256 (`looks-clear`); empty input (`looks-clear`, total 0).
7. `scan` throws `TypeError` for a number, `null` and `undefined`.
8. Column is 1-based and correct when a match is not at the start of the line; a second match on the same line
   is found too.
9. `\r\n` line endings give the same line numbers as `\n`.

## When you finish

1. `npm run typecheck`, `npm test` and `npm run coverage` must all pass.
2. Write `docs/part-a-codex-report.md`: the files you made, test counts per file, the coverage table, the
   findings your code produced for test 2's snippet (algorithm, line, column, risk for each), any place you
   changed or skipped something in this brief and why, and anything you are unsure about. Report honestly: if
   something fails or is missing, say so.
