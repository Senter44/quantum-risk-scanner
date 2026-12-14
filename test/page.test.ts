// @vitest-environment jsdom
import { beforeEach, expect, test, vi } from 'vitest';
import { samples } from '../src/content/samples.ts';
import { countsLine, position, riskClass, riskLabel, verdictText } from '../src/format.ts';
import { scan, summarize } from '../src/lib/scan.ts';
import facts from '../docs/facts.md?raw';

function editor() {
  return document.querySelector('textarea')!;
}

function edit(text: string) {
  editor().value = text;
  editor().dispatchEvent(new Event('input', { bubbles: true }));
}

function checkResults(text: string) {
  const findings = scan(text);
  const summary = summarize(findings);
  const score = document.querySelector('[aria-live="polite"] .scorecard')!;
  expect(score.textContent).toContain(verdictText(summary.verdict));
  expect(score.textContent).toContain(countsLine(summary));
  expect(score.querySelector('.chart strong')?.textContent).toBe(String(summary.total));
  const rows = document.querySelectorAll('#findings li');
  expect(rows).toHaveLength(summary.total);
  rows.forEach((row, index) => {
    const finding = findings[index]!;
    expect(row.querySelector('code')?.textContent).toBe(finding.match);
    expect(row.querySelector('.badge.' + riskClass(finding.risk))?.textContent)
      .toBe(riskLabel(finding.risk));
    for (const value of [position(finding), finding.algorithm, finding.reason, finding.fix]) {
      expect(row.textContent).toContain(value);
    }
    const link = row.querySelector('a')!;
    expect(link.textContent).toBe(finding.chapter.text);
    expect(link.getAttribute('href')).toBe(finding.chapter.href);
    expect(link.hostname).toBe('senter44.github.io');
    expect(link.target).toBe('_blank');
    expect(link.rel).toBe('noopener');
  });
}

beforeEach(async () => {
  vi.resetModules();
  const root = document.createElement('div');
  root.id = 'app';
  document.body.replaceChildren(root);
  await import('../src/main.ts');
});

test('the labelled editor starts with a live legacy scorecard and complete findings', () => {
  expect(editor().labels[0]?.textContent).toContain('Code input');
  expect(editor().value).toBe(samples[0].text);
  checkResults(samples[0].text);
  expect(document.querySelector('#findings')?.textContent).toContain('RSA');
  expect(document.querySelectorAll('#findings .is-broken')).toHaveLength(4);
});

test('editing replaces the initial results with six safe findings, then an empty message', () => {
  edit(samples[2].text);
  checkResults(samples[2].text);
  expect(document.querySelectorAll('#findings .is-safe')).toHaveLength(6);
  expect(document.querySelector('.scorecard')?.textContent).toContain('Looks clear');
  expect(() => edit('')).not.toThrow();
  checkResults('');
  expect(document.querySelector('#findings ol')).toBeNull();
  expect(document.querySelector('#findings')?.textContent).toContain('Looks clear');
});

test('a mix of risks divides the chart by count and unmatched input resets it', () => {
  edit('RSA MD5 AES-128 SHA-256');
  checkResults(editor().value);
  const ring = document.querySelector<HTMLElement>('.chart')!;
  expect(ring.style.getPropertyValue('--first')).toBe('25%');
  expect(ring.style.getPropertyValue('--second')).toBe('50%');
  expect(ring.style.getPropertyValue('--third')).toBe('75%');
  edit('plain text');
  checkResults(editor().value);
  expect(document.querySelector('.chart')?.hasAttribute('style')).toBe(false);
  expect(document.querySelector('#findings .empty')?.textContent).toContain('Looks clear');
});

test('each sample button loads and scans its own text, and edits clear the selection', () => {
  const buttons = document.querySelectorAll<HTMLButtonElement>('button[aria-pressed]');
  expect([...buttons].map(button => button.textContent)).toEqual(samples.map(sample => sample.label));
  buttons.forEach((button, index) => {
    edit('MD5');
    expect(document.querySelector('[aria-pressed="true"]')).toBeNull();
    button.click();
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(editor().value).toBe(samples[index]!.text);
    checkResults(editor().value);
  });
});

test('other verdicts, scrolling and the clear button work on pasted text', () => {
  edit('AES-128');
  checkResults('AES-128');
  edit('\n'.repeat(30) + 'MD5');
  checkResults(editor().value);
  editor().scrollTop = 54;
  editor().dispatchEvent(new Event('scroll'));
  expect(document.querySelector('.lines')?.scrollTop).toBe(54);
  document.querySelector<HTMLButtonElement>('.clear')!.click();
  expect(editor().value).toBe('');
  expect(document.activeElement).toBe(editor());
  checkResults('');
});

test('input is always text and the page never uses the HTML setter', async () => {
  const setter = vi.spyOn(Element.prototype, 'innerHTML', 'set');
  try {
    vi.resetModules();
    await import('../src/main.ts');
    edit('<img src=x onerror=alert(1)>\n</textarea><script>rSa</script>');
    checkResults(editor().value);
    expect(document.querySelector('img, script, [onerror]')).toBeNull();
    expect(setter).not.toHaveBeenCalled();
  } finally {
    setter.mockRestore();
  }
});

test('the risk guide labels every risk and all course links are in the facts file', () => {
  const labels = document.querySelectorAll('#guide .badge');
  expect([...labels].map(node => node.textContent)).toEqual(['Broken', 'Already weak', 'Weakened', 'Safe']);
  expect(document.querySelectorAll('#guide a').length).toBeGreaterThan(0);
  for (const link of document.querySelectorAll<HTMLAnchorElement>('a[target="_blank"]')) {
    expect(facts).toContain(link.href);
    expect(link.rel).toBe('noopener');
  }
});
