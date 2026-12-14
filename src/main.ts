import './page.css';
import { copy } from './content/copy.ts';
import { samples } from './content/samples.ts';
import { el } from './dom.ts';
import { reference } from './panels/reference.ts';
import { scanner } from './panels/scanner.ts';

function masthead() {
  const header = el('header');
  const bar = el('div', '', { class: 'wrap bar' });
  const brand = el('strong', copy.brand);
  brand.prepend(el('span', '', { class: 'atom', 'aria-hidden': 'true' }));
  const nav = el('nav');
  nav.append(
    el('a', copy.findings, { href: '#findings' }),
    el('a', copy.guide, { href: '#guide' }),
    el('a', copy.chapters, { href: '#course' }),
  );
  bar.append(brand, nav);
  header.append(bar);
  return header;
}

// Project the circular cross sections of a tilted torus onto the page.
function illustration() {
  const art = el('div', '', { class: 'illustration', 'aria-hidden': 'true' });
  const torus = el('div', '', { class: 'torus' });
  for (let i = 0; i < 48; i++) {
    const angle = i * Math.PI / 24;
    const x = Math.cos(angle);
    const y = Math.sin(angle) * 0.46;
    const ring = el('i');
    ring.style.transform = `matrix(${x}, ${y}, 0, 0.89, ${x * 90}, ${y * 90})`;
    torus.append(ring);
  }
  art.append(torus);
  return art;
}

function intro() {
  const section = el('div', '', { class: 'intro' });
  const title = el('h1', copy.title);
  title.append(el('span', copy.question));
  section.append(title, el('p', copy.intro), illustration());
  return section;
}

const main = el('main', '', { class: 'wrap' });
main.append(intro(), scanner(samples[0].text), reference());
document.getElementById('app')!.replaceChildren(masthead(), main);
