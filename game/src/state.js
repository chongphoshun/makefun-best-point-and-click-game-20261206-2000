// THE LAST LIGHTHOUSE — game state and every action a click can take.
// One job: the single source of truth (scene, inventory, light, flags, log),
// so render and input never keep their own copy of it.

import { ITEMS } from './config.js';
import { marenLine, lampHint } from './dialogue.js';
import { nextLampStep } from './world.js';

export function freshState() {
  return {
    scene: 'lens',
    items: [],
    selected: null,
    light: 0,
    flags: {},
    log: ['23:47 — the storm takes the coast.', 'The lamp is dark. A ship is coming in.'],
    dialogue: marenLine('intro'),
    hover: null,
    frame: 0,
    ended: false,
    muted: false,
  };
}

export function hasItem(state, id) {
  return state.items.includes(id);
}

export function addLog(state, text) {
  state.log.push(text);
  if (state.log.length > 3) state.log.shift();
}

export function say(state, text) {
  state.dialogue = text;
}

export function takeItem(state, id) {
  if (hasItem(state, id)) return { ok: false, line: marenLine('alreadyDone') };
  state.items.push(id);
  state.selected = id;
  const takeLines = {
    'KEY-01': 'takeKey',
    'OIL-02': 'takeOil',
    'WICK-03': 'takeWick',
    'FLINT-04': 'takeFlint',
    'CRANK-05': 'takeCrank',
    'LENS-06': 'takeLens',
  };
  addLog(state, `Took ${ITEMS[id].id} — ${ITEMS[id].name}.`);
  return { ok: true, line: marenLine(takeLines[id] || 'talkMaren'), sound: 'take' };
}

// The lamp accepts exactly one item at each step of the chain.
export function useOnLamp(state, itemId) {
  if (state.light >= 5) return { ok: false, line: marenLine('alreadyDone'), sound: 'denied' };
  const step = nextLampStep(state.light);
  if (!step) return { ok: false, line: marenLine('wrongLamp'), sound: 'denied' };
  if (itemId !== step.needs) {
    return { ok: false, line: state.light === 0 ? marenLine('wrongLamp') : marenLine('wrongItem'), sound: 'denied' };
  }
  state.light = step.light;
  state.items = state.items.filter((i) => i !== itemId);
  state.selected = null;
  addLog(state, step.log);
  if (state.light >= 5) {
    state.ended = true;
    addLog(state, 'The Meridian Star turns for home.');
  }
  return { ok: true, line: marenLine(step.line), sound: step.sound };
}

export function tryGo(state, sceneId) {
  if (sceneId === 'store' && !state.flags.storeUnlocked) {
    if (hasItem(state, 'KEY-01')) {
      state.flags.storeUnlocked = true;
      state.items = state.items.filter((i) => i !== 'KEY-01');
      state.selected = null;
      state.scene = 'store';
      addLog(state, 'Store room unlocked with KEY-01.');
      return { ok: true, line: marenLine('storeOpen'), sound: 'click' };
    }
    return { ok: false, line: marenLine('storeLocked'), sound: 'denied' };
  }
  state.scene = sceneId;
  return { ok: true, line: null, sound: 'click' };
}

export function hintForLamp(state) {
  return lampHint(state.light);
}

export function itemsCount(state) {
  return state.items.length;
}
