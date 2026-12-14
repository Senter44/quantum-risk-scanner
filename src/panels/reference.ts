import { chapters, copy, levels } from '../content/copy.ts';
import { badge, courseLink, el } from '../dom.ts';

export function reference() {
  const guide = el('section', '', { id: 'guide' });
  const cards = el('div', '', { class: 'cards' });
  for (const { risk, description } of levels) {
    const card = el('article');
    const heading = el('h3');
    heading.append(badge(risk));
    card.append(heading, el('p', description));
    cards.append(card);
  }

  const courses = el('nav', '', { id: 'course', 'aria-label': copy.chapters });
  courses.append(el('h2', copy.chapters), ...chapters.map(courseLink));
  guide.append(el('h2', copy.guide), cards, courses);
  return guide;
}
