// THE LAST LIGHTHOUSE — input: mouse, hover, keyboard.
// One job: translate a click or a key into one state action, and keep the
// cursor honest — it always says what will answer back before you click.

import { CANVAS_W, CANVAS_H, ITEM_ORDER } from './config.js';
import { findHotspot } from './world.js';
import { takeItem, useOnLamp, tryGo, hintForLamp, say } from './state.js';
import { marenLine } from './dialogue.js';
import { playClick, playTake, playChime, playDenied, playFoghorn, toggleMute } from './audio.js';

const MUTE_RECT = { x: 1150, y: 6, w: 114, h: 32 };
const INV_TOP = 664;

function playSound(kind) {
  if (kind === 'take') playTake();
  else if (kind === 'chime') playChime();
  else if (kind === 'denied') playDenied();
  else if (kind === 'foghorn') playFoghorn();
  else playClick();
}

function canvasPos(canvas, ev) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - r.left) / r.width) * CANVAS_W,
    y: ((ev.clientY - r.top) / r.height) * CANVAS_H,
  };
}

function inventorySlotAt(x, y) {
  if (y < INV_TOP + 8 || y > INV_TOP + 48) return null;
  const startX = 260;
  const slotW = 118;
  const gap = 8;
  for (let i = 0; i < ITEM_ORDER.length; i++) {
    const sx = startX + i * (slotW + gap);
    if (x >= sx && x <= sx + slotW) return ITEM_ORDER[i];
  }
  return null;
}

function handleHotspot(state, h) {
  if (h.kind === 'go') {
    const res = tryGo(state, h.scene);
    if (res.line) say(state, res.line);
    playSound(res.sound);
    return;
  }
  if (h.kind === 'take') {
    if (h.id === 'cabinet' && state.light < 3) {
      say(state, 'Maren: "Too dark to see inside. Light the lamp first, then look."');
      playDenied();
      return;
    }
    if (h.item && state.items.includes(h.item)) {
      say(state, marenLine('alreadyDone'));
      return;
    }
    const res = takeItem(state, h.item);
    say(state, res.line);
    playSound(res.sound);
    return;
  }
  if (h.kind === 'use') {
    if (h.target === 'lamp') {
      if (!state.selected) {
        say(state, hintForLamp(state));
        playClick();
        return;
      }
      const res = useOnLamp(state, state.selected);
      say(state, res.line);
      playSound(res.sound);
      return;
    }
  }
  if (h.kind === 'look') {
    say(state, marenLine(h.line));
    playClick();
    return;
  }
  if (h.kind === 'talk') {
    say(state, marenLine('talkMaren'));
    playClick();
  }
}

export function bindInput(canvas, state) {
  canvas.addEventListener('mousemove', (ev) => {
    const p = canvasPos(canvas, ev);
    const h = findHotspot(state.scene, p.x, p.y);
    state.hover = h;
    const overMute = p.x >= MUTE_RECT.x && p.x <= MUTE_RECT.x + MUTE_RECT.w && p.y >= MUTE_RECT.y && p.y <= MUTE_RECT.y + MUTE_RECT.h;
    const overSlot = inventorySlotAt(p.x, p.y);
    canvas.style.cursor = h || overMute || (overSlot && state.items.includes(overSlot)) ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (ev) => {
    const p = canvasPos(canvas, ev);
    if (state.ended) {
      Object.assign(state, freshStateRef());
      return;
    }
    if (p.x >= MUTE_RECT.x && p.x <= MUTE_RECT.x + MUTE_RECT.w && p.y >= MUTE_RECT.y && p.y <= MUTE_RECT.y + MUTE_RECT.h) {
      state.muted = toggleMute();
      return;
    }
    const slot = inventorySlotAt(p.x, p.y);
    if (slot) {
      if (state.items.includes(slot)) {
        state.selected = state.selected === slot ? null : slot;
        playClick();
      }
      return;
    }
    const h = findHotspot(state.scene, p.x, p.y);
    if (h) handleHotspot(state, h);
  });

  window.addEventListener('keydown', (ev) => {
    if (ev.key >= '1' && ev.key <= '6') {
      const id = ITEM_ORDER[Number(ev.key) - 1];
      if (state.items.includes(id)) {
        state.selected = state.selected === id ? null : id;
        playClick();
      }
    } else if (ev.key === 'm' || ev.key === 'M') {
      state.muted = toggleMute();
    } else if (ev.key === 'Escape') {
      state.selected = null;
    }
  });
}

// Set by main.js so a post-ending click can restart without a circular import.
let freshStateRef = () => ({});
export function setFreshState(fn) {
  freshStateRef = fn;
}
