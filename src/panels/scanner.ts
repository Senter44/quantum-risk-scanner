import { copy } from '../content/copy.ts';
import { samples } from '../content/samples.ts';
import { badge, courseLink, el } from '../dom.ts';
import { countsLine, position, verdictText } from '../format.ts';
import { scan, summarize } from '../lib/scan.ts';
import type { Finding, Summary } from '../lib/types.ts';

function chart({ broken, alreadyWeak, weakened, total }: Summary) {
  const ring = el('div', '', { class: 'chart' });
  if (total) {
    ring.style.setProperty('--first', `${100 * broken / total}%`);
    ring.style.setProperty('--second', `${100 * (broken + alreadyWeak) / total}%`);
    ring.style.setProperty('--third', `${100 * (broken + alreadyWeak + weakened) / total}%`);
  }
  const center = el('div');
  center.append(el('strong', String(total)), el('span', total === 1 ? copy.single : copy.findings));
  ring.append(center);
  return ring;
}

function scorecard(summary: Summary) {
  const card = el('div', '', { class: 'scorecard' });
  const heading = el('h2', copy.score);
  heading.append(el('span', copy.live, { class: 'live' }));
  const verdict = el('div', '', { class: 'verdict' });
  verdict.append(chart(summary), el('p', verdictText(summary.verdict)));
  const counts = el('p', '', { class: 'counts' });
  countsLine(summary).split(' · ').forEach((item, index) => {
    if (index) counts.append(el('span', ' · ', { class: 'separator' }));
    counts.append(el('span', item, { class: 'count' }));
  });
  card.append(heading, verdict, counts);
  return card;
}

function findingRow(finding: Finding) {
  const row = el('li');
  const match = el('div', '', { class: 'match' });
  match.append(el('code', finding.match), el('small', position(finding)));
  const explanation = el('div', '', { class: 'reason' });
  explanation.append(el('strong', finding.algorithm), el('p', finding.reason));
  const fix = el('div', finding.fix, { class: 'fix' });
  fix.prepend(el('strong', copy.fix));
  row.append(match, badge(finding.risk), explanation, fix, courseLink(finding.chapter));
  return row;
}

function findingList(findings: readonly Finding[]) {
  const section = el('section', '', { id: 'findings' });
  const heading = el('h2', copy.findings);
  section.append(heading);
  if (!findings.length) {
    section.append(el('p', copy.empty, { class: 'empty' }));
    return section;
  }
  const table = el('div', '', { class: 'table' });
  const labels = el('div', '', { class: 'columns', 'aria-hidden': 'true' });
  for (const label of [copy.match, copy.risk, copy.reason, copy.fix, copy.course]) {
    labels.append(el('span', label));
  }
  const list = el('ol', '', { role: 'list' });
  for (const finding of findings) list.append(findingRow(finding));
  table.append(labels, list);
  section.append(table);
  return section;
}

function editor() {
  const panel = el('div', '', { class: 'editor' });
  const toolbar = el('div', '', { class: 'toolbar' });
  const clear = el('button', copy.clear, { type: 'button', class: 'clear' });
  toolbar.append(el('label', copy.input, { for: 'code' }), clear);
  const area = el('div', '', { class: 'area' });
  const lines = el('pre', '', { class: 'lines', 'aria-hidden': 'true' });
  const input = el('textarea', '', {
    id: 'code', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off',
    wrap: 'off', placeholder: copy.placeholder, 'aria-describedby': 'limits',
  });
  input.addEventListener('scroll', () => { lines.scrollTop = input.scrollTop; });
  area.append(lines, input);
  panel.append(toolbar, area);
  return { panel, input, lines, clear };
}

export function scanner(initial: string) {
  const container = el('div', '', { class: 'scanner' });
  const choices = el('div', '', { class: 'samples' });
  const { panel, input, lines, clear } = editor();
  const results = el('section', '', {
    'aria-label': copy.score, 'aria-live': 'polite', 'aria-atomic': 'true',
  });
  const details = el('div');
  const buttons = samples.map(sample => {
    const button = el('button', sample.label, { type: 'button' });
    button.addEventListener('click', () => load(sample.text));
    return button;
  });

  function update() {
    const text = input.value;
    const findings = scan(text);
    const lineCount = text.split('\n').length;
    lines.style.setProperty('--digits', String(lineCount).length + 'ch');
    lines.textContent = Array.from({ length: lineCount }, (_, index) => index + 1).join('\n');
    lines.scrollTop = input.scrollTop;
    buttons.forEach((button, index) => {
      button.setAttribute('aria-pressed', String(samples[index]?.text === text));
    });
    results.replaceChildren(scorecard(summarize(findings)));
    details.replaceChildren(findingList(findings));
  }

  function load(text: string) {
    input.value = text;
    input.setSelectionRange(0, 0);
    input.scrollTop = input.scrollLeft = 0;
    update();
  }

  clear.addEventListener('click', () => {
    load('');
    input.focus();
  });
  input.addEventListener('input', update);
  choices.append(el('span', copy.samples), ...buttons);
  const workspace = el('div', '', { class: 'workspace' });
  workspace.append(panel, results);
  container.append(choices, workspace, el('p', copy.limits, { id: 'limits' }), details);
  load(initial);
  return container;
}
