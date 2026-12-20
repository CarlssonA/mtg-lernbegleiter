import { h } from './dom.js';

// Platzhalter: Suche, Filter und Detailansicht folgen in Session 2.
export function createGlossar() {
  const el = h('div', { class: 'glossar' },
    h('header', { class: 'header' },
      h('h1', { class: 'turn' }, 'Glossar'),
      h('div', { class: 'header-actions' }, h('a', { class: 'btn', href: '#/zug' }, 'Zum Zug'))),
    h('p', { class: 'notice' }, 'Das Glossar wird gerade gebaut.'));
  return { el, render() {} };
}
