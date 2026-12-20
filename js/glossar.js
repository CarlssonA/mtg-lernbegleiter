import { h, icon } from './dom.js';

const ALL = 'Alle';
const TAGS = [ALL, 'Grundlagen', 'Kampf', 'Schutz', 'Timing'];
const lower = (text) => text.toLocaleLowerCase('de');

export function createGlossar(terms, steps, link) {
  let selected = terms[0].id;
  let tag = ALL;

  const namesOf = (term) => [term.en, term.de, ...term.aliases, ...term.forms].map(lower);
  const query = () => lower(search.value.trim());
  const matches = (term) => (tag === ALL || term.tag === tag)
    && namesOf(term).some((name) => name.includes(query()));

  const search = h('input', {
    class: 'search', type: 'search', placeholder: 'Begriff suchen, Englisch oder Deutsch',
    'aria-label': 'Begriff suchen', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', oninput: () => update(),
  });
  const chips = TAGS.map((name) =>
    h('button', { class: 'chip', type: 'button', onclick: () => { tag = name; update(); } }, name));
  const rows = terms.map((term) => ({
    term,
    el: h('a', { class: 'term-row', href: `#/glossar/${term.id}` },
      h('strong', {}, term.en), h('span', {}, term.de)),
  }));
  const empty = h('p', { class: 'empty' }, 'Kein Begriff gefunden.');
  const list = h('nav', { class: 'panel term-list', 'aria-label': 'Begriffe' }, rows.map(({ el }) => el), empty);
  const detail = h('article', { class: 'panel card detail' });

  const el = h('div', { class: 'glossar' },
    h('header', { class: 'header' },
      h('h1', { class: 'turn' }, 'Glossar'),
      h('div', { class: 'header-actions' }, h('a', { class: 'btn', href: '#/zug' }, 'Zurück zum Zug'))),
    h('div', { class: 'filters' }, search, h('div', { class: 'chips' }, chips)),
    h('main', { class: 'glossar-columns' }, list, detail));

  function renderDetail(term) {
    const seen = new Set([term.id]);
    const step = steps.find((item) => item.id === term.step);
    detail.replaceChildren(...[
      h('p', { class: 'label accent' }, term.tag),
      h('div', { class: 'names' },
        h('div', {}, h('p', { class: 'label' }, 'Englisch'), h('h2', { class: 'name', lang: 'en' }, term.en)),
        h('div', {}, h('p', { class: 'label' }, 'Deutsch'), h('p', { class: 'name' }, term.de))),
      term.aliases.length ? h('p', { class: 'muted also' }, `Auch: ${term.aliases.join(', ')}`) : null,
      h('h3', { class: 'label' }, 'Was bedeutet das?'),
      h('p', { class: 'what' }, link(term.text, seen)),
      term.note && h('p', { class: 'hint' }, icon('info'),
        h('span', {}, h('strong', {}, 'Gut zu wissen: '), link(term.note, seen))),
      step && h('a', { class: 'btn step-link', href: `#/zug/${step.id}` }, `Wichtig in: ${step.en}`, icon('arrow')),
    ].filter(Boolean));
    detail.scrollTop = 0;
  }

  function update(preferred) {
    const visible = rows.filter(({ term, el: row }) => {
      row.hidden = !matches(term);
      return !row.hidden;
    });
    empty.hidden = visible.length > 0;
    chips.forEach((chip, index) => chip.setAttribute('aria-pressed', TAGS[index] === tag));
    // Genauer Treffer geht vor („Stapel“ zeigt Stack, nicht Ablagestapel), dann die bisherige Auswahl.
    const current = visible.find(({ term }) => term.id === preferred)
      ?? visible.find(({ term }) => namesOf(term).includes(query()))
      ?? visible.find(({ term }) => term.id === selected) ?? visible[0];
    if (current) selected = current.term.id;
    for (const { term, el: row } of rows) {
      if (term.id === selected) row.setAttribute('aria-current', 'true');
      else row.removeAttribute('aria-current');
    }
    detail.hidden = !current;
    if (current) renderDetail(current.term);
  }

  function render(id) {
    const term = terms.find((item) => item.id === id);
    if (term) {
      selected = term.id;
      if (!matches(term)) { search.value = ''; tag = ALL; }
    }
    update(term?.id);
    rows.find((row) => row.term.id === selected).el.scrollIntoView({ block: 'nearest' });
  }

  return { el, render };
}
