# Part B brief for Codex: the page

You are Codex, building Part B: a single public page that runs the Part A scanner live. A person pastes code
or picks a sample, and the page shows the cryptography a quantum computer would break, with the fix and a
link to the course chapter. Afterwards Claude will read every file, run the tests, build it, and open it in a
browser at phone and desktop widths.

Before you start, read, all of it:
- this brief;
- `docs/facts.md`: the only source of outside facts. Every explaining sentence on the page must restate a
  row there; add no new number, name or date;
- `src/lib/scan.ts` and `src/lib/types.ts`: the library you will call. **Do not change anything under
  `src/lib/`, and do not change any existing file in `test/`.** They are finished and verified.

Work only inside this folder (`site/`). No network access; do not install packages (they are installed); do
not run git. Do not edit `docs/facts.md`, `docs/part-a-brief.md` or this brief.

## What the page must do

1. Load with a default sample already in the input and already scanned, so something meaningful shows before
   any interaction.
2. Let the person edit the text or pick one of three samples; the results update whenever the text changes.
3. Show a **scorecard** (the verdict and the counts) and a **list of findings**: for each finding, the line
   and column, the matched text, the algorithm, a risk badge, the reason, the fix, and a link to the course
   chapter. When there are no findings, show a short "looks clear" message instead of an empty list.
4. Explain, briefly and grounded in `facts.md`, what the four risk levels mean, and state the limits: the
   scanner reads only the text on the page, reaches no network and no real system, and cannot prove code is
   safe (facts.md "Do not say").

## Call the library, do not reimplement it

```ts
import { scan, summarize } from './lib/scan.ts';
import type { Finding, Summary } from './lib/types.ts';
```

`scan(text)` returns the findings (each has `line, column, match, algorithm, family, risk, reason, fix,
chapter {text, href}`); `summarize(findings)` returns `{ broken, alreadyWeak, weakened, safe, total,
verdict }`. Use these for everything. Do not re-detect anything yourself and do not hard-code any finding.

## Files to create

```
index.html              strict CSP meta tag, title, root element, module script
src/main.ts             entry: build the page, load the default sample, wire events
src/dom.ts              tiny DOM helpers (create element with text/attrs; NO innerHTML)
src/format.ts           pure formatting helpers (tested)
src/page.css            styles, with design tokens as CSS variables
src/content/copy.ts     page text (headings, intro, risk-level cards, limits) — grounded in facts.md
src/content/samples.ts  the three sample snippets (frozen)
src/panels/scanner.ts   builds input + results, calls scan()/summarize(), renders findings
src/panels/reference.ts builds the four risk-level cards and the course links
test/*.test.ts          at least format, samples, and a jsdom render test
```

Keep the page's `src` files under 400 lines each, functions under 50 lines, lines at most 110 characters.

## `format.ts` (pure, tested)

Export these, and nothing that needs the DOM:
- `riskLabel(risk): string` — `broken`→"Broken", `already-weak`→"Already weak", `weakened`→"Weakened",
  `safe`→"Safe".
- `riskClass(risk): string` — a CSS class suffix: `broken`→"is-broken", `already-weak`→"is-legacy",
  `weakened`→"is-weak", `safe`→"is-safe". (A badge must carry BOTH the colour class and the text label, so
  colour is never the only signal.)
- `verdictText(verdict): string` — `action-needed`→"Action needed: quantum-breakable cryptography found",
  `legacy-weak`→"Legacy weak cryptography found", `review`→"Worth a review", `looks-clear`→"Looks clear".
- `countsLine(summary): string` — e.g. "4 broken · 2 already weak · 1 weakened · 0 safe".
- `position(finding): string` — e.g. "line 2, col 23".

These phrasings are UI text, not facts, so they need no facts.md row.

## `samples.ts` (frozen) and their exact summaries

Three samples, in this order. A test must assert `summarize(scan(sample))` equals the summary given.

1. id `legacy`, label "An older login service", text:
   ```
   Key exchange: ECDH over secp256k1
   Signatures: ECDSA
   Session key wrap: RSA 2048
   Password hashing: PBKDF2 with SHA-1
   Integrity: HMAC-MD5
   Bulk cipher: AES-128-GCM
   ```
   Summary: `{ broken: 4, alreadyWeak: 2, weakened: 1, safe: 0, total: 7, verdict: 'action-needed' }`.

2. id `half-fixed`, label "Symmetric fixed, public-key not", text:
   ```
   Key exchange: ECDH over secp256k1
   Signatures: Ed25519
   Session key wrap: RSA 2048
   Password hashing: PBKDF2 with SHA-256
   Integrity: HMAC-SHA-256
   Bulk cipher: AES-256-GCM
   ```
   Summary: `{ broken: 4, alreadyWeak: 0, weakened: 0, safe: 3, total: 7, verdict: 'action-needed' }`.

3. id `ready`, label "Quantum-ready", text:
   ```
   Key exchange: ML-KEM-768
   Signatures: ML-DSA-65
   Backup signatures: SLH-DSA
   Password hashing: PBKDF2 with SHA-256
   Integrity: HMAC-SHA-256
   Bulk cipher: AES-256-GCM
   ```
   Summary: `{ broken: 0, alreadyWeak: 0, weakened: 0, safe: 6, total: 6, verdict: 'looks-clear' }`.

The default sample loaded on page load is `legacy`.

## Building the DOM

- No `innerHTML`, no `document.write`, no inline event handlers. Build nodes with `createElement`,
  `textContent` and `setAttribute`. A course link is an `<a>` with `href` from the finding's `chapter.href`,
  `target="_blank"` and `rel="noopener"`, text from `chapter.text`.
- The results region has `aria-live="polite"` so updates are announced. The textarea has a real `<label>`.
  Sample choices are `<button>` elements (keyboard-usable). Risk badges show the text label from
  `riskLabel`, never colour alone.
- No `console` anywhere in `src/`. No `any`. Handle a scan of empty text without throwing.

## `index.html`

- A strict CSP meta tag. The page needs no network and no inline script:
  `default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:;
  base-uri 'none'; form-action 'none'`.
- `<title>`: "Is your crypto quantum-safe? Scan it and see."
- `lang="en"`, viewport meta, one root element the script fills, and the module script.

## Tests (write first where you can)

1. `format.ts`: each helper for every input listed above.
2. `samples.ts`: there are three samples in the given order; for each, `summarize(scan(sample.text))` equals
   the summary above.
3. A jsdom render test for `main.ts` (or the scanner panel): after init,
   - the default (`legacy`) findings are on the page (e.g. a node with text "RSA" and a badge "Broken"),
   - the scorecard shows the verdict text and the counts line,
   - at least one finding row contains an `<a>` whose `href` is a `senter44.github.io` course URL,
   - setting the textarea value to the `ready` sample and dispatching an `input` event replaces the results
     with six "Safe" findings and the "Looks clear" verdict,
   - clearing the textarea shows the "looks clear" empty message and does not throw,
   - the document contains no element whose `innerHTML` was set (check structure, e.g. links have real
     `href` nodes).
4. Coverage at least 80% per file for the `src` files you add (the library is already covered).

## When you finish

1. `npm run typecheck`, `npm test`, `npm run coverage` and `npm run build` must all pass.
2. Write `docs/part-b-codex-report.md`: the files you made, test counts per file, the coverage table, the
   build output sizes, the three samples' summaries as your code produced them, anything you changed or
   skipped from this brief and why, and anything you are unsure about. Report honestly; if something fails,
   say so. Do not touch `src/lib/` or any existing test file.
