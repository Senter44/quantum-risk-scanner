export const samples = Object.freeze([
  Object.freeze({
    id: 'legacy',
    label: 'An older login service',
    text: `Key exchange: ECDH over secp256k1
Signatures: ECDSA
Session key wrap: RSA 2048
Password hashing: PBKDF2 with SHA-1
Integrity: HMAC-MD5
Bulk cipher: AES-128-GCM`,
  }),
  Object.freeze({
    id: 'half-fixed',
    label: 'Symmetric fixed, public-key not',
    text: `Key exchange: ECDH over secp256k1
Signatures: Ed25519
Session key wrap: RSA 2048
Password hashing: PBKDF2 with SHA-256
Integrity: HMAC-SHA-256
Bulk cipher: AES-256-GCM`,
  }),
  Object.freeze({
    id: 'ready',
    label: 'Quantum-ready',
    text: `Key exchange: ML-KEM-768
Signatures: ML-DSA-65
Backup signatures: SLH-DSA
Password hashing: PBKDF2 with SHA-256
Integrity: HMAC-SHA-256
Bulk cipher: AES-256-GCM`,
  }),
] as const);
