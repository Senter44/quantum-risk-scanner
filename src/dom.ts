import { riskClass, riskLabel } from './format.ts';
import type { CourseLink, Risk } from './lib/types.ts';

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K, text = '', attrs: Record<string, string> = {},
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.textContent = text;
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  return node;
}

export function courseLink({ text, href }: CourseLink) {
  return el('a', text, { href, target: '_blank', rel: 'noopener' });
}

export function badge(risk: Risk) {
  return el('span', riskLabel(risk), { class: 'badge ' + riskClass(risk) });
}
