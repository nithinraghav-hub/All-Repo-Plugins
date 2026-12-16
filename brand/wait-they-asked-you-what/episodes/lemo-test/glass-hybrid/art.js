// All paper-cut drawings for "How is glass made?" (Canvas2D, cut-paper finish). Each function returns an item for cutMesh:
// {c: canvas, w, h: metres, ax, ay: anchor}. Brand palette: ink navy, tomato, mustard, cream paper.
import { mulberry, TAU } from './engine/lib.js';
import { cv, finishCut, sh, blob, smoothClosed, crescent, INK, rr } from './engine/paper.js';

export const C = { ink: INK, tomato: '#e5533d', tomatoS: '#c13f2c', mustard: '#f2b33d', mustardS: '#d6942a', paper: '#f6ebd9', paperS: '#e3d2b6',
  sand: '#eccb8c', sandS: '#d5ad68', sea: '#5fb3c9', seaS: '#3f8fa8', skin: '#f6c9a0', skinS: '#e0a77c', skin2: '#c98a5e', skin2S: '#a86c44',
  teal: '#3f8f8a', glass: '#bfe6ee', glassS: '#8fcad8', grey: '#9aa3b2', greyS: '#76808f', fire: '#ff8a2a', navy2: '#33416a' };
const LW = 9, LW2 = 5;
export const PPM = 5200;

export function cut(wm, hm, draw, o = {}) {
  const ppm = o.ppm ?? PPM, pad = o.pad ?? 30, w = Math.ceil(wm * ppm) + pad * 2, h = Math.ceil(hm * ppm) + pad * 2;
  const c = cv(w, h), x = c.getContext('2d'); x.translate(pad, pad);
  draw(x, w - pad * 2, h - pad * 2);
  const out = o.raw ? c : finishCut(c, o.border ?? 14, o);
  return { c: out, w: w / ppm, h: h / ppm, ax: o.ax ?? .5, ay: o.ay ?? 1 - pad / h, pad };
}
const P = (x, pts) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); };
const line = (x, pts, lw = LW2, col = INK) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.lineWidth = lw; x.strokeStyle = col; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(); };
const dot = (x, px, py, r, col = INK) => { x.beginPath(); x.arc(px, py, r, 0, TAU); x.fillStyle = col; x.fill(); };
function txt(x, s, px, py, font, col = INK, align = 'center') { x.font = font; x.textAlign = align; x.textBaseline = 'middle'; x.fillStyle = col; x.fillText(s, px, py); }

// ---------- faces ----------
function face(x, cx, cy, s, { eyes = 'open', mouth = 'smile', brows = 0 } = {}) {
  if (eyes === 'happy') for (const k of [-1, 1]) line(x, [[cx + k * 30 * s - 16 * s, cy + 6 * s], [cx + k * 30 * s, cy - 10 * s], [cx + k * 30 * s + 16 * s, cy + 6 * s]], 9 * s);
  else for (const k of [-1, 1]) { x.beginPath(); x.ellipse(cx + k * 30 * s, cy, 11 * s, eyes === 'wide' ? 19 * s : 15 * s, 0, 0, TAU); x.fillStyle = INK; x.fill(); dot(x, cx + k * 30 * s - 4 * s, cy - 6 * s, 4.5 * s, '#fff'); }
  if (brows) for (const k of [-1, 1]) line(x, [[cx + k * 30 * s - 16 * s, cy - 32 * s - brows * k * 6 * s], [cx + k * 30 * s + 16 * s, cy - 32 * s + brows * k * 6 * s]], 7 * s);
  for (const k of [-1, 1]) { x.beginPath(); x.ellipse(cx + k * 50 * s, cy + 26 * s, 15 * s, 9 * s, 0, 0, TAU); x.fillStyle = 'rgba(229,83,61,.35)'; x.fill(); }
  x.beginPath();
  if (mouth === 'o') { x.ellipse(cx, cy + 40 * s, 12 * s, 15 * s, 0, 0, TAU); x.fillStyle = INK; x.fill(); }
  else if (mouth === 'open') { x.moveTo(cx - 26 * s, cy + 30 * s); x.quadraticCurveTo(cx, cy + 72 * s, cx + 26 * s, cy + 30 * s); x.closePath(); x.fillStyle = INK; x.fill(); }
  else if (mouth === 'wavy') line(x, [[cx - 24 * s, cy + 40 * s], [cx - 8 * s, cy + 34 * s], [cx + 8 * s, cy + 44 * s], [cx + 24 * s, cy + 38 * s]], 7 * s);
  else { x.moveTo(cx - 24 * s, cy + 32 * s); x.quadraticCurveTo(cx, cy + 54 * s, cx + 24 * s, cy + 32 * s); x.lineWidth = 8 * s; x.strokeStyle = INK; x.lineCap = 'round'; x.stroke(); }
}
function arm(x, sx, sy, ang, len, w, col, hand, bend = 0) {
  x.save(); x.translate(sx, sy); x.rotate(ang);
  rr(x, -w / 2, -w / 2, w, len, w / 2); sh(x, col, LW2 + 1);
  x.beginPath(); x.arc(0, len, w * .62, 0, TAU); sh(x, hand, LW2);
  x.restore();
}

// ---------- people (front-facing flat cards) ----------
// parent: pose 'shrug' | 'explain' | 'stand'
export function parent(hm, pose = 'stand', expr = {}) {
  return cut(hm * .62, hm, (x, W, H) => {
    const s = W / 600;
    const cx = W / 2, hy = H * .17;
    // legs
    for (const k of [-1, 1]) { rr(x, cx + k * 48 * s - 30 * s, H * .66, 60 * s, H * .3, 22 * s); sh(x, C.ink, LW2 + 1); blob(x, cx + k * 54 * s, H * .965, 52 * s, 24 * s, .04, 3 + k); sh(x, '#6b4a33', LW2); }
    // arms behind body for shrug / explain
    const armsA = pose === 'shrug' ? [-2.3, 2.3] : pose === 'explain' ? [.25, 2.9] : [.22, -.22];
    arm(x, cx - 110 * s, H * .34, armsA[0], 210 * s, 62 * s, C.tomato, C.skin);
    // body
    const body = () => { x.beginPath(); x.moveTo(cx - 120 * s, H * .32); x.quadraticCurveTo(cx, H * .27, cx + 120 * s, H * .32); x.lineTo(cx + 135 * s, H * .7); x.quadraticCurveTo(cx, H * .74, cx - 135 * s, H * .7); x.closePath(); };
    crescent(x, body, C.tomatoS, 18 * s, 0, C.tomato); body(); sh(x, null, LW);
    line(x, [[cx - 40 * s, H * .3], [cx, H * .37], [cx + 40 * s, H * .3]], LW2);
    arm(x, cx + 110 * s, H * .34, armsA[1], 210 * s, 62 * s, C.tomato, C.skin);
    // neck + head + hair
    rr(x, cx - 26 * s, hy + 60 * s, 52 * s, 60 * s, 12 * s); sh(x, C.skin, LW2);
    blob(x, cx, hy, 118 * s, 128 * s, .03, 5); crescent(x, () => blob(x, cx, hy, 118 * s, 128 * s, .03, 5), C.skinS, 14 * s, 6 * s, C.skin); blob(x, cx, hy, 118 * s, 128 * s, .03, 5); sh(x, null, LW);
    x.beginPath(); x.moveTo(cx - 122 * s, hy + 10 * s); x.bezierCurveTo(cx - 140 * s, hy - 150 * s, cx + 130 * s, hy - 170 * s, cx + 124 * s, hy - 10 * s); x.bezierCurveTo(cx + 70 * s, hy - 80 * s, cx - 40 * s, hy - 60 * s, cx - 122 * s, hy + 10 * s); sh(x, '#5a3a2a', LW2 + 1);
    face(x, cx, hy + 10 * s, 1.25 * s, expr);
  }, { ppm: 3600 });
}
// child: pose 'ask' (arm up) | 'happy'
export function child(hm, pose = 'ask', expr = {}) {
  return cut(hm * .7, hm, (x, W, H) => {
    const s = W / 600, cx = W / 2, hy = H * .27;
    for (const k of [-1, 1]) { rr(x, cx + k * 50 * s - 30 * s, H * .72, 60 * s, H * .24, 22 * s); sh(x, C.skin2, LW2); blob(x, cx + k * 56 * s, H * .965, 50 * s, 24 * s, .04, 7 + k); sh(x, C.tomato, LW2); }
    const dress = () => { x.beginPath(); x.moveTo(cx - 90 * s, H * .45); x.quadraticCurveTo(cx, H * .41, cx + 90 * s, H * .45); x.lineTo(cx + 150 * s, H * .78); x.quadraticCurveTo(cx, H * .82, cx - 150 * s, H * .78); x.closePath(); };
    const aL = pose === 'ask' ? .3 : -2.5, aR = pose === 'ask' ? -2.75 : 2.5;
    arm(x, cx - 80 * s, H * .48, aL, 170 * s, 52 * s, C.mustard, C.skin2);
    crescent(x, dress, C.mustardS, 16 * s, 0, C.mustard); dress(); sh(x, null, LW);
    for (let i = 0; i < 5; i++) dot(x, cx - 80 * s + i * 40 * s, H * .7, 9 * s, C.paper);
    arm(x, cx + 80 * s, H * .48, aR, 170 * s, 52 * s, C.mustard, C.skin2);
    // puffs (hair) behind
    for (const k of [-1, 1]) { x.beginPath(); x.arc(cx + k * 135 * s, hy - 40 * s, 62 * s, 0, TAU); sh(x, '#3a2418', LW2 + 1); }
    blob(x, cx, hy, 128 * s, 122 * s, .03, 9); crescent(x, () => blob(x, cx, hy, 128 * s, 122 * s, .03, 9), C.skin2S, 14 * s, 6 * s, C.skin2); blob(x, cx, hy, 128 * s, 122 * s, .03, 9); sh(x, null, LW);
    x.beginPath(); x.moveTo(cx - 126 * s, hy - 10 * s); x.bezierCurveTo(cx - 120 * s, hy - 150 * s, cx + 120 * s, hy - 150 * s, cx + 126 * s, hy - 10 * s); x.quadraticCurveTo(cx, hy - 70 * s, cx - 126 * s, hy - 10 * s); sh(x, '#3a2418', LW2 + 1);
    // bow
    x.save(); x.translate(cx + 70 * s, hy - 110 * s); P(x, [[0, 0], [-50 * s, -28 * s], [-50 * s, 28 * s]]); sh(x, C.tomato, LW2); P(x, [[0, 0], [50 * s, -28 * s], [50 * s, 28 * s]]); sh(x, C.tomato, LW2); x.restore();
    face(x, cx, hy + 10 * s, 1.3 * s, expr);
  }, { ppm: 3600 });
}
// sailor sitting by the fire (side view kept simple: front card, cap, striped shirt)
export function sailor(hm, seed, cap = C.ink) {
  return cut(hm * .8, hm, (x, W, H) => {
    const s = W / 600, cx = W / 2, hy = H * .3;
    for (const k of [-1, 1]) { rr(x, cx + k * 70 * s - 90 * s, H * .78, 180 * s, 70 * s, 30 * s); sh(x, '#4b5a7a', LW2); }
    const body = () => { x.beginPath(); x.moveTo(cx - 140 * s, H * .5); x.quadraticCurveTo(cx, H * .44, cx + 140 * s, H * .5); x.lineTo(cx + 150 * s, H * .86); x.lineTo(cx - 150 * s, H * .86); x.closePath(); };
    crescent(x, body, '#dfe6ee', 16 * s, 0, '#ffffff'); body(); sh(x, null, LW);
    x.save(); body(); x.clip(); for (let i = 0; i < 6; i++) { x.fillStyle = C.ink; x.fillRect(cx - 160 * s, H * .53 + i * 38 * s, 320 * s, 14 * s); } x.restore(); body(); sh(x, null, LW);
    arm(x, cx - 120 * s, H * .55, .9, 140 * s, 52 * s, '#ffffff', C.skin);
    arm(x, cx + 120 * s, H * .55, -.9, 140 * s, 52 * s, '#ffffff', C.skin);
    blob(x, cx, hy, 115 * s, 115 * s, .04, seed); sh(x, C.skin, LW);
    blob(x, cx, hy + 70 * s, 95 * s, 50 * s, .08, seed + 1); sh(x, '#8a5a3a', LW2);   // beard
    rr(x, cx - 120 * s, hy - 130 * s, 240 * s, 70 * s, 20 * s); sh(x, cap, LW2 + 1); rr(x, cx - 150 * s, hy - 70 * s, 300 * s, 28 * s, 12 * s); sh(x, cap, LW2);
    for (const k of [-1, 1]) line(x, [[cx + k * 38 * s - 14 * s, hy - 4 * s], [cx + k * 38 * s, hy - 16 * s], [cx + k * 38 * s + 14 * s, hy - 4 * s]], 8 * s);
  }, { ppm: 3600 });
}
export function glassblower(hm) {
  return cut(hm * .62, hm, (x, W, H) => {
    const s = W / 600, cx = W * .42, hy = H * .17;
    for (const k of [-1, 1]) { rr(x, cx + k * 48 * s - 30 * s, H * .66, 60 * s, H * .3, 22 * s); sh(x, '#7a5a3a', LW2 + 1); blob(x, cx + k * 54 * s, H * .965, 52 * s, 24 * s, .04, 3 + k); sh(x, '#5a3a2a', LW2); }
    const tunic = () => { x.beginPath(); x.moveTo(cx - 120 * s, H * .32); x.quadraticCurveTo(cx, H * .27, cx + 120 * s, H * .32); x.lineTo(cx + 150 * s, H * .72); x.quadraticCurveTo(cx, H * .76, cx - 150 * s, H * .72); x.closePath(); };
    crescent(x, tunic, '#cfa65e', 18 * s, 0, '#ead19a'); tunic(); sh(x, null, LW);
    rr(x, cx - 135 * s, H * .5, 270 * s, 26 * s, 10 * s); sh(x, C.tomato, LW2);
    arm(x, cx - 110 * s, H * .34, -.9, 190 * s, 58 * s, '#ead19a', C.skin);
    arm(x, cx + 110 * s, H * .34, -1.35, 150 * s, 58 * s, '#ead19a', C.skin);
    blob(x, cx, hy, 112 * s, 122 * s, .03, 15); sh(x, C.skin, LW);
    x.beginPath(); x.arc(cx, hy - 20 * s, 116 * s, Math.PI * 1.05, Math.PI * 1.95); x.lineTo(cx + 100 * s, hy - 40 * s); x.quadraticCurveTo(cx, hy - 90 * s, cx - 105 * s, hy - 40 * s); x.closePath(); sh(x, '#2e2a26', LW2);
    // cheeks puffed (blowing)
    for (const k of [-1, 1]) { x.beginPath(); x.arc(cx + k * 62 * s, hy + 40 * s, 38 * s, 0, TAU); sh(x, '#f3b48c', LW2); }
    for (const k of [-1, 1]) line(x, [[cx + k * 32 * s - 13 * s, hy - 6 * s], [cx + k * 32 * s + 13 * s, hy - 6 * s]], 8 * s);
    dot(x, cx + 60 * s, hy + 46 * s, 10 * s);
  }, { ppm: 3600 });
}

// ---------- kitchen ----------
export function kitchenTable(wm) {
  return cut(wm, wm * .42, (x, W, H) => {
    const top = () => rr(x, 0, 0, W, H * .16, 14);
    crescent(x, top, '#b77a46', 0, 14, '#d69a5e'); top(); sh(x, null, LW);
    for (const px of [W * .08, W * .86]) { rr(x, px, H * .14, W * .06, H * .86, 8); sh(x, '#b77a46', LW2 + 1); }
  }, { border: 12 });
}
export function window_(wm) {
  return cut(wm, wm * .8, (x, W, H) => {
    rr(x, 0, 0, W, H, 18); sh(x, '#ffffff', LW);
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8fd0ea'); g.addColorStop(1, '#d9f0f4');
    rr(x, W * .07, H * .08, W * .86, H * .84, 10); sh(x, g, LW2);
    line(x, [[W / 2, H * .08], [W / 2, H * .92]], LW); line(x, [[W * .07, H / 2], [W * .93, H / 2]], LW);
    dot(x, W * .75, H * .25, W * .07, C.mustard);
    for (const k of [0, 1]) { P(x, [[k ? W * .78 : W * .0, -H * .04], [k ? W * 1.02 : W * .22, -H * .04], [k ? W * .9 : W * .1, H * .7], [k ? W * .82 : W * .18, H * .7]]); }
  }, { ay: 0 });
}
export function shelf(wm, items = 'jars') {
  return cut(wm, wm * .45, (x, W, H) => {
    rr(x, 0, H * .86, W, H * .1, 6); sh(x, '#b77a46', LW2 + 1);
    const n = 4;
    for (let i = 0; i < n; i++) {
      const px = W * (.12 + i * .25), h = H * (.5 + (i % 2) * .2), w = W * .14;
      const j = () => { x.beginPath(); x.moveTo(px - w / 2, H * .86); x.lineTo(px - w / 2, H * .86 - h * .8); x.quadraticCurveTo(px - w / 2, H * .86 - h, px - w * .25, H * .86 - h); x.lineTo(px + w * .25, H * .86 - h); x.quadraticCurveTo(px + w / 2, H * .86 - h, px + w / 2, H * .86 - h * .8); x.lineTo(px + w / 2, H * .86); x.closePath(); };
      crescent(x, j, C.glassS, -10, 0, C.glass); j(); sh(x, null, LW2 + 1);
      line(x, [[px - w * .25, H * .86 - h * .7], [px - w * .25, H * .86 - h * .3]], 6, 'rgba(255,255,255,.9)');
      if (i % 2 === 0) { rr(x, px - w * .32, H * .86 - h - 14, w * .64, 18, 6); sh(x, C.tomato, LW2); }
    }
  }, { border: 12 });
}
// speech-bubble card on a stick: text lines, optional icon
export function bubble(wm, lines, o = {}) {
  return cut(wm, wm * (o.ratio ?? .62), (x, W, H) => {
    const bh = H * .8;
    const tl = o.tail ?? .25, b = () => { x.beginPath(); x.roundRect(0, 0, W, tl < 0 ? H : bh, 60); if (tl >= 0) { x.moveTo(W * tl - 40, bh - 2); x.lineTo(W * tl - 70, H); x.lineTo(W * tl + 30, bh - 2); } };
    b(); sh(x, o.bg ?? '#ffffff', LW + 2);
    let fs = o.fs ?? 140; const font = f => `${o.weight ?? 900} ${f}px ${o.face ?? 'Nunito'}`;
    x.font = font(fs); while (Math.max(...lines.map(l => x.measureText(l).width)) > W * .86 && fs > 20) { fs -= 4; x.font = font(fs); }
    const lh = fs * 1.12, y0 = (tl < 0 ? H : bh) / 2 - (lines.length - 1) * lh / 2;
    lines.forEach((l, i) => txt(x, l, W / 2, y0 + i * lh, font(fs), o.col ?? INK));
  }, { border: 14 });
}
// drinking glass (paper), optionally with water
export function paperGlass(hm, water = true) {
  return cut(hm * .7, hm, (x, W, H) => {
    const g = () => P(x, [[0, 0], [W, 0], [W * .86, H], [W * .14, H]]);
    crescent(x, g, C.glassS, -18, 0, C.glass); g(); sh(x, null, LW + 1);
    if (water) { x.save(); g(); x.clip(); x.fillStyle = 'rgba(95,179,201,.7)'; x.fillRect(0, H * .4, W, H); line(x, [[0, H * .4], [W, H * .4]], LW2, C.seaS); x.restore(); }
    line(x, [[W * .2, H * .1], [W * .27, H * .75]], 12, 'rgba(255,255,255,.95)');
    line(x, [[W * .36, H * .1], [W * .39, H * .3]], 8, 'rgba(255,255,255,.85)');
  });
}

// ---------- beach ----------
export function waveStrip(wm, hm, col, dark, seed, n = 7) {
  return cut(wm, hm, (x, W, H) => {
    const R = mulberry(seed), p = () => { x.beginPath(); x.moveTo(0, H); x.lineTo(0, H * .3); for (let i = 0; i < n; i++) { const a = W * i / n, b = W * (i + 1) / n; x.quadraticCurveTo((a + b) / 2, -H * .25 + R() * H * .2, b, H * .3); } x.lineTo(W, H); x.closePath(); };
    crescent(x, p, dark, 0, 16, col); p(); sh(x, null, LW);
  }, { border: 10 });
}
export function campfire(wm) {
  return cut(wm, wm * .5, (x, W, H) => {
    for (const [a, b] of [[.1, .9], [.9, .1]]) { x.save(); x.translate(W / 2, H * .88); x.rotate(a < b ? -.18 : .18); rr(x, -W * .42, -H * .07, W * .84, H * .14, 20); sh(x, '#8a5a34', LW2 + 1); x.restore(); }
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI; blob(x, W / 2 + Math.cos(a) * W * .42, H * .9 - Math.sin(a) * H * .05, W * .07, H * .07, .1, i); sh(x, '#9aa3b2', LW2); }
  }, { border: 12 });
}
export function flame(hm, col1 = C.fire, col2 = C.mustard) {
  return cut(hm * .7, hm, (x, W, H) => {
    const f = (s, c) => { x.beginPath(); x.moveTo(W / 2, H * (1 - s)); x.bezierCurveTo(W * (.5 + .55 * s), H * (1 - .55 * s), W * (.5 + .45 * s), H, W / 2, H); x.bezierCurveTo(W * (.5 - .45 * s), H, W * (.5 - .55 * s), H * (1 - .55 * s), W / 2, H * (1 - s)); x.closePath(); sh(x, c, s > .9 ? LW : LW2); };
    f(1, col1); f(.62, col2); f(.3, '#fff3c4');
  }, { border: 10 });
}
export function boat(wm) {
  return cut(wm, wm * .7, (x, W, H) => {
    line(x, [[W * .48, H * .02], [W * .48, H * .7]], LW);
    P(x, [[W * .5, H * .05], [W * .9, H * .6], [W * .5, H * .6]]); sh(x, C.paper, LW2 + 1);
    const hull = () => { x.beginPath(); x.moveTo(0, H * .66); x.lineTo(W, H * .66); x.lineTo(W * .82, H); x.lineTo(W * .14, H); x.closePath(); };
    crescent(x, hull, C.tomatoS, 0, 14, C.tomato); hull(); sh(x, null, LW);
  });
}
export function sunDisc(rm) {
  return cut(rm * 2.4, rm * 2.4, (x, W, H) => {
    x.save(); x.translate(W / 2, H / 2);
    for (let i = 0; i < 12; i++) { x.rotate(TAU / 12); P(x, [[-W * .07, -W * .36], [0, -W * .5], [W * .07, -W * .36]]); sh(x, C.mustard, LW2); }
    x.beginPath(); x.arc(0, 0, W * .36, 0, TAU); x.restore();
    crescent(x, () => { x.beginPath(); x.arc(W / 2, H / 2, W * .36, 0, TAU); }, C.mustardS, 14, 14, '#ffd36a'); x.beginPath(); x.arc(W / 2, H / 2, W * .36, 0, TAU); sh(x, null, LW);
  }, { ay: .5 });
}
export function moon(rm) {
  return cut(rm * 2, rm * 2, (x, W, H) => {
    const p = () => { x.beginPath(); x.arc(W / 2, H / 2, W * .46, -Math.PI * .62, Math.PI * .62, true); x.arc(W * .66, H * .45, W * .38, Math.PI * .7, -Math.PI * .75, false); x.closePath(); };
    crescent(x, p, '#e8c25a', 16, 16, '#ffe38a'); p(); sh(x, null, LW);
  }, { ay: 0 });
}
export function star(rm, col = '#ffe38a') {
  return cut(rm * 2, rm * 2, (x, W, H) => {
    x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * TAU, r = (i % 2 ? .42 : 1) * W / 2 * .96; x.lineTo(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r); } x.closePath(); sh(x, col, LW - 2);
  }, { ay: 0, border: 10 });
}
// sand mound with glints
export function sandPile(wm, hm, col = C.sand, shade = C.sandS, seed = 3, glints = false) {
  return cut(wm, hm, (x, W, H) => {
    const R = mulberry(seed), p = () => { x.beginPath(); x.moveTo(0, H); x.bezierCurveTo(W * .15, H * .2, W * .85, H * .1, W, H); x.closePath(); };
    crescent(x, p, shade, -20, 0, col); p(); sh(x, null, LW);
    x.save(); p(); x.clip(); for (let i = 0; i < 90; i++) dot(x, R() * W, H * .3 + R() * H * .7, 3 + R() * 3, 'rgba(120,80,40,.35)'); x.restore();
    if (glints) for (let i = 0; i < 4; i++) { const px = W * (.25 + i * .17), py = H * (.55 + (i % 2) * .15); P(x, [[px, py - 22], [px + 8, py], [px, py + 22], [px - 8, py]]); sh(x, C.glass, 4); }
  });
}
export function plusCard(wm, s = '+') {
  return cut(wm, wm, (x, W, H) => { txt(x, s, W / 2, H * .55, `900 ${H * 1.1}px "Alfa Slab One"`, C.tomato); x.lineWidth = 10; x.strokeStyle = INK; x.strokeText(s, W / 2, H * .55); }, { border: 12 });
}

// ---------- olden days ----------
export function beadString(wm) {
  const cols = ['#3f8fa8', C.mustard, C.tomato, '#2f5d8c', '#7fbf7a', C.mustard, '#3f8fa8', C.tomato, '#2f5d8c'];
  return cut(wm, wm * .32, (x, W, H) => {
    const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push([W * u, H * .2 + Math.sin(u * Math.PI) * H * .55]); }
    x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.lineWidth = 6; x.strokeStyle = '#6b4a33'; x.stroke();
    cols.forEach((c, i) => { const u = (i + .5) / cols.length, px = W * u, py = H * .2 + Math.sin(u * Math.PI) * H * .55; blob(x, px, py, W * .042, W * .036, .05, i + 3); crescent(x, () => blob(x, px, py, W * .042, W * .036, .05, i + 3), 'rgba(0,0,0,.25)', 8, 8, c); blob(x, px, py, W * .042, W * .036, .05, i + 3); sh(x, null, LW2 + 1); dot(x, px - W * .012, py - W * .012, W * .009, 'rgba(255,255,255,.85)'); });
  }, { ay: .2 });
}
export function arch(wm) {
  return cut(wm, wm * 1.5, (x, W, H) => {
    const p = () => { x.beginPath(); x.moveTo(0, H); x.lineTo(0, W * .5); x.arc(W / 2, W * .5, W / 2, Math.PI, 0); x.lineTo(W, H); x.lineTo(W * .8, H); x.lineTo(W * .8, W * .5); x.arc(W / 2, W * .5, W * .3, 0, Math.PI, true); x.lineTo(W * .2, H); x.closePath(); };
    crescent(x, p, '#c9714f', 12, 0, '#e08b63'); p(); sh(x, null, LW);
  });
}
export function pipe(wm) {   // blowpipe, drawn horizontal, anchor at the mouth end (left)
  return cut(wm, wm * .06, (x, W, H) => { rr(x, 0, H * .25, W, H * .5, H * .25); sh(x, '#7d8590', LW2); rr(x, 0, H * .1, W * .08, H * .8, 10); sh(x, '#6b4a33', LW2); }, { ax: 0, ay: .5, border: 8 });
}
export function glowBlob(rm, col = '#ffb347', rim = C.fire) {   // the hot glass bubble on the pipe
  return cut(rm * 2, rm * 2, (x, W, H) => {
    const g = x.createRadialGradient(W * .4, H * .4, 0, W / 2, H / 2, W / 2); g.addColorStop(0, '#fff3c4'); g.addColorStop(.5, col); g.addColorStop(1, rim);
    x.beginPath(); x.arc(W / 2, H / 2, W * .47, 0, TAU); sh(x, g, LW);
  }, { ax: 0, ay: .5, border: 10 });
}
export function cupsBottles(wm) {
  return cut(wm, wm * .5, (x, W, H) => {
    rr(x, 0, H * .9, W, H * .1, 6); sh(x, '#b77a46', LW2 + 1);
    const items = [[.14, .55, 'cup', '#7fc3c9'], [.36, .85, 'bottle', '#6fae7a'], [.6, .6, 'cup', '#c9a35f'], [.83, .78, 'bottle', '#5f8fc9']];
    for (const [u, hh, k, col] of items) {
      const px = W * u, h = H * .9 * hh, w = W * .14;
      if (k === 'cup') { const p = () => P(x, [[px - w / 2, H * .9 - h], [px + w / 2, H * .9 - h], [px + w * .35, H * .9], [px - w * .35, H * .9]]); crescent(x, p, 'rgba(0,0,0,.2)', -10, 0, col); p(); sh(x, null, LW2 + 1); }
      else { const p = () => { x.beginPath(); x.moveTo(px - w / 2, H * .9); x.lineTo(px - w / 2, H * .9 - h * .55); x.quadraticCurveTo(px - w / 2, H * .9 - h * .72, px - w * .14, H * .9 - h * .8); x.lineTo(px - w * .14, H * .9 - h); x.lineTo(px + w * .14, H * .9 - h); x.lineTo(px + w * .14, H * .9 - h * .8); x.quadraticCurveTo(px + w / 2, H * .9 - h * .72, px + w / 2, H * .9 - h * .55); x.lineTo(px + w / 2, H * .9); x.closePath(); }; crescent(x, p, 'rgba(0,0,0,.2)', -10, 0, col); p(); sh(x, null, LW2 + 1); }
      line(x, [[px - w * .22, H * .9 - h * .5], [px - w * .22, H * .9 - h * .2]], 6, 'rgba(255,255,255,.85)');
    }
  }, { border: 12 });
}

// ---------- factory ----------
export function hopper(wm) {   // Step 1: four labelled piles pour into a mixer
  return cut(wm, wm * .95, (x, W, H) => {
    const p = () => P(x, [[W * .15, H * .12], [W * .85, H * .12], [W * .62, H * .62], [W * .38, H * .62]]);
    crescent(x, p, '#7d8590', -16, 0, '#a9b1bd'); p(); sh(x, null, LW);
    rr(x, W * .36, H * .6, W * .28, H * .26, 12); sh(x, '#7d8590', LW);
    for (const k of [-1, 1]) { rr(x, W * (.5 + k * .3) - 12, H * .2, 24, H * .8, 8); sh(x, C.ink, LW2); }
    // contents
    x.save(); p(); x.clip(); const R = mulberry(4);
    for (let i = 0; i < 260; i++) dot(x, W * (.2 + R() * .6), H * (.2 + R() * .45), 6 + R() * 5, [C.sand, '#ffffff', '#d9d4c7', C.glass][i % 4]);
    x.restore(); p(); sh(x, null, LW);
    rr(x, W * .12, H * .03, W * .76, H * .1, 14); sh(x, C.tomato, LW);
    txt(x, 'MIXER', W / 2, H * .085, `900 ${H * .07}px Nunito`, C.paper);
  });
}
export function ingredient(wm, label, col, dots_ = '#ffffff', shard = false) {
  return cut(wm, wm * 1.25, (x, W, H) => {
    const bag = () => { x.beginPath(); x.moveTo(W * .1, H * .25); x.lineTo(W * .9, H * .25); x.lineTo(W * .95, H); x.lineTo(W * .05, H); x.closePath(); };
    crescent(x, bag, '#d2b88f', -14, 0, '#e8d3ae'); bag(); sh(x, null, LW);
    const pile = () => { x.beginPath(); x.moveTo(W * .1, H * .27); x.bezierCurveTo(W * .25, -H * .02, W * .75, -H * .02, W * .9, H * .27); x.closePath(); };
    pile(); sh(x, col, LW2 + 1);
    const R = mulberry(label.length * 7);
    x.save(); pile(); x.clip();
    for (let i = 0; i < 40; i++) { if (shard) { const px = W * (.15 + R() * .7), py = H * (.05 + R() * .22); P(x, [[px, py], [px + 18, py + 6], [px + 6, py + 20]]); sh(x, C.glass, 3); } else dot(x, W * (.15 + R() * .7), H * (.05 + R() * .22), 4 + R() * 4, dots_); }
    x.restore();
    let fs = H * .16; x.font = `900 ${fs}px Nunito`; while (x.measureText(label).width > W * .8) { fs -= 2; x.font = `900 ${fs}px Nunito`; }
    txt(x, label, W / 2, H * .64, `900 ${fs}px Nunito`, C.ink);
  });
}
export function furnace(wm) {   // Step 2: arched brick furnace, glowing mouth
  return cut(wm, wm * 1.05, (x, W, H) => {
    const body = () => { x.beginPath(); x.moveTo(0, H); x.lineTo(0, H * .45); x.bezierCurveTo(0, H * .05, W, H * .05, W, H * .45); x.lineTo(W, H); x.closePath(); };
    crescent(x, body, C.tomatoS, -18, 0, C.tomato); body(); sh(x, null, LW);
    x.save(); body(); x.clip(); x.strokeStyle = 'rgba(31,42,68,.35)'; x.lineWidth = 4;
    for (let r = 0; r < 14; r++) { const y = H * .12 + r * H * .065; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); for (let c = 0; c < 8; c++) { const px = (c + (r % 2) * .5) * W / 7; x.beginPath(); x.moveTo(px, y); x.lineTo(px, y + H * .065); x.stroke(); } }
    x.restore(); body(); sh(x, null, LW);
    const mouth = () => { x.beginPath(); x.moveTo(W * .25, H * .95); x.lineTo(W * .25, H * .66); x.arc(W / 2, H * .66, W * .25, Math.PI, 0); x.lineTo(W * .75, H * .95); x.closePath(); };
    const g = x.createLinearGradient(0, H * .45, 0, H); g.addColorStop(0, '#fff1b0'); g.addColorStop(.5, '#ffb03a'); g.addColorStop(1, '#ff6a2a');
    mouth(); sh(x, g, LW);
    rr(x, W * .42, -H * .02, W * .16, H * .14, 8); sh(x, '#7d8590', LW2 + 1);
  });
}
export function thermometer(hm) {
  return cut(hm * .5, hm, (x, W, H) => {
    rr(x, 0, 0, W, H, 30); sh(x, '#ffffff', LW);
    rr(x, W * .38, H * .07, W * .24, H * .7, W * .12); sh(x, '#eef3f6', LW2);
    x.beginPath(); x.arc(W / 2, H * .84, W * .2, 0, TAU); sh(x, C.tomato, LW2);
    rr(x, W * .44, H * .14, W * .12, H * .66, W * .06); x.fillStyle = C.tomato; x.fill();
    for (let i = 0; i < 6; i++) line(x, [[W * .64, H * (.12 + i * .11)], [W * .76, H * (.12 + i * .11)]], 4);
  }, { border: 12 });
}
export function tinBath(wm) {   // Step 3: long shiny tin pool (seen from the front, with depth)
  return cut(wm, wm * .38, (x, W, H) => {
    const tub = () => P(x, [[0, H * .3], [W, H * .3], [W * .96, H], [W * .04, H]]);
    crescent(x, tub, '#5a6478', 0, 14, '#7d8590'); tub(); sh(x, null, LW);
    const g = x.createLinearGradient(0, H * .3, W, H * .4); g.addColorStop(0, '#dfe6ee'); g.addColorStop(.5, '#ffffff'); g.addColorStop(1, '#b8c2cf');
    P(x, [[W * .03, H * .3], [W * .97, H * .3], [W * .94, H * .5], [W * .06, H * .5]]); sh(x, g, LW2);
    txt(x, 'MELTED TIN', W / 2, H * .75, `900 ${H * .17}px Nunito`, C.paper);
  });
}
export function glassRibbon(wm) {   // the flat glass sheet that slides over the tin
  return cut(wm, wm * .1, (x, W, H) => {
    const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#ffb347'); g.addColorStop(.25, '#ffd98a'); g.addColorStop(.6, '#cdeef3'); g.addColorStop(1, '#bfe6ee');
    rr(x, 0, 0, W, H, 10); sh(x, g, LW2 + 1);
    for (let i = 0; i < 5; i++) line(x, [[W * (.55 + i * .08), H * .25], [W * (.6 + i * .08), H * .75]], 5, 'rgba(255,255,255,.9)');
  }, { ax: 1, ay: .5, border: 8 });
}
export function coolingRack(wm) {   // Step 4: a lehr: rollers + sheets of glass cooling, snowflake/blue tint
  return cut(wm, wm * .7, (x, W, H) => {
    const box = () => rr(x, 0, H * .1, W, H * .62, 24);
    crescent(x, box, '#2c6f8a', 0, 16, '#3f8fa8'); box(); sh(x, null, LW);
    rr(x, W * .06, H * .2, W * .88, H * .42, 14); sh(x, '#d9f0f4', LW2);
    for (let i = 0; i < 4; i++) { rr(x, W * (.1 + i * .21), H * .26, W * .16, H * .3, 6); sh(x, '#bfe6ee', LW2); line(x, [[W * (.13 + i * .21), H * .3], [W * (.15 + i * .21), H * .48]], 5, '#ffffff'); }
    for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(W * (.06 + i * .11), H * .82, H * .06, 0, TAU); sh(x, '#7d8590', LW2); }
    rr(x, 0, H * .75, W, H * .03, 4); sh(x, C.ink, 0);
    txt(x, 'SLOW COOL', W / 2, H * .66, `900 ${H * .07}px Nunito`, C.paper);
  });
}
export function crack(wm) {   // little red 'no crack' badge
  return cut(wm, wm, (x, W, H) => {
    x.beginPath(); x.arc(W / 2, H / 2, W * .45, 0, TAU); sh(x, '#ffffff', LW);
    line(x, [[W * .42, H * .22], [W * .56, H * .4], [W * .44, H * .55], [W * .58, H * .78]], 9, C.ink);
    x.beginPath(); x.arc(W / 2, H / 2, W * .38, 0, TAU); x.lineWidth = 16; x.strokeStyle = C.tomato; x.stroke();
    line(x, [[W * .24, H * .24], [W * .76, H * .76]], 16, C.tomato);
  }, { border: 12 });
}
export function factoryWall(wm) {   // chimney + windows silhouette on the backdrop
  return cut(wm, wm * .7, (x, W, H) => {
    const p = () => { x.beginPath(); x.moveTo(0, H); x.lineTo(0, H * .45); for (let i = 0; i < 4; i++) { x.lineTo(W * (i * .2), H * .3); x.lineTo(W * (i * .2 + .2), H * .45); } x.lineTo(W * .82, H * .45); x.lineTo(W * .82, 0); x.lineTo(W * .94, 0); x.lineTo(W * .94, H * .45); x.lineTo(W, H * .45); x.lineTo(W, H); x.closePath(); };
    crescent(x, p, '#26324f', 0, 14, C.navy2); p(); sh(x, null, LW);
    for (let i = 0; i < 4; i++) { rr(x, W * (.05 + i * .2), H * .58, W * .1, H * .16, 6); sh(x, C.mustard, LW2); }
  });
}
export function pullTab(wm, text) {
  return cut(wm, wm * .34, (x, W, H) => {
    const p = () => { x.beginPath(); x.moveTo(0, 0); x.lineTo(W * .82, 0); x.lineTo(W, H / 2); x.lineTo(W * .82, H); x.lineTo(0, H); x.closePath(); };
    crescent(x, p, C.mustardS, 0, 12, C.mustard); p(); sh(x, null, LW);
    txt(x, text, W * .44, H * .52, `900 ${H * .44}px Nunito`, C.ink);
  }, { ax: 0, ay: .5, border: 12 });
}

// ---------- fun facts ----------
export function lightning(hm) {
  return cut(hm * .55, hm, (x, W, H) => {
    P(x, [[W * .55, 0], [W * .12, H * .55], [W * .45, H * .55], [W * .3, H], [W * .9, H * .38], [W * .55, H * .38], [W * .8, 0]]);
    crescent(x, () => P(x, [[W * .55, 0], [W * .12, H * .55], [W * .45, H * .55], [W * .3, H], [W * .9, H * .38], [W * .55, H * .38], [W * .8, 0]]), C.mustardS, 12, 0, '#ffd85a');
    P(x, [[W * .55, 0], [W * .12, H * .55], [W * .45, H * .55], [W * .3, H], [W * .9, H * .38], [W * .55, H * .38], [W * .8, 0]]); sh(x, null, LW);
  }, { ay: 1 });
}
export function fulgurite(wm) {   // branching glass tube
  return cut(wm, wm * .55, (x, W, H) => {
    const br = [[[W * .5, 0], [W * .48, H * .4], [W * .55, H * .7], [W * .5, H]], [[W * .48, H * .35], [W * .25, H * .6], [W * .15, H * .9]], [[W * .55, H * .55], [W * .75, H * .75], [W * .85, H * .95]]];
    for (const b of br) { line(x, b, 42, INK); line(x, b, 30, '#e9dcc0'); line(x, b, 10, '#ffffff'); }
  });
}
export function volcano(wm) {
  return cut(wm, wm * .8, (x, W, H) => {
    const p = () => P(x, [[0, H], [W * .38, H * .22], [W * .62, H * .22], [W, H]]);
    crescent(x, p, '#5a4a52', -18, 0, '#7a6670'); p(); sh(x, null, LW);
    const lava = () => { x.beginPath(); x.moveTo(W * .38, H * .22); x.quadraticCurveTo(W * .5, H * .3, W * .62, H * .22); x.lineTo(W * .58, H * .4); x.quadraticCurveTo(W * .52, H * .32, W * .5, H * .55); x.quadraticCurveTo(W * .46, H * .35, W * .42, H * .42); x.closePath(); };
    lava(); sh(x, C.fire, LW2 + 1);
  });
}
export function obsidian(wm) {
  return cut(wm, wm * .7, (x, W, H) => {
    const p = () => P(x, [[W * .05, H * .7], [W * .25, H * .1], [W * .62, 0], [W * .95, H * .35], [W * .82, H], [W * .2, H * .95]]);
    p(); sh(x, '#1b1d26', LW);
    P(x, [[W * .25, H * .1], [W * .62, 0], [W * .5, H * .45]]); sh(x, '#3a3f55', 0);
    P(x, [[W * .62, 0], [W * .95, H * .35], [W * .5, H * .45]]); sh(x, '#2a2e3f', 0);
    line(x, [[W * .3, H * .2], [W * .45, H * .12]], 9, 'rgba(255,255,255,.85)'); line(x, [[W * .72, H * .2], [W * .82, H * .3]], 6, 'rgba(255,255,255,.6)');
    p(); sh(x, null, LW);
  });
}
export function recycle(wm) {   // three chasing arrows around a bottle
  return cut(wm, wm, (x, W, H) => {
    x.save(); x.translate(W / 2, H / 2);
    for (let i = 0; i < 3; i++) {
      x.save(); x.rotate(i * TAU / 3);
      x.beginPath(); x.arc(0, 0, W * .4, -1.9, -.45); x.lineWidth = W * .1; x.strokeStyle = INK; x.lineCap = 'butt'; x.stroke(); x.lineWidth = W * .07; x.strokeStyle = '#7fbf7a'; x.stroke();
      const a = -.45, px = Math.cos(a) * W * .4, py = Math.sin(a) * W * .4;
      x.translate(px, py); x.rotate(a + Math.PI / 2); P(x, [[-W * .1, -W * .02], [W * .1, -W * .02], [0, W * .12]]); sh(x, '#7fbf7a', LW2 + 1);
      x.restore();
    }
    x.restore();
  }, { ay: .5, border: 12 });
}
export function bottle(hm, col = '#6fae7a') {
  return cut(hm * .42, hm, (x, W, H) => {
    const p = () => { x.beginPath(); x.moveTo(0, H); x.lineTo(0, H * .45); x.quadraticCurveTo(0, H * .3, W * .32, H * .24); x.lineTo(W * .32, 0); x.lineTo(W * .68, 0); x.lineTo(W * .68, H * .24); x.quadraticCurveTo(W, H * .3, W, H * .45); x.lineTo(W, H); x.closePath(); };
    crescent(x, p, 'rgba(0,0,0,.22)', -14, 0, col); p(); sh(x, null, LW);
    line(x, [[W * .2, H * .5], [W * .2, H * .85]], 12, 'rgba(255,255,255,.85)');
  });
}
export function hangTag(wm, top, sub) {   // label tag on strings (used in the HUD as a 2D image too)
  return cut(wm, wm * .42, (x, W, H) => {
    rr(x, 0, 0, W, H * .58, 22); sh(x, C.tomato, LW);
    let ft = H * .3; x.font = `400 ${ft}px "Alfa Slab One"`; while (x.measureText(top).width > W * .86) { ft -= 2; x.font = `400 ${ft}px "Alfa Slab One"`; }
    txt(x, top, W / 2, H * .3, `400 ${ft}px "Alfa Slab One"`, C.paper);
    rr(x, W * .06, H * .52, W * .88, H * .44, 16); sh(x, C.mustard, LW2 + 1);
    let fs = H * .26; x.font = `900 ${fs}px Nunito`; while (x.measureText(sub).width > W * .8) { fs -= 2; x.font = `900 ${fs}px Nunito`; }
    txt(x, sub, W / 2, H * .75, `900 ${fs}px Nunito`, C.ink);
  }, { border: 12 });
}

// ---------- Higgsfield paper-craft cut-outs (hybrid build) ----------
// art_hf/cut/<name>.webp (made by art_hf/prep.py) replace the code drawings above. Each keeps the same call and size:
// the first argument stays the piece's width (wm) or height (hm), as before; the other side follows the picture.
const IMG = {};
const NAMES = ['parent_stand', 'parent_shrug', 'parent_explain', 'child_ask', 'child_happy', 'sailor', 'glassblower', 'kitchen_table', 'window', 'shelf',
  'campfire', 'boat', 'sand_pile', 'flame', 'bead_string', 'arch', 'cups_bottles', 'hopper', 'sack_sand', 'sack_soda', 'limestone', 'cullet', 'furnace',
  'tin_bath', 'glass_ribbon', 'cooling_rack', 'lightning', 'fulgurite', 'volcano', 'obsidian', 'recycle', 'bottle', 'paper_glass'];
await Promise.all(NAMES.map(n => new Promise((res, rej) => { const im = new Image(); im.onload = () => { IMG[n] = im; res(); }; im.onerror = () => rej(new Error('missing art_hf/cut/' + n + '.webp')); im.src = 'art_hf/cut/' + n + '.webp'; })));
function img(name, size, dim = 'w', o = {}) {
  const im = IMG[name], ar = im.height / im.width;
  const wm = dim === 'w' ? size : size / ar, hm = wm * ar, ppm = Math.min(PPM, 1100 / Math.max(wm, hm));
  return cut(wm, hm, (x, W, H) => {
    if (o.flip) { x.translate(W, 0); x.scale(-1, 1); }
    x.drawImage(im, 0, 0, W, H);
    if (o.label) {   // small cream tag along the bottom edge (ingredient names)
      x.setTransform(1, 0, 0, 1, 30, 30); const fs = Math.round(H * .12), tw = Math.min(W * .96, fs * .62 * o.label.length + fs);
      rr(x, (W - tw) / 2, H - fs * 1.5, tw, fs * 1.3, fs * .3); x.fillStyle = C.paper; x.fill(); x.lineWidth = Math.max(2, fs * .1); x.strokeStyle = INK; x.stroke();
      txt(x, o.label, W / 2, H - fs * .85, `900 ${fs}px Nunito`, INK);
    }
  }, { ppm, raw: true, ...o });
}
parent = (hm, pose = 'stand') => img('parent_' + pose, hm, 'h');
child = (hm, pose = 'ask') => img('child_' + pose, hm, 'h');
sailor = (hm, seed) => img('sailor', hm, 'h', { flip: seed === 8 });
glassblower = hm => img('glassblower', hm, 'h');
kitchenTable = wm => img('kitchen_table', wm);
window_ = wm => img('window', wm);
shelf = wm => img('shelf', wm);
paperGlass = hm => img('paper_glass', hm, 'h');
campfire = wm => img('campfire', wm * 1.15);
flame = hm => img('flame', hm, 'h');
boat = wm => img('boat', wm * 1.1);
sandPile = wm => img('sand_pile', wm);
beadString = wm => img('bead_string', wm);
arch = wm => img('arch', wm);
cupsBottles = wm => img('cups_bottles', wm);
hopper = wm => img('hopper', wm);
ingredient = (wm, label) => img({ SAND: 'sack_sand', 'SODA ASH': 'sack_soda', LIMESTONE: 'limestone' }[label] || 'cullet', wm * 1.2, 'w', { label });
furnace = wm => img('furnace', wm);
tinBath = wm => img('tin_bath', wm);
glassRibbon = wm => img('glass_ribbon', wm * .55);
coolingRack = wm => img('cooling_rack', wm);
lightning = hm => img('lightning', hm, 'h');
fulgurite = wm => img('fulgurite', wm, 'h');
volcano = wm => img('volcano', wm);
obsidian = wm => img('obsidian', wm);
recycle = wm => img('recycle', wm);
bottle = hm => img('bottle', hm, 'h');
