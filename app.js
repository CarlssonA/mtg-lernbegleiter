import { h } from './js/dom.js';
import { goToStep, initState } from './js/state.js';
import { createLinker } from './js/terms.js';
import { createNavigator } from './js/navigator.js';
import { createGlossar } from './js/glossar.js';

const root = document.getElementById('app');

async function loadJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response.json();
}

try {
  const [data, terms] = await Promise.all([loadJson('data/steps.json'), loadJson('data/keywords.json')]);
  initState(data.steps.length);

  const link = createLinker(terms);
  const navigator = createNavigator(data, link);
  const glossar = createGlossar(terms, data.steps, link);

  // Routen: #/zug, #/zug/<step>, #/glossar, #/glossar/<begriff>
  const show = () => {
    const [, route, id] = location.hash.split('/');
    const view = route === 'glossar' ? glossar : navigator;
    if (view === navigator && id) {
      const index = data.steps.findIndex((step) => step.id === id);
      if (index >= 0) goToStep(index);
      // Sonst würde ein Reload den gespeicherten Step wieder überschreiben.
      history.replaceState(null, '', '#/zug');
    }
    if (view.el.parentElement !== root) root.replaceChildren(view.el);
    view.render(id);
  };
  window.addEventListener('hashchange', show);
  show();
} catch (error) {
  console.error(error);
  root.replaceChildren(h('p', { class: 'notice' }, 'Die Inhalte konnten nicht geladen werden. Bitte lade die Seite neu.'));
}

// Offline-Betrieb. Auf localhost aus, damit Änderungen beim Entwickeln sofort sichtbar sind.
if ('serviceWorker' in navigator && location.hostname !== 'localhost') {
  navigator.serviceWorker.register('sw.js').catch((error) => console.error('Service Worker:', error));
}
