// THE LAST LIGHTHOUSE — the world: four scenes, their hotspots and the puzzle chain.
// One job: describe what can be clicked, where the six numbered items sleep,
// and which single item each puzzle step accepts (story first, no combine-everything).

import { SCENES } from './config.js';

// Hotspot kinds: take (pick up an item), use (needs a selected item), go (change scene),
// look (a line of story), talk (Maren answers).
export const HOTSPOTS = {
  lens: [
    { id: 'lamp', x: 560, y: 120, w: 160, h: 260, kind: 'use', target: 'lamp', label: 'The Lamp', verb: 'Use on the lamp' },
    { id: 'keyhook', x: 180, y: 250, w: 110, h: 90, kind: 'take', item: 'KEY-01', label: 'Brass Key — KEY-01', verb: 'Take KEY-01' },
    { id: 'cabinet', x: 940, y: 280, w: 130, h: 170, kind: 'take', item: 'LENS-06', label: 'Lens Cabinet', verb: 'Open the cabinet' },
    { id: 'maren', x: 80, y: 420, w: 170, h: 170, kind: 'talk', label: 'Maren', verb: 'Talk to Maren' },
    { id: 'tostair', x: 560, y: 540, w: 160, h: 60, kind: 'go', scene: 'stair', label: 'Down the Stair', verb: 'Go down' },
  ],
  stair: [
    { id: 'drawer', x: 520, y: 300, w: 240, h: 110, kind: 'take', item: 'WICK-03', label: 'Landing Drawer', verb: 'Open the drawer' },
    { id: 'window', x: 880, y: 180, w: 180, h: 160, kind: 'look', line: 'lookSea', label: 'Storm Window', verb: 'Look out' },
    { id: 'tostore', x: 220, y: 520, w: 180, h: 70, kind: 'go', scene: 'store', label: 'Store Room Door', verb: 'Enter store room' },
    { id: 'tolens', x: 560, y: 90, w: 160, h: 60, kind: 'go', scene: 'lens', label: 'Up to the Lens', verb: 'Climb up' },
    { id: 'topier', x: 880, y: 520, w: 180, h: 70, kind: 'go', scene: 'pier', label: 'Out to the Pier', verb: 'Go to the pier' },
  ],
  store: [
    { id: 'oilcan', x: 260, y: 330, w: 130, h: 110, kind: 'take', item: 'OIL-02', label: 'Oil Can — OIL-02', verb: 'Take OIL-02' },
    { id: 'chest', x: 700, y: 380, w: 220, h: 130, kind: 'take', item: 'CRANK-05', label: 'Gear Chest', verb: 'Open the chest' },
    { id: 'charts', x: 980, y: 220, w: 160, h: 120, kind: 'look', line: 'lookStair', label: 'Old Charts', verb: 'Read the charts' },
    { id: 'tostair', x: 480, y: 540, w: 160, h: 60, kind: 'go', scene: 'stair', label: 'Back to the Stair', verb: 'Go back' },
  ],
  pier: [
    { id: 'fishbox', x: 300, y: 430, w: 170, h: 110, kind: 'take', item: 'FLINT-04', label: "Fisherman's Box", verb: 'Open the box' },
    { id: 'ship', x: 820, y: 180, w: 240, h: 130, kind: 'look', line: 'lookShip', label: 'The Meridian Star', verb: 'Watch the ship' },
    { id: 'sea', x: 80, y: 300, w: 200, h: 150, kind: 'look', line: 'lookSea', label: 'The Black Sea', verb: 'Look at the sea' },
    { id: 'tostair', x: 560, y: 540, w: 160, h: 60, kind: 'go', scene: 'stair', label: 'Back Inside', verb: 'Go inside' },
  ],
};

// The chain, in story order. Each step names the one item the lamp accepts,
// the light level it earns, and the line Maren gives when it lands.
export const LAMP_STEPS = [
  { needs: 'OIL-02', light: 1, log: 'Oil poured — the lamp drinks.', line: 'oilLamp', sound: 'chime' },
  { needs: 'WICK-03', light: 2, log: 'Wick fitted square and true.', line: 'wickLamp', sound: 'chime' },
  { needs: 'FLINT-04', light: 3, log: 'Spark caught — the lamp burns.', line: 'lightLamp', sound: 'chime' },
  { needs: 'CRANK-05', light: 4, log: 'Gear wound — the lens turns.', line: 'crankGear', sound: 'chime' },
  { needs: 'LENS-06', light: 5, log: 'Lens seated — THE BEAM IS OUT.', line: 'seatLens', sound: 'foghorn' },
];

export function sceneName(id) {
  return SCENES[id] ? SCENES[id].name : id;
}

export function hotspotsFor(sceneId) {
  return HOTSPOTS[sceneId] || [];
}

export function findHotspot(sceneId, x, y) {
  for (const h of hotspotsFor(sceneId)) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

// Which lamp step is next, given the light level (0-4). At 5 the chain is done.
export function nextLampStep(light) {
  return light >= 0 && light < LAMP_STEPS.length ? LAMP_STEPS[light] : null;
}
