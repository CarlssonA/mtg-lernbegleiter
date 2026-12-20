import { h } from './js/dom.js';
import { initState } from './js/state.js';
import { createNavigator } from './js/navigator.js';
import { createGlossar } from './js/glossar.js';

const root = document.getElementById('app');

async function loadJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response.json();
}

try {
  const data = await loadJson('data/steps.json');
  initState(data.steps.length);

  const views = { '#/zug': createNavigator(data), '#/glossar': createGlossar() };
  const show = () => {
    const view = views[location.hash] ?? views['#/zug'];
    root.replaceChildren(view.el);
    view.render();
  };
  window.addEventListener('hashchange', show);
  show();
} catch (error) {
  console.error(error);
  root.replaceChildren(h('p', { class: 'notice' }, 'Die Inhalte konnten nicht geladen werden. Bitte lade die Seite neu.'));
}
