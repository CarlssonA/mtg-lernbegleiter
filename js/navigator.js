import { h, icon } from './dom.js';
import { getState, goToStep, nextTurn, setChecked } from './state.js';

// Baut die Ansicht einmal auf; render() aktualisiert danach nur, was sich ändert.
export function createNavigator(data, link) {
  const { phases, speeds, allowedSets, checks, rules, steps } = data;
  const stepsOf = (phase) => steps.filter((step) => step.phase === phase.id);

  const act = (change) => () => { change(); render(); };
  const advance = () => {
    const { step } = getState();
    if (step === steps.length - 1) nextTurn();
    else goToStep(step + 1);
  };

  const turnLabel = h('h1', { class: 'turn' });
  const stepLabel = h('span', { class: 'muted' });
  const header = h('header', { class: 'header' },
    turnLabel, stepLabel,
    h('div', { class: 'header-actions' },
      h('a', { class: 'btn', href: '#/glossar' }, icon('book'), 'Glossar'),
      h('button', { class: 'btn', type: 'button', onclick: act(nextTurn) }, 'Nächster Zug')));

  const phaseEls = phases.map((phase) => h('div', { class: 'phase', style: `--n:${stepsOf(phase).length}` },
    h('span', { class: 'phase-name' }, phase.short),
    h('div', { class: 'bars' }, stepsOf(phase).map(() => h('span', { class: 'bar' })))));
  const bar = h('div', { class: 'phases', 'aria-hidden': 'true' }, phaseEls);
  const bars = [...bar.querySelectorAll('.bar')];

  const stepButtons = steps.map((step, index) =>
    h('button', { class: 'step', type: 'button', onclick: act(() => goToStep(index)) }, step.en));
  const list = h('nav', { class: 'panel steps', 'aria-label': 'Schritte' },
    phases.map((phase) => h('section', {},
      h('h2', { class: 'label' }, phase.de),
      stepsOf(phase).map((step) => stepButtons[steps.indexOf(step)]))));

  const card = h('article', { class: 'panel card', 'aria-live': 'polite' });

  const checkRows = checks.map((check) => {
    const input = h('input', { type: 'checkbox', onchange: () => setChecked(check.id, input.checked) });
    const now = h('span', { class: 'now' }, 'Jetzt');
    const row = h('label', { class: 'check' }, input,
      h('span', { class: 'box' }, icon('check')),
      h('span', { class: 'check-text' }, h('strong', {}, check.title), h('small', {}, check.hint)),
      now);
    return { id: check.id, input, now, row };
  });
  const ruleTerms = new Set();
  const side = h('aside', { class: 'side' },
    h('section', { class: 'panel' },
      h('h2', { class: 'side-title' }, 'Checkliste für diesen Zug'),
      checkRows.map(({ row }) => row)),
    h('section', { class: 'panel rules' },
      h('h2', { class: 'side-title' }, 'Merksatz'),
      rules.map((rule) => h('p', {}, h('strong', {}, link(`${rule.title}: `, ruleTerms)), link(rule.text, ruleTerms)))));

  const back = h('button', { class: 'big back', type: 'button', onclick: act(() => goToStep(getState().step - 1)) }, 'Zurück');
  const nextText = h('span');
  const next = h('button', { class: 'big next', type: 'button', onclick: act(advance) }, nextText, icon('arrow'));

  const el = h('div', { class: 'navigator' }, header, bar,
    h('main', { class: 'columns' }, list, card, side),
    h('footer', { class: 'footer' }, back, next));

  function renderCard(step) {
    const phase = phases.find((item) => item.id === step.phase);
    const siblings = stepsOf(phase);
    const speed = speeds[step.speed];
    const seen = new Set();
    const position = siblings.length > 1 ? ` · Schritt ${siblings.indexOf(step) + 1} von ${siblings.length}` : '';
    card.replaceChildren(...[
      h('p', { class: 'label accent' }, `${phase.de} · ${phase.en}${position}`),
      h('h2', { class: 'card-title' }, step.en),
      h('p', { class: 'card-de' }, step.de),
      h('p', { class: `speed speed-${step.speed}` }, h('strong', {}, link(speed.title, seen)), h('span', {}, link(speed.text, seen))),
      h('h3', { class: 'label' }, 'Was passiert?'),
      h('p', { class: 'what' }, link(step.what, seen)),
      h('h3', { class: 'label' }, 'Was darfst du?'),
      h('ul', { class: 'allowed' }, allowedSets[step.allowed].map(({ ok, text }) =>
        h('li', { class: ok ? 'yes' : 'no' }, icon(ok ? 'check' : 'cross'),
          h('span', {}, h('span', { class: 'sr-only' }, ok ? 'Erlaubt: ' : 'Nicht erlaubt: '), link(text, seen))))),
      step.tip && h('p', { class: 'tip' }, icon('info'), h('span', {}, h('strong', {}, 'Tipp: '), link(step.tip, seen))),
    ].filter(Boolean));
    card.scrollTop = 0;
    if (card.parentElement) card.parentElement.scrollTop = 0; // Hochformat: zurück zur Karte
  }

  function render() {
    const { turn, step: current, checked } = getState();
    const step = steps[current];
    const last = current === steps.length - 1;

    turnLabel.textContent = `Zug ${turn}`;
    stepLabel.textContent = `Schritt ${current + 1}/${steps.length}`;
    bars.forEach((item, index) => {
      item.classList.toggle('past', index < current);
      item.classList.toggle('current', index === current);
    });
    phaseEls.forEach((item, index) => item.classList.toggle('active', phases[index].id === step.phase));
    stepButtons.forEach((button, index) => {
      if (index === current) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    renderCard(step);
    for (const { id, input, now, row } of checkRows) {
      const active = step.checks.includes(id);
      input.checked = checked.includes(id);
      now.hidden = !active;
      row.classList.toggle('active', active);
    }
    back.disabled = current === 0;
    nextText.textContent = last ? 'Zug beenden' : `Weiter: ${steps[current + 1].en}`;
    stepButtons[current].scrollIntoView({ block: 'nearest' });
  }

  return { el, render };
}
