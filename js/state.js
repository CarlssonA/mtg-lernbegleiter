// Spielzustand: aktueller Zug, Step und abgehakte Checklisten-Items.
const KEY = 'mtg-lernbegleiter';

let stepCount = 1;
let state = { turn: 1, step: 0, checked: [] };

export const getState = () => state;

export function initState(count) {
  stepCount = count;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (!saved) return;
    state = {
      turn: Number.isInteger(saved.turn) && saved.turn > 0 ? saved.turn : 1,
      step: Number.isInteger(saved.step) && saved.step >= 0 && saved.step < stepCount ? saved.step : 0,
      checked: Array.isArray(saved.checked) ? saved.checked : [],
    };
  } catch {
    // Speicher gesperrt oder Inhalt defekt: mit Zug 1 starten.
  }
}

function update(changes) {
  state = { ...state, ...changes };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Ohne Speicher läuft die App weiter, merkt sich aber nichts.
  }
}

export function goToStep(index) {
  update({ step: Math.min(Math.max(index, 0), stepCount - 1) });
}

export function nextTurn() {
  update({ turn: state.turn + 1, step: 0, checked: [] });
}

export function setChecked(id, on) {
  const others = state.checked.filter((item) => item !== id);
  update({ checked: on ? [...others, id] : others });
}
