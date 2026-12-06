// THE LAST LIGHTHOUSE — painting: every scene, the keeper, the HUD, the log.
// One job: turn state into a painted frame. Nothing here changes state.

import { CANVAS_W, CANVAS_H, PALETTE, ITEMS, ITEM_ORDER, SCENES, LIGHT_NAMES, STORM_HOUR } from './config.js';
import { MAREN_NAME } from './dialogue.js';
import { makeStormRain, flickerAt } from './rng.js';
import { FIXED_SEED } from './config.js';

const HUD_H = 44;
const SCENE_TOP = 44;
const SCENE_BOTTOM = 604;
const DIALOGUE_TOP = 604;
const DIALOGUE_H = 60;
const INV_TOP = 664;

const RAIN = makeStormRain(FIXED_SEED, 90, CANVAS_W, SCENE_BOTTOM - SCENE_TOP);

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function paintRain(ctx, frame, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = PALETTE.rain;
  ctx.lineWidth = 1;
  for (const d of RAIN) {
    const y = SCENE_TOP + ((d.y + frame * d.speed) % (SCENE_BOTTOM - SCENE_TOP));
    ctx.beginPath();
    ctx.moveTo(d.x, y);
    ctx.lineTo(d.x + d.drift * 2, y + d.len);
    ctx.stroke();
  }
  ctx.restore();
}

function paintVignette(ctx) {
  const g = ctx.createRadialGradient(640, 320, 200, 640, 320, 760);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = g;
  ctx.fillRect(0, SCENE_TOP, CANVAS_W, SCENE_BOTTOM - SCENE_TOP);
}

function paintWoodWall(ctx) {
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, SCENE_TOP, CANVAS_W, SCENE_BOTTOM - SCENE_TOP);
  // Planks: faint vertical seams and a rare warm board, never a grid.
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  for (let x = 0; x < CANVAS_W; x += 128) {
    ctx.fillRect(x, SCENE_TOP, 2, SCENE_BOTTOM - SCENE_TOP);
  }
  ctx.fillStyle = 'rgba(255, 235, 200, 0.04)';
  for (let x = 64; x < CANVAS_W; x += 256) {
    ctx.fillRect(x, SCENE_TOP, 90, SCENE_BOTTOM - SCENE_TOP);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let y = SCENE_TOP + 200; y < SCENE_BOTTOM; y += 260) {
    ctx.fillRect(0, y, CANVAS_W, 2);
  }
}

function paintDoor(ctx, x, y, w, h) {
  // An arched wooden door, warm dark: every exit the player can take.
  ctx.fillStyle = '#0d1120';
  ctx.fillRect(x - 6, y - 6, w + 12, h + 6);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#4a3624');
  g.addColorStop(1, '#241a10');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 34);
  ctx.quadraticCurveTo(x + w / 2, y - 14, x + w, y + 34);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodLight;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 12);
  ctx.lineTo(x + w / 2, y + h);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x + w - 20, y + h * 0.62, 6, 0, Math.PI * 2);
  ctx.fill();
}

function paintStormWindow(ctx, x, y, w, h, frame) {
  ctx.fillStyle = '#0a1226';
  ctx.fillRect(x, y, w, h);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, PALETTE.nightSkyTop);
  g.addColorStop(1, PALETTE.nightSkyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(x + 6, y + 6, w - 12, h - 12);
  ctx.fillStyle = PALETTE.stormCloud;
  ctx.beginPath();
  ctx.ellipse(x + w * 0.3, y + h * 0.3, w * 0.32, h * 0.16, 0, 0, Math.PI * 2);
  ctx.ellipse(x + w * 0.7, y + h * 0.22, w * 0.28, h * 0.13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.seaLight;
  ctx.fillRect(x + 6, y + h - 40, w - 12, 34);
  ctx.strokeStyle = PALETTE.rain;
  ctx.lineWidth = 1;
  for (let i = 0; i < 12; i++) {
    const rx = x + 10 + ((i * 53 + frame * 3) % (w - 20));
    const ry = y + 12 + ((i * 37) % (h - 50));
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 3, ry + 12);
    ctx.stroke();
  }
  ctx.strokeStyle = PALETTE.woodLight;
  ctx.lineWidth = 8;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
}

function paintLamp(ctx, state, frame) {
  const cx = 640;
  const baseY = 380;
  const lit = state.light >= 3;
  const beaming = state.light >= 5;
  if (beaming) {
    const ang = -0.5 + Math.sin(frame * 0.012) * 0.45;
    ctx.save();
    ctx.translate(cx, 200);
    ctx.rotate(ang);
    const bg = ctx.createLinearGradient(0, 0, 520, 0);
    bg.addColorStop(0, 'rgba(255, 217, 122, 0.75)');
    bg.addColorStop(1, 'rgba(255, 217, 122, 0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(520, -110);
    ctx.lineTo(520, 110);
    ctx.lineTo(0, 26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  if (lit) {
    const fl = flickerAt(frame, FIXED_SEED);
    const glow = ctx.createRadialGradient(cx, 200, 10, cx, 200, 260 * fl);
    glow.addColorStop(0, 'rgba(255, 243, 196, 0.85)');
    glow.addColorStop(0.4, 'rgba(255, 217, 122, 0.35)');
    glow.addColorStop(1, 'rgba(255, 217, 122, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 280, 0, 560, 420);
  }
  // Brass lamp: wide base, a round Fresnel glass chamber with mullions,
  // a wick and a flame when lit, a small brass dome on top.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(cx - 78, baseY, 156, 16);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(cx - 62, baseY - 8, 124, 8);
  // Glass chamber: arched top, dark when unlit, warm when lit.
  ctx.beginPath();
  ctx.moveTo(cx - 52, baseY - 8);
  ctx.lineTo(cx - 52, baseY - 96);
  ctx.quadraticCurveTo(cx, baseY - 148, cx + 52, baseY - 96);
  ctx.lineTo(cx + 52, baseY - 8);
  ctx.closePath();
  ctx.fillStyle = lit ? PALETTE.lampCore : '#232a3a';
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 5;
  ctx.stroke();
  // Mullion bars across the glass.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, baseY - 138);
  ctx.lineTo(cx, baseY - 8);
  ctx.moveTo(cx - 52, baseY - 60);
  ctx.lineTo(cx + 52, baseY - 60);
  ctx.stroke();
  // Wick, and the flame when lit.
  ctx.fillStyle = '#1c1410';
  ctx.fillRect(cx - 5, baseY - 52, 10, 44);
  if (lit) {
    ctx.fillStyle = '#fff8d8';
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 66, 11, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 60, 5, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Brass dome cap.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.moveTo(cx - 52, baseY - 96);
  ctx.quadraticCurveTo(cx, baseY - 148, cx + 52, baseY - 96);
  ctx.lineTo(cx + 40, baseY - 96);
  ctx.quadraticCurveTo(cx, baseY - 132, cx - 40, baseY - 96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(cx, baseY - 148, 7, 0, Math.PI * 2);
  ctx.fill();
  // Light pips under the lamp: five sectors, lit in order.
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i < state.light ? PALETTE.lampGlow : 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.arc(cx - 80 + i * 40, baseY + 40, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.paper;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE LAMP — LIGHT ' + LIGHT_NAMES[state.light], cx, baseY + 66);
}

function paintMarenFigure(ctx, x, y, scale) {
  // Maren, retired keeper: grey bun, shawl, oilskin coat — reads by silhouette.
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#2e3444';
  ctx.beginPath();
  ctx.moveTo(-34, 90);
  ctx.quadraticCurveTo(-40, 10, -16, 0);
  ctx.lineTo(16, 0);
  ctx.quadraticCurveTo(40, 10, 34, 90);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b4a5a';
  ctx.beginPath();
  ctx.moveTo(-30, 30);
  ctx.quadraticCurveTo(0, 12, 30, 30);
  ctx.lineTo(24, 52);
  ctx.quadraticCurveTo(0, 40, -24, 52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d9b48f';
  ctx.beginPath();
  ctx.arc(0, -22, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfcfcf';
  ctx.beginPath();
  ctx.arc(0, -30, 16, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -38, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#10141f';
  ctx.fillRect(-11, -24, 4, 3);
  ctx.fillRect(7, -24, 4, 3);
  ctx.restore();
}

function paintLensRoom(ctx, state, frame) {
  paintWoodWall(ctx);
  paintStormWindow(ctx, 60, 90, 200, 170, frame);
  paintStormWindow(ctx, 1020, 90, 200, 170, frame);
  // Key hook on the wall: a real key — bow, shaft, two teeth.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(210, 250, 50, 10);
  if (!state.items.includes('KEY-01') && !state.flags.storeUnlocked) {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(228, 282, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(241, 282);
    ctx.lineTo(258, 282);
    ctx.lineTo(258, 292);
    ctx.moveTo(250, 282);
    ctx.lineTo(250, 290);
    ctx.stroke();
  }
  // Lens cabinet: glass doors, a shelf, brass handles.
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(940, 280, 130, 170);
  ctx.fillStyle = 'rgba(180, 200, 230, 0.16)';
  ctx.fillRect(948, 288, 114, 154);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 4;
  ctx.strokeRect(940, 280, 130, 170);
  ctx.beginPath();
  ctx.moveTo(1005, 280);
  ctx.lineTo(1005, 450);
  ctx.moveTo(940, 365);
  ctx.lineTo(1070, 365);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(995, 350, 5, 22);
  ctx.fillRect(1010, 350, 5, 22);
  if (state.light >= 3 && !state.items.includes('LENS-06') && state.light < 5) {
    ctx.fillStyle = 'rgba(255, 243, 196, 0.9)';
    ctx.beginPath();
    ctx.arc(1005, 322, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  // Floor first, then the figures stand on it.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, 540, CANVAS_W, SCENE_BOTTOM - 540);
  paintDoor(ctx, 560, 460, 160, 144);
  paintLamp(ctx, state, frame);
  paintMarenFigure(ctx, 165, 492, 1.0);
  paintVignette(ctx);
}

function paintStair(ctx, state, frame) {
  paintWoodWall(ctx);
  paintStormWindow(ctx, 880, 180, 180, 160, frame);
  // Spiral steps, descending.
  for (let i = 0; i < 9; i++) {
    const y = 150 + i * 46;
    const w = 620 - i * 34;
    const x = 330 + i * 17;
    ctx.fillStyle = i % 2 ? PALETTE.woodMid : PALETTE.woodLight;
    ctx.fillRect(x, y, w, 34);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(x, y + 30, w, 4);
  }
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(330, 150);
  ctx.lineTo(300, 560);
  ctx.stroke();
  // The way up: a stairwell opening at the top, steps climbing out of frame.
  ctx.fillStyle = '#0d1120';
  ctx.fillRect(560, 44, 160, 106);
  ctx.fillStyle = PALETTE.woodMid;
  ctx.fillRect(580, 120, 120, 12);
  ctx.fillRect(600, 96, 80, 12);
  ctx.fillRect(620, 72, 40, 12);
  ctx.strokeStyle = PALETTE.woodLight;
  ctx.lineWidth = 3;
  ctx.strokeRect(560, 44, 160, 106);
  // Doors to the store room and out to the pier.
  paintDoor(ctx, 220, 440, 180, 160);
  paintDoor(ctx, 880, 440, 180, 160);
  // Landing drawer.
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(520, 300, 240, 110);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 4;
  ctx.strokeRect(520, 300, 240, 110);
  ctx.beginPath();
  ctx.moveTo(520, 355);
  ctx.lineTo(760, 355);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(640, 328, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(640, 383, 8, 0, Math.PI * 2);
  ctx.fill();
  if (!state.items.includes('WICK-03')) {
    // A rolled spare wick, pale cotton with a grey cut end.
    ctx.fillStyle = '#f2e9d8';
    rr(ctx, 600, 318, 80, 20, 9);
    ctx.fill();
    ctx.fillStyle = '#b8ac96';
    ctx.fillRect(668, 318, 12, 20);
  }
  paintMarenFigure(ctx, 120, 500, 1.0);
  paintVignette(ctx);
}

function paintStore(ctx, state, frame) {
  paintWoodWall(ctx);
  // Shelves with jars, rope, charts.
  for (const sy of [200, 330]) {
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(180, sy, 920, 14);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(180, sy + 14, 920, 4);
  }
  const jarColors = ['#7a8ba8', '#a87a5a', '#5a7a5a', '#8a6d8a'];
  for (let i = 0; i < 4; i++) {
    const jx = 220 + i * 90;
    ctx.fillStyle = jarColors[i];
    rr(ctx, jx, 140, 52, 60, 8);
    ctx.fill();
    // Neck and cork lid, so the jar reads as a jar.
    ctx.fillStyle = jarColors[i];
    ctx.fillRect(jx + 16, 128, 20, 14);
    ctx.fillStyle = '#c9b48a';
    ctx.fillRect(jx + 14, 122, 24, 8);
  }
  // Coiled rope, clear of the charts.
  ctx.strokeStyle = '#c9b48a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(150, 260, 30, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(150, 260, 19, 0, Math.PI * 2);
  ctx.stroke();
  // Oil can on the shelf.
  if (!state.items.includes('OIL-02')) {
    ctx.fillStyle = PALETTE.brass;
    rr(ctx, 260, 330, 90, 70, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(330, 344, 40, 12);
    ctx.fillRect(272, 318, 18, 18);
  }
  // Gear chest.
  ctx.fillStyle = PALETTE.woodMid;
  ctx.fillRect(700, 380, 220, 130);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 5;
  ctx.strokeRect(700, 380, 220, 130);
  ctx.beginPath();
  ctx.moveTo(700, 445);
  ctx.lineTo(920, 445);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(872, 432, 18, 28);
  if (!state.items.includes('CRANK-05')) {
    // A real crank: axle on the lid seam, arm up, wooden grip.
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(810, 445, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(810, 445);
    ctx.lineTo(842, 416);
    ctx.stroke();
    ctx.fillStyle = PALETTE.woodLight;
    rr(ctx, 836, 404, 14, 26, 5);
    ctx.fill();
  }
  // Charts on the wall.
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(980, 220, 160, 120);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(980, 220, 160, 120);
  ctx.beginPath();
  ctx.moveTo(990, 320);
  ctx.quadraticCurveTo(1040, 260, 1130, 300);
  ctx.stroke();
  ctx.fillStyle = PALETTE.danger;
  ctx.beginPath();
  ctx.arc(1080, 288, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '11px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('THE ROCKS — 1887', 995, 242);
  paintDoor(ctx, 480, 460, 160, 144);
  paintVignette(ctx);
}

function paintPier(ctx, state, frame) {
  const g = ctx.createLinearGradient(0, SCENE_TOP, 0, SCENE_BOTTOM);
  g.addColorStop(0, PALETTE.nightSkyTop);
  g.addColorStop(0.55, PALETTE.nightSkyBottom);
  g.addColorStop(1, PALETTE.seaDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, SCENE_TOP, CANVAS_W, SCENE_BOTTOM - SCENE_TOP);
  // The tower behind the pier, beam sweeping when lit.
  ctx.fillStyle = PALETTE.towerCream;
  ctx.beginPath();
  ctx.moveTo(120, 560);
  ctx.lineTo(150, 160);
  ctx.lineTo(210, 160);
  ctx.lineTo(240, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.towerRed;
  ctx.fillRect(140, 260, 80, 46);
  ctx.fillRect(132, 380, 96, 46);
  ctx.fillStyle = state.light >= 3 ? PALETTE.lampCore : '#2a2f3a';
  ctx.fillRect(152, 120, 56, 40);
  if (state.light >= 5) {
    const ang = -0.35 + Math.sin(frame * 0.012) * 0.3;
    ctx.save();
    ctx.translate(180, 140);
    ctx.rotate(ang);
    const bg = ctx.createLinearGradient(0, 0, 700, 0);
    bg.addColorStop(0, 'rgba(255, 217, 122, 0.68)');
    bg.addColorStop(1, 'rgba(255, 217, 122, 0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(700, -90);
    ctx.lineTo(700, 90);
    ctx.lineTo(0, 20);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Sea with wave lines.
  ctx.fillStyle = PALETTE.seaDark;
  ctx.fillRect(0, 420, CANVAS_W, SCENE_BOTTOM - 420);
  ctx.strokeStyle = 'rgba(174, 194, 224, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const wy = 440 + i * 30;
    ctx.beginPath();
    for (let x = 0; x <= CANVAS_W; x += 40) {
      const yy = wy + Math.sin(x * 0.02 + frame * 0.05 + i * 2) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // The Meridian Star on the horizon: hull, deckhouse, mast, portholes.
  ctx.fillStyle = '#0c1424';
  ctx.beginPath();
  ctx.moveTo(820, 296);
  ctx.lineTo(1040, 296);
  ctx.lineTo(1060, 312);
  ctx.lineTo(836, 322);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(880, 268, 110, 28);
  ctx.fillRect(936, 244, 10, 26);
  ctx.fillRect(1000, 258, 8, 38);
  ctx.fillStyle = state.light >= 5 ? PALETTE.lampGlow : 'rgba(255, 217, 122, 0.35)';
  ctx.beginPath();
  ctx.arc(941, 238, 5, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = 'rgba(255, 217, 122, 0.75)';
    ctx.beginPath();
    ctx.arc(852 + i * 52, 308, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Pier planks.
  ctx.fillStyle = PALETTE.woodMid;
  ctx.fillRect(0, 520, CANVAS_W, SCENE_BOTTOM - 520);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  for (let x = 0; x < CANVAS_W; x += 90) ctx.fillRect(x, 520, 4, SCENE_BOTTOM - 520);
  // Fisherman's box.
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(300, 430, 170, 90);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 4;
  ctx.strokeRect(300, 430, 170, 90);
  ctx.beginPath();
  ctx.moveTo(300, 475);
  ctx.lineTo(470, 475);
  ctx.stroke();
  if (!state.items.includes('FLINT-04')) {
    // Lid ajar, one grey flint shard inside the box.
    ctx.fillStyle = '#c8c8c8';
    ctx.beginPath();
    ctx.moveTo(372, 464);
    ctx.lineTo(386, 446);
    ctx.lineTo(398, 464);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(292, 412, 178, 12);
  // Pier posts, a sagging rope, and a lantern that wakes with the lamp.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(56, 470, 14, 90);
  ctx.fillRect(1210, 470, 14, 90);
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(63, 478);
  ctx.quadraticCurveTo(640, 540, 1217, 478);
  ctx.stroke();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(1146, 430, 8, 130);
  ctx.fillStyle = state.light >= 3 ? PALETTE.lampCore : '#2a2f3a';
  ctx.fillRect(1128, 396, 44, 34);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.strokeRect(1128, 396, 44, 34);
  if (state.light >= 3) {
    const lg = ctx.createRadialGradient(1150, 413, 4, 1150, 413, 60);
    lg.addColorStop(0, 'rgba(255, 217, 122, 0.5)');
    lg.addColorStop(1, 'rgba(255, 217, 122, 0)');
    ctx.fillStyle = lg;
    ctx.fillRect(1080, 350, 140, 130);
  }
  // The gangway back inside: planks converging toward the tower door.
  ctx.fillStyle = '#2a1e12';
  ctx.beginPath();
  ctx.moveTo(520, 520);
  ctx.lineTo(720, 520);
  ctx.lineTo(790, 604);
  ctx.lineTo(450, 604);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodLight;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(520, 520);
  ctx.lineTo(450, 604);
  ctx.moveTo(720, 520);
  ctx.lineTo(790, 604);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 235, 200, 0.10)';
  ctx.beginPath();
  ctx.moveTo(580, 520);
  ctx.lineTo(660, 520);
  ctx.lineTo(690, 604);
  ctx.lineTo(550, 604);
  ctx.closePath();
  ctx.fill();
  paintRain(ctx, frame, 0.8);
  paintVignette(ctx);
}

function paintHotspotMarkers(ctx, state, hotspots) {
  for (const h of hotspots) {
    if (h.item && state.items.includes(h.item)) continue;
    if (h.id === 'cabinet' && state.light < 3) continue;
    const cx = h.x + h.w / 2;
    const cy = h.y + h.h / 2;
    const hovered = state.hover && state.hover.id === h.id;
    ctx.save();
    if (hovered) {
      ctx.strokeStyle = PALETTE.lampGlow;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(h.x, h.y, h.w, h.h);
      ctx.setLineDash([]);
    }
    // A dark-ringed gold marker, readable on brass, wood and night alike.
    ctx.strokeStyle = '#10141f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, hovered ? 12 : 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = hovered ? PALETTE.lampGlow : 'rgba(201, 162, 39, 0.95)';
    ctx.beginPath();
    ctx.arc(cx, cy, hovered ? 9 : 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#10141f';
    ctx.beginPath();
    ctx.arc(cx, cy, hovered ? 4 : 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (hovered) {
      ctx.font = 'bold 15px Georgia, serif';
      const label = state.selected && h.kind === 'use' ? `Use ${state.selected} — ${h.label}` : `${h.verb} — ${h.label}`;
      const w = ctx.measureText(label).width + 20;
      let lx = Math.min(Math.max(cx - w / 2, 8), CANVAS_W - w - 8);
      const ly = Math.max(h.y - 34, SCENE_TOP + 4);
      ctx.fillStyle = 'rgba(10, 14, 26, 0.92)';
      rr(ctx, lx, ly, w, 26, 6);
      ctx.fill();
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 1;
      rr(ctx, lx, ly, w, 26, 6);
      ctx.stroke();
      ctx.fillStyle = PALETTE.paper;
      ctx.textAlign = 'left';
      ctx.fillText(label, lx + 10, ly + 18);
    }
  }
}

function paintHud(ctx, state) {
  ctx.fillStyle = PALETTE.hudBar;
  ctx.fillRect(0, 0, CANVAS_W, HUD_H);
  ctx.fillStyle = PALETTE.hudLine;
  ctx.fillRect(0, HUD_H - 2, CANVAS_W, 2);
  ctx.fillStyle = PALETTE.paper;
  ctx.textAlign = 'left';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(`SCENE — ${SCENES[state.scene].name}`, 16, 28);
  ctx.font = '15px Georgia, serif';
  ctx.fillText(`ITEMS ${state.items.length}/6`, 330, 28);
  let pips = '';
  for (let i = 0; i < 5; i++) pips += i < state.light ? '●' : '○';
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.fillText(`LIGHT ${pips} ${state.light}/5`, 470, 28);
  ctx.fillStyle = PALETTE.paper;
  ctx.textAlign = 'right';
  ctx.fillText(`${STORM_HOUR}  ·  STORM`, 1130, 28);
  ctx.fillStyle = state.muted ? '#8a8a8a' : PALETTE.lampGlow;
  ctx.fillText(state.muted ? 'SOUND OFF [M]' : 'SOUND ON [M]', 1264, 28);
}

function paintLog(ctx, state) {
  const lines = state.log.slice(-3);
  ctx.fillStyle = 'rgba(10, 14, 26, 0.78)';
  rr(ctx, 968, 56, 296, 76, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201, 162, 39, 0.5)';
  ctx.lineWidth = 1;
  rr(ctx, 968, 56, 296, 76, 8);
  ctx.stroke();
  ctx.fillStyle = PALETTE.logInk;
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('LOG', 980, 74);
  lines.forEach((line, i) => {
    ctx.fillStyle = i === lines.length - 1 ? PALETTE.paper : PALETTE.logInk;
    ctx.fillText(line.length > 46 ? line.slice(0, 46) + '…' : line, 980, 92 + i * 15);
  });
}

function paintDialogue(ctx, state) {
  ctx.fillStyle = '#141a2c';
  ctx.fillRect(0, DIALOGUE_TOP, CANVAS_W, DIALOGUE_H);
  ctx.fillStyle = PALETTE.hudLine;
  ctx.fillRect(0, DIALOGUE_TOP, CANVAS_W, 2);
  // Maren portrait.
  ctx.save();
  ctx.beginPath();
  ctx.arc(44, DIALOGUE_TOP + 30, 24, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#6b4a5a';
  ctx.fillRect(20, DIALOGUE_TOP + 6, 48, 48);
  ctx.fillStyle = '#d9b48f';
  ctx.beginPath();
  ctx.arc(44, DIALOGUE_TOP + 28, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfcfcf';
  ctx.beginPath();
  ctx.arc(44, DIALOGUE_TOP + 20, 12, Math.PI, 0);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(44, DIALOGUE_TOP + 30, 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(MAREN_NAME, 80, DIALOGUE_TOP + 20);
  ctx.fillStyle = PALETTE.paper;
  ctx.font = '16px Georgia, serif';
  const lines = wrapText(ctx, state.dialogue, CANVAS_W - 100);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, 80, DIALOGUE_TOP + 42 + i * 18);
  });
}

function paintInventory(ctx, state) {
  ctx.fillStyle = '#0d1120';
  ctx.fillRect(0, INV_TOP, CANVAS_W, CANVAS_H - INV_TOP);
  ctx.fillStyle = PALETTE.hudLine;
  ctx.fillRect(0, INV_TOP, CANVAS_W, 2);
  ctx.fillStyle = PALETTE.paper;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 16, INV_TOP + 34);
  ctx.font = '12px Georgia, serif';
  ctx.fillStyle = PALETTE.logInk;
  ctx.fillText('click an item, then click the lamp', 16, INV_TOP + 50);
  const slotW = 118;
  const slotH = 40;
  const startX = 260;
  ITEM_ORDER.forEach((id, i) => {
    const x = startX + i * (slotW + 8);
    const y = INV_TOP + 8;
    const owned = state.items.includes(id);
    const selected = state.selected === id;
    ctx.fillStyle = selected ? 'rgba(201, 162, 39, 0.35)' : owned ? '#1d2a4a' : '#12172a';
    rr(ctx, x, y, slotW, slotH, 6);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.lampGlow : 'rgba(201, 162, 39, 0.55)';
    ctx.lineWidth = selected ? 2.5 : 1;
    rr(ctx, x, y, slotW, slotH, 6);
    ctx.stroke();
    ctx.fillStyle = owned ? PALETTE.paper : 'rgba(216, 207, 174, 0.4)';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(owned ? ITEMS[id].short : `— ${i + 1} —`, x + slotW / 2, y + 17);
    ctx.font = '11px Georgia, serif';
    ctx.fillText(owned ? id : 'empty', x + slotW / 2, y + 33);
  });
  ctx.fillStyle = PALETTE.paper;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'right';
  const hint = state.ended
    ? 'click anywhere to play again'
    : state.selected
      ? `${state.selected} selected — click the lamp`
      : 'Click a hotspot to explore';
  ctx.fillText(hint, CANVAS_W - 16, INV_TOP + 34);
}

export function renderScene(ctx, state, hotspots) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#0b1026';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  if (state.scene === 'lens') paintLensRoom(ctx, state, state.frame);
  else if (state.scene === 'stair') paintStair(ctx, state, state.frame);
  else if (state.scene === 'store') paintStore(ctx, state, state.frame);
  else paintPier(ctx, state, state.frame);
  // The ending dims the scene only — the log, HUD and inventory stay readable.
  if (state.ended) {
    ctx.fillStyle = 'rgba(10, 14, 26, 0.72)';
    ctx.fillRect(0, SCENE_TOP, CANVAS_W, SCENE_BOTTOM - SCENE_TOP);
    ctx.fillStyle = PALETTE.lampGlow;
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE BEAM IS OUT', CANVAS_W / 2, 300);
    ctx.fillStyle = PALETTE.paper;
    ctx.font = '20px Georgia, serif';
    ctx.fillText('The Meridian Star turns for home. You kept the light, Ansel.', CANVAS_W / 2, 340);
    ctx.font = '15px Georgia, serif';
    ctx.fillText('— THE LAST LIGHTHOUSE · click anywhere to play again —', CANVAS_W / 2, 372);
  }
  paintHotspotMarkers(ctx, state, hotspots);
  paintLog(ctx, state);
  paintHud(ctx, state);
  paintDialogue(ctx, state);
  paintInventory(ctx, state);
}
