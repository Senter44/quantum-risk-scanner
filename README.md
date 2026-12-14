# Quantum Risk Scanner

One browser page that reads code or configuration text and flags the cryptography a quantum computer would
break, with the fix. Paste your own text or pick a sample. Each finding shows the algorithm, why a quantum
computer affects it (Shor or Grover), what to use instead, and a link to the matching course chapter.

The scanner reads only the text on the page. It reaches no network and inspects no running system, it
handles no keys or credentials, and it cannot prove that code is safe: it recognises names it knows and can
miss the rest. It flags weak cryptography so a person can plan to replace it.

With Node 24 and the existing dependencies, run `npm run dev` and open the localhost URL it prints.
Run `npm run typecheck`, `npm test`, `npm run coverage` and `npm run build` to check the project. The static
build goes to `dist/`.

What it recognises, and what it says, comes from the quantum-attacks chapter of the author's course and from
NIST's 2024 post-quantum standards (ML-KEM, ML-DSA and SLH-DSA). Every fact is listed in
[docs/facts.md](docs/facts.md).

OpenAI Codex built the scanner library (Part A) and the page (Part B). Claude wrote the facts file and the
briefs, reviewed every file, recomputed the findings by hand, and checked the page in a browser.

- [Facts](docs/facts.md)
- [Part A brief](docs/part-a-brief.md) · [Part A report](docs/part-a-codex-report.md)
- [Part B brief](docs/part-b-brief.md) · [Part B report](docs/part-b-codex-report.md)
