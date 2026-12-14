# Facts for the quantum-readiness scanner (checked 14 December 2026)

Every outside fact the scanner or the page states must come from this file. The scanner reports risk and a
fix; both must match a row here. Text written for the page may explain, but must add no new fact, number,
name or date. Claude checked each source on the date above.

## What a quantum computer does to cryptography

| ID | Fact | Source |
|---|---|---|
| Q1 | Shor's algorithm (1994) lets a large quantum computer factor integers and solve discrete logarithms efficiently, which breaks RSA, Diffie–Hellman and elliptic-curve cryptography. | [Course 13 · Quantum attacks](https://senter44.github.io/learning-notes/encryption/13-quantum-attacks.html) |
| Q2 | Grover's algorithm (1996) speeds up brute-force search quadratically, so an n-bit symmetric key or hash preimage has only about n/2 bits of security against a quantum attacker. Doubling the size restores the margin. | [Course 13 · Quantum attacks](https://senter44.github.io/learning-notes/encryption/13-quantum-attacks.html) |
| Q3 | "Harvest now, decrypt later": an attacker can record encrypted traffic today and decrypt it once a quantum computer exists, so data that must stay secret for years is at risk now. | [Course 13 · Quantum attacks](https://senter44.github.io/learning-notes/encryption/13-quantum-attacks.html) |

## The scorecard: who falls, who just needs longer keys

From the course chapter's own scorecard. The scanner uses exactly this grouping.

| ID | Algorithm | Quantum effect | Verdict | Source |
|---|---|---|---|---|
| S1 | RSA | Shor factors the modulus | Broken — replace | [Course 13 scorecard](https://senter44.github.io/learning-notes/encryption/13-quantum-attacks.html#scorecard) |
| S2 | Diffie–Hellman, ECDH, ECDSA, Schnorr, DSA, ElGamal | Shor solves the discrete logarithm | Broken — replace | [Course 13 scorecard](https://senter44.github.io/learning-notes/encryption/13-quantum-attacks.html#scorecard) |
| S3 | AES-128 | Grover halves the key search to about 64 bits | Weakened — acceptable, but prefer a larger key | [Course 13 scorecard](https://senter44.github.io/learning-notes/encryption/13-quantum-attacks.html#scorecard) |
| S4 | AES-256, AES-192, ChaCha20 | Grover halves the key search; 256 drops to about 128 bits, 192 to about 96, both still safe | Safe | [Course 13 scorecard](https://senter44.github.io/learning-notes/encryption/13-quantum-attacks.html#scorecard) and row Q2 |
| S5 | SHA-256, SHA-384, SHA-512, SHA-3 | Grover halves preimage strength to about half the output, which stays large enough | Safe | [Course 13 scorecard](https://senter44.github.io/learning-notes/encryption/13-quantum-attacks.html#scorecard) and row Q2 |
| S6 | ML-KEM, ML-DSA, SLH-DSA | Built on problems with no known fast quantum attack | Designed to resist quantum computers | [Course 13 scorecard](https://senter44.github.io/learning-notes/encryption/13-quantum-attacks.html#scorecard) |

## The fixes (the post-quantum standards)

| ID | Fact | Source |
|---|---|---|
| F1 | On 13 August 2024, NIST published its first three finalized post-quantum standards: FIPS 203, 204 and 205. | [NIST announcement, 13 Aug 2024](https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards) |
| F2 | FIPS 203 is ML-KEM, a key-encapsulation method for general encryption, derived from CRYSTALS-Kyber. Use it in place of RSA and Diffie–Hellman key exchange. | [NIST announcement](https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards) · [Course 15 · ML-KEM](https://senter44.github.io/learning-notes/encryption/15-ml-kem.html) |
| F3 | FIPS 204 is ML-DSA, the primary digital-signature standard, derived from CRYSTALS-Dilithium. Use it in place of RSA, ECDSA and Schnorr signatures. | [NIST announcement](https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards) |
| F4 | FIPS 205 is SLH-DSA, a second, hash-based signature standard derived from SPHINCS+, intended as a backup to ML-DSA. | [NIST announcement](https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards) |
| F5 | A common migration path is hybrid: run the classical algorithm and a post-quantum one together, so the result is safe if either holds. | [Course 16 · Hybrid migration](https://senter44.github.io/learning-notes/encryption/16-hybrid-migration.html) |

## Already weak, before any quantum computer

The scanner also flags cryptography that is unsafe by today's classical standards.

| ID | Fact | Source |
|---|---|---|
| L1 | MD5 and SHA-1 are no longer collision-resistant and should not be used for signatures or integrity. | [Course 6 · Hashes](https://senter44.github.io/learning-notes/encryption/06-hashes.html) |
| L2 | DES, Triple DES (3DES) and RC4 are legacy ciphers considered unsafe today; use AES instead. | [Course 4 · Inside AES](https://senter44.github.io/learning-notes/encryption/04-inside-aes.html) |

## Course chapters the scanner links to

| Topic | Link |
|---|---|
| Quantum attacks (Shor, Grover, scorecard) | https://senter44.github.io/learning-notes/encryption/13-quantum-attacks.html |
| RSA | https://senter44.github.io/learning-notes/encryption/09-rsa.html |
| Signatures (ECDSA, Schnorr) | https://senter44.github.io/learning-notes/encryption/11-signatures.html |
| Inside AES | https://senter44.github.io/learning-notes/encryption/04-inside-aes.html |
| Hashes | https://senter44.github.io/learning-notes/encryption/06-hashes.html |
| ML-KEM | https://senter44.github.io/learning-notes/encryption/15-ml-kem.html |
| Hybrid migration | https://senter44.github.io/learning-notes/encryption/16-hybrid-migration.html |

## Do not say

- Do not give a date for when a quantum computer will break RSA. Timing is expert opinion, not a fact
  (the course says so). The scanner reports risk, not a deadline.
- Do not claim the scanner proves code is safe. It flags patterns it recognises; it cannot see every use of
  cryptography, and it never inspects a running system, a network or any credentials.
- Do not recommend a specific migration for a real production system. This is a teaching tool on sample text.
