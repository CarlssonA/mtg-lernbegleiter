import { h } from './dom.js';

// Verlinkt englische und deutsche Wortformen im Text mit demselben Glossar-Eintrag.
export function createLinker(terms) {
  const idByForm = new Map();
  for (const term of terms) {
    for (const form of [term.en, term.de, ...term.aliases, ...term.forms]) idByForm.set(form, term.id);
  }
  const forms = [...idByForm.keys()]
    .sort((a, b) => b.length - a.length)
    .map((form) => form.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  // Ohne Lookbehind, damit es auch auf älteren iPads läuft.
  const pattern = new RegExp(`(^|[^\\p{L}])(${forms.join('|')})(?!\\p{L})`, 'gu');

  // seen: bereits verlinkte Begriffe. Jeder wird pro Bereich nur einmal verlinkt.
  return function link(text, seen = new Set()) {
    const parts = [];
    let end = 0;
    for (const match of text.matchAll(pattern)) {
      const id = idByForm.get(match[2]);
      if (seen.has(id)) continue;
      seen.add(id);
      const start = match.index + match[1].length;
      parts.push(text.slice(end, start), h('a', { class: 'term', href: `#/glossar/${id}` }, match[2]));
      end = start + match[2].length;
    }
    return [...parts, text.slice(end)];
  };
}
