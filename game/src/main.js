// THE LAST LIGHTHOUSE — boot and loop: start the game, drive the frame,
// and stage the four screenshot states the maker shoots (?shot=cover|explore|puzzle|light).

import { CANVAS_W, CANVAS_H } from './config.js';
import { freshState } from './state.js';
import { hotspotsFor } from './world.js';
import { renderScene } from './render.js';
import { bindInput, setFreshState } from './input.js';
import { marenLine } from './dialogue.js';
import { say, addLog } from './state.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = CANVAS_W * dpr;
  canvas.height = CANVAS_H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function applyShot(state, shot) {
  // Deterministic staged states, each reachable by real play, for screenshots.
  if (shot === 'cover') {
    // The cover must show the whole game at a glance: two objects in the
    // inventory, a lit step on the lamp, Maren talking, hotspots waiting.
    state.scene = 'lens';
    state.items = ['KEY-01', 'OIL-02'];
    state.light = 1;
    say(state, marenLine('oilLamp'));
    addLog(state, 'Oil poured — the lamp drinks.');
  } else if (shot === 'explore') {
    state.scene = 'pier';
    state.items = ['KEY-01', 'OIL-02'];
    state.light = 1;
    say(state, marenLine('lookShip'));
    addLog(state, 'Oil poured — the lamp drinks.');
  } else if (shot === 'puzzle') {
    state.scene = 'store';
    state.items = ['OIL-02', 'WICK-03'];
    state.selected = 'WICK-03';
    state.light = 1;
    say(state, marenLine('wickLamp'));
    addLog(state, 'Oil poured — the lamp drinks.');
  } else if (shot === 'light') {
    state.scene = 'lens';
    state.light = 5;
    state.ended = true;
    say(state, marenLine('ending'));
    addLog(state, 'Lens seated — THE BEAM IS OUT.');
    addLog(state, 'The Meridian Star turns for home.');
  }
  // 'cover' and anything else: the opening frame, untouched.
}

function describeForScreenReader(state) {
  const scene = state.scene.toUpperCase();
  status.textContent = `${scene}. Light ${state.light} of 5. ${state.items.length} of 6 items. ${state.dialogue}`;
}

export function bootGame() {
  const state = freshState();
  window.__lighthouse = state;
  setFreshState(freshState);
  fitCanvas();
  window.addEventListener('resize', fitCanvas);
  bindInput(canvas, state);
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  // A staged state only when the maker asks for one (?shot=...). A plain load
  // is always the intro: dark lamp, empty hands, Maren's first line.
  if (shot) {
    applyShot(state, shot);
    // Fixed frame for screenshots: the storm is painted from the seed, and the
    // first frames are identical every load; live play advances the frame.
    state.frame = 24;
  }
  describeForScreenReader(state);

  function frame() {
    state.frame += 1;
    renderScene(ctx, state, hotspotsFor(state.scene));
    if (state.frame % 30 === 0) describeForScreenReader(state);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return state;
}

bootGame();
