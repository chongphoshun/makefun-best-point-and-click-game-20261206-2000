// THE LAST LIGHTHOUSE — shared constants: canvas, palette, items, scenes.
// One job: every magic number and name the rest of the game agrees on.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const STORM_HOUR = '23:47';
export const FIXED_SEED = 20261206;

export const PALETTE = {
  nightSkyTop: '#0b1026',
  nightSkyBottom: '#1d2a4a',
  stormCloud: '#232c47',
  rain: 'rgba(174, 194, 224, 0.55)',
  seaDark: '#0a1a2e',
  seaLight: '#16324a',
  towerRed: '#8e2f26',
  towerCream: '#e8dcc3',
  lampGlow: '#ffd97a',
  lampCore: '#fff3c4',
  woodDark: '#3a2a1c',
  woodMid: '#5a4128',
  woodLight: '#7a5c38',
  brass: '#c9a227',
  brassDark: '#8a6d1f',
  ink: '#10141f',
  paper: '#f2e9d8',
  hudBar: 'rgba(10, 14, 26, 0.88)',
  hudLine: '#c9a227',
  logInk: '#d8cfae',
  danger: '#c0392b',
  ok: '#7fc97f',
};

export const ITEMS = {
  'KEY-01': { id: 'KEY-01', name: 'Brass Key', short: 'KEY', blurb: 'Cold brass. Opens the store-room door.' },
  'OIL-02': { id: 'OIL-02', name: 'Oil Can', short: 'OIL', blurb: 'Lamp oil, half full. Smells of the sea.' },
  'WICK-03': { id: 'WICK-03', name: 'Spare Wick', short: 'WICK', blurb: 'A clean cotton wick, still stiff.' },
  'FLINT-04': { id: 'FLINT-04', name: 'Flint Striker', short: 'FLINT', blurb: 'Strikes a spark on the first try.' },
  'CRANK-05': { id: 'CRANK-05', name: 'Brass Crank', short: 'CRANK', blurb: 'Turns the lens gear. Heavy for its size.' },
  'LENS-06': { id: 'LENS-06', name: 'Polished Lens', short: 'LENS', blurb: 'A lens Maren polished for forty years.' },
};
export const ITEM_ORDER = ['KEY-01', 'OIL-02', 'WICK-03', 'FLINT-04', 'CRANK-05', 'LENS-06'];

export const SCENES = {
  lens: { name: 'LENS ROOM', sub: 'the lamp is dark' },
  stair: { name: 'SPIRAL STAIR', sub: 'ninety-nine steps down' },
  store: { name: 'STORE ROOM', sub: 'oil, rope and old charts' },
  pier: { name: 'THE PIER', sub: 'the ship is coming in' },
};

export const LIGHT_NAMES = ['DARK', 'OILED', 'WICKED', 'LIT', 'TURNING', 'BEAMING'];

export function itemLabel(id) {
  const it = ITEMS[id];
  return it ? `${it.id} ${it.name}` : id;
}
