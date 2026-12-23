// Cut-paper puppet rig for "Wait, They Asked You What?" (canvas 2D). Reusable across episodes.
// Everything is a pure function of time, so any frame can be drawn on its own.
const W = 1080, H = 1920;
const C = { navy: '#1F2A44', tomato: '#EE4A2E', mustard: '#F7AE22', cream: '#F9E4C6', paper: '#FFF3DF', cookie: '#CF9148', chip: '#5A3420', teal: '#5E9AA3', wood: '#D9A05B', white: '#FFF6E6' };
let g, GRAIN, TL, RIM = 0;                    // RIM > 0: draw only a cream edge, so a red arm reads against the red body
const texCache = {};
function tex(color) {                         // paper grain tinted to any colour
  if (texCache[color]) return texCache[color];
  const c = new OffscreenCanvas(GRAIN.width, GRAIN.height), x = c.getContext('2d');
  x.putImageData(GRAIN, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height);
  return texCache[color] = g.createPattern(c, 'repeat');
}
function setup(canvas, grainImg, timeline) {
  g = canvas.getContext('2d'); TL = timeline;
  const c = new OffscreenCanvas(grainImg.width, grainImg.height), x = c.getContext('2d'); x.drawImage(grainImg, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), p = d.data; let sum = 0;
  for (let i = 0; i < p.length; i += 4) sum += p[i] + p[i + 1] + p[i + 2];
  const avg = sum / (p.length / 4);
  for (let i = 0; i < p.length; i += 4) { const v = Math.max(165, Math.min(255, 249 * (1 + ((p[i] + p[i + 1] + p[i + 2]) / avg - 1) * 1.1))); p[i] = p[i + 1] = p[i + 2] = v; }
  GRAIN = d;
}
// ---- time helpers
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, p) => a + (b - a) * p;
const io = x => { x = cl(x); return x * x * (3 - 2 * x); };
const out = x => 1 - (1 - cl(x)) ** 3;
const back = x => { x = cl(x); return 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2; };
const springy = x => x <= 0 ? 0 : 1 - Math.exp(-6 * x) * Math.cos(16 * x);
const ramp = (t, t0, d = .3, e = io) => e((t - t0) / d);
const pulse = (t, a, b, d = .2) => ramp(t, a, d) * (1 - ramp(t, b, d));
const cue = (l, i = 0) => TL.lines[l].cues[i];
const rnd = s => { const x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); };
// ---- drawing helpers
function sh(on, blur = 14, x = 4, y = 9, a = .33) { g.shadowColor = on ? `rgba(45,25,15,${a})` : 'transparent'; g.shadowBlur = blur; g.shadowOffsetX = x; g.shadowOffsetY = y; }
function fill(path, color, o = {}) {
  if (RIM) { g.save(); sh(true, 10, 3, 7, .3); g.lineJoin = 'round'; g.lineWidth = RIM * 2; g.strokeStyle = tex(C.paper); g.stroke(path); g.restore(); return; }
  g.save(); if (o.shadow !== false) sh(true, o.blur, o.sx, o.sy, o.sa);
  if (o.rim) { g.lineJoin = 'round'; g.lineWidth = o.rim * 2; g.strokeStyle = tex(C.paper); g.stroke(path); sh(false); }
  g.fillStyle = tex(color); g.fill(path); sh(false);
  if (o.edge !== false) { g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.16)'; g.stroke(path); } g.restore();
}
function line(path, color, w, o = {}) {
  if (RIM) { if (o.shadow === false) return; g.save(); g.lineCap = g.lineJoin = 'round'; sh(true, 10, 3, 7, .3); g.lineWidth = w + RIM * 2; g.strokeStyle = tex(C.paper); g.stroke(path); g.restore(); return; }
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  if (o.rim) { sh(true); g.lineWidth = w + o.rim * 2; g.strokeStyle = tex(C.paper); g.stroke(path); sh(false); }
  else if (o.shadow !== false) sh(true, 9, 2, 6);
  if (o.dash) g.setLineDash(o.dash); g.lineDashOffset = o.off || 0;
  g.lineWidth = w; g.strokeStyle = tex(color); g.stroke(path); g.restore();
}
const P = d => new Path2D(d);
const ell = (x, y, rx, ry = rx, r = 0) => { const p = new Path2D(); p.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), r, 0, 7); return p; };
function at(x, y, r, s, f, sy = s) { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, sy); f(); g.restore(); }
function torn(w, h, seed = 1, jag = 7) {
  const p = new Path2D(); let i = seed * 50; const r = () => rnd(++i) * jag; p.moveTo(-w / 2, -h / 2);
  for (let x = 0; x <= w; x += 18) p.lineTo(-w / 2 + x, -h / 2 + r());
  for (let y = 0; y <= h; y += 18) p.lineTo(w / 2 - r(), -h / 2 + y);
  for (let x = w; x >= 0; x -= 18) p.lineTo(-w / 2 + x, h / 2 - r());
  for (let y = h; y >= 0; y -= 18) p.lineTo(-w / 2 + r(), -h / 2 + y);
  p.closePath(); return p;
}
// ---- the mascot. Local units match characters/mascot.png (896 x 1120).
const BODY = P('M415 322C270 335 190 455 152 610C135 690 107 760 107 830C107 955 255 1025 420 1025C585 1025 723 955 723 830C723 760 715 690 704 610C688 455 590 330 415 322Z');
const TAIL = P('M405 138C425 95 450 77 500 76C560 76 603 112 603 165C603 235 560 245 515 275C485 295 478 320 474 360');
function hand(type, x, y, r, s = 1, flip = 1) {
  at(x, y, r, s, () => {
    g.scale(flip, 1);
    if (type === 'fist') {
      fill(P('M-50 -8C-56 -44 -20 -58 6 -54C44 -54 58 -26 52 8C50 44 20 54 -8 50C-40 48 -52 24 -50 -8Z'), C.tomato, { sy: 6 });
      for (const y of [-20, 4, 27]) line(P(`M-46 ${y}Q-24 ${y + 5} -6 ${y - 1}`), '#A92E1C', 5, { shadow: false });
    } else if (type === 'point') {
      line(P('M4 -20L4 -108'), C.tomato, 36); fill(P('M-44 -8C-48 -40 -20 -46 6 -44C40 -44 50 -22 46 8C44 38 18 46 -8 44C-36 42 -46 20 -44 -8Z'), C.tomato, { sy: 5 });
      for (const y of [-6, 16]) line(P(`M-40 ${y}Q-22 ${y + 4} -8 ${y}`), '#A92E1C', 5, { shadow: false });
    } else {
      for (const [a, l] of [[-.55, 62], [-.1, 72], [.35, 64]]) line(P(`M0 0L${Math.sin(a) * l} ${-Math.cos(a) * l}`), C.tomato, 30);
      line(P('M0 6L-56 -4'), C.tomato, 28); fill(ell(0, 6, 38), C.tomato, { shadow: false });
    }
  }, s);
}
function arm(sx, sy, h, bend) {
  const mx = (sx + h.x) / 2, my = (sy + h.y) / 2, dx = h.x - sx, dy = h.y - sy, l = Math.hypot(dx, dy) || 1;
  const p = new Path2D(); p.moveTo(sx, sy); p.quadraticCurveTo(mx - dy / l * bend, my + dx / l * bend, h.x, h.y); line(p, C.tomato, 56);
}
const MOUTH = {
  smile: 'M-46 -30C-20 -14 20 -14 46 -26C50 14 24 48 2 48C-26 48 -50 10 -46 -30Z', o: 'M0 -26C20 -26 26 -8 26 6C26 24 14 34 0 34C-14 34 -26 24 -26 6C-26 -8 -20 -26 0 -26Z',
  big: 'M-48 -30C-20 -40 20 -40 48 -30C62 30 34 66 0 66C-34 66 -62 30 -48 -30Z'
};
/* s: x,y (feet offset), lean, bob, eyes {push 0..1 (viewer's right eye squashed up by the fist), lidL, lidR, lookX, lookY, wide}, brow (-1 worried .. 1 up),
   mouth: smile|o|big|flat|wavy|chew, chew phase, hands L/R {x,y,type,r,bend,flip}, tail wiggle */
function mascotBody(s) {
  const e = Object.assign({ push: 0, lidL: 0, lidR: 0, lookX: 0, lookY: 0, wide: 0 }, s.eyes), pu = e.push;
  at(s.x, s.y, s.lean || 0, 1, () => {
    g.scale(1 + (s.squash || 0) * .06, 1 - (s.squash || 0) * .07); g.translate(-415, -900);
    // cream outline for the whole figure
    g.save(); sh(true, 24, 6, 14, .3); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = g.fillStyle = C.paper;
    g.lineWidth = 44; g.stroke(BODY); g.restore();
    const tw = s.tail || 0;
    at(474, 350, tw, 1, () => { g.translate(-474, -350); line(TAIL, C.tomato, 70, { rim: 20 }); fill(ell(414, 244, 38), C.mustard, { rim: 18, blur: 6, sy: 4 }); });
    fill(BODY, C.tomato, { shadow: false });
    line(P('M474 372L472 340'), C.tomato, 70, { shadow: false });
    // cheeks
    fill(ell(238, 582, 36, 28), C.mustard, { blur: 5, sy: 3 });
    if (pu <= .05) fill(ell(612, 585, 36, 28), C.mustard, { blur: 5, sy: 3 });
    const eye = (x, y, lid, sqx, sqy, right) => at(x, y, 0, 1, () => {
      const R = 70 + 7 * e.wide; g.scale(sqx, sqy);
      fill(ell(0, 0, R), C.white, { blur: 7, sy: 5 });
      g.save(); g.clip(ell(0, 0, R));
      fill(ell(e.lookX * 24 + (right ? -8 * pu : 0), e.lookY * 24 - (right ? 16 * pu : 0), 44 - 7 * e.wide), C.navy, { shadow: false });
      fill(ell(e.lookX * 24 + 14, e.lookY * 24 - 17 - (right ? 16 * pu : 0), 15), C.white, { shadow: false });
      if (lid > .01) { g.fillStyle = tex('#D63C22'); g.fillRect(-90, -90, 180, 90 + 72 * lid - (1 - lid) * 72); }
      g.restore();
      if (lid > .9) line(P('M-60 14Q0 42 60 14'), C.navy, 9, { shadow: false });
    });
    eye(330, 485, e.lidL, 1, 1, false); eye(520 - 12 * pu, 490 - 40 * pu, e.lidR, 1 - .06 * pu, 1 - .16 * pu, true);
    if (pu > .05) {                                            // the cheek bulging up over the squashed eye
      const b = P(`M${440} ${600}C${455} ${590 - 62 * pu} ${505} ${585 - 66 * pu} ${545} ${588 - 62 * pu}C${610} ${585 - 70 * pu} ${660} ${590 - 60 * pu} ${672} ${620}Z`);
      g.save(); g.clip(BODY); fill(b, C.tomato, { sy: -5, blur: 8, sa: .22, edge: false }); g.restore();
      fill(ell(612 - 14 * pu, 588 - 26 * pu, 36 + 8 * pu, 26 - 5 * pu), C.mustard, { blur: 4, sy: 2 });
    }
    const b = s.brow || 0, by = -Math.max(0, b) * 24;
    line(P(`M285 ${392 + by - b * 6}Q325 ${372 + by} 366 ${386 + by + b * 6 - (b < 0 ? 14 : 0)}`), C.navy, 15, { shadow: false });
    line(P(`M${488 - 10 * pu} ${388 + by - 30 * pu + b * 6 - (b < 0 ? 14 : 0)}Q${530 - 10 * pu} ${372 + by - 44 * pu} ${572 - 10 * pu} ${392 + by - 36 * pu - b * 6}`), C.navy, 15, { shadow: false });
    at(425 - 8 * pu, 600, -.05 - .1 * pu, 1, () => {
      const m = s.mouth || 'smile';
      if (MOUTH[m]) { const p = P(MOUTH[m]); fill(p, C.navy, { blur: 4, sy: 2 }); if (m !== 'o') { g.save(); g.clip(p); fill(ell(2, m === 'big' ? 66 : 48, 42, 26), C.white, { shadow: false }); g.restore(); } }
      else if (m === 'flat') line(P('M-34 6L34 0'), C.navy, 13, { shadow: false });
      else if (m === 'wavy') line(P('M-42 8Q-28 -14 -14 6Q0 26 14 6Q28 -14 42 8'), C.navy, 13, { shadow: false });
      else { const c = Math.sin((s.chew || 0) * 20); fill(ell(0, 4, 52 + 5 * c, 32 - 6 * c), '#D63C22', { blur: 6, sy: 3 }); line(P(`M-26 ${4 + 4 * c}Q0 ${12 - 5 * c} 26 ${4 + 4 * c}`), C.navy, 11, { shadow: false }); }
    });
  });
}
function mascotArms(s) { RIM = 9; armsPass(s); RIM = 0; armsPass(s); }
function armsPass(s) {
  const c = Math.cos(s.lean || 0), n = Math.sin(s.lean || 0), q = (x, y) => [s.x + (x - 415) * c - (y - 900) * n, s.y + (x - 415) * n + (y - 900) * c];
  for (const [k, sx, sy, bd] of [['L', 158, 715, 60], ['R', 690, 715, -60]]) { const h = s[k]; if (!h) continue; const [x, y] = q(sx, sy);
    if (h.elbow) { const p = new Path2D(); p.moveTo(x, y); p.quadraticCurveTo(h.elbow[0], h.elbow[1] - 30, h.elbow[0], h.elbow[1]); p.lineTo(h.x, h.y); line(p, C.tomato, 56); } else arm(x, y, h, h.bend ?? bd);
    hand(h.type || 'open', h.x, h.y, h.r || 0, h.s || 1, h.flip || 1); }
}
// ---- props
const CHIPS = [[-38, -30, 15], [22, -44, 13], [44, 8, 15], [-8, 6, 16], [-48, 22, 12], [14, 46, 14]];
function cookie(x, y, s = 1, o = {}) {
  g.save(); g.globalAlpha *= o.alpha ?? 1;
  at(x, y, o.r || 0, s, () => {
    const p = new Path2D(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.2832, r = 94 + 2.6 * Math.sin(a * 9) + 1.8 * Math.sin(a * 14 + 1); p[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } p.closePath();
    let clip = null; if (o.bite) { clip = new Path2D(); clip.rect(-200, -200, 400, 400); const b = new Path2D(); for (const [bx, by] of [[70, -72], [94, -30], [36, -96]].slice(0, o.bite)) b.addPath(ell(bx, by, 38)); clip.addPath(b); }
    const lay = new OffscreenCanvas(300, 300), old = g; g = lay.getContext('2d'); g.translate(150, 150);
    fill(p, C.cookie, { rim: o.ghost ? 9 : 7, shadow: false }); for (const [cx, cy, r] of CHIPS) fill(ell(cx, cy, r, r * .86), C.chip, { blur: 3, sy: 2 });
    if (o.bite) { g.globalCompositeOperation = 'destination-out'; for (const [bx, by] of [[78, -76], [100, -26], [34, -104]].slice(0, o.bite)) g.fill(ell(bx, by, 40)); g.globalCompositeOperation = 'source-over'; }
    if (o.face) { g.globalAlpha = o.face; fill(ell(-24, -12, 15, 20), C.white, { shadow: false }); fill(ell(24, -12, 15, 20), C.white, { shadow: false }); fill(ell(-24, -8, 7), C.navy, { shadow: false }); fill(ell(24, -8, 7), C.navy, { shadow: false }); fill(ell(0, 30, 13, 18), C.navy, { shadow: false }); }
    g = old; g.save(); sh(true, 12, 4, 9, .35); g.drawImage(lay, -150, -150); g.restore();
  }); g.restore();
}
function plate(x, y) { fill(ell(x, y, 330, 78), C.teal, { rim: 8 }); fill(ell(x, y - 6, 240, 48), '#7DB4BB', { shadow: false }); }
function lamp(x, y) { line(P(`M${x} ${y}L${x} ${y + 210}`), C.navy, 14); fill(ell(x, y + 215, 62, 18), C.navy, { rim: 8 }); fill(P(`M${x - 48} ${y - 90}L${x + 48} ${y - 90}L${x + 88} ${y + 40}L${x - 88} ${y + 40}Z`), C.mustard, { rim: 9 }); }
function plant(x, y) { for (const [a, l] of [[-.75, 120], [-.3, 165], [.15, 175], [.6, 130]]) at(x, y, a, 1, () => fill(P(`M0 0C-46 ${-l * .4} -30 ${-l * .85} 0 ${-l}C30 ${-l * .85} 46 ${-l * .4} 0 0Z`), a > 0 ? '#5B8C5A' : '#6FA36B', { rim: 6 })); fill(P(`M${x - 62} ${y - 14}L${x + 62} ${y - 14}L${x + 44} ${y + 96}L${x - 44} ${y + 96}Z`), C.teal, { rim: 8 }); }
function mug(x, y) { line(P(`M${x + 44} ${y - 28}C${x + 108} ${y - 34} ${x + 100} ${y + 40} ${x + 42} ${y + 34}`), C.navy, 20, { rim: 7 }); fill(P(`M${x - 58} ${y - 66}L${x + 58} ${y - 66}L${x + 50} ${y + 66}Q${x} ${y + 80} ${x - 50} ${y + 66}Z`), C.navy, { rim: 8 }); fill(ell(x, y - 64, 54, 14), '#7A4A2C', { shadow: false }); }
function clock(x, y, t) { fill(ell(x, y, 92), C.navy, { rim: 9 }); fill(ell(x, y, 72), C.white, { shadow: false }); line(P(`M${x} ${y}L${x + 34} ${y - 22}`), C.navy, 9, { shadow: false }); at(x, y, Math.floor(t * 2) * .105, 1, () => line(P('M0 8L0 -54'), C.tomato, 6, { shadow: false })); }
function eyeball(x, y, r, lx, ly, lid = 0) { fill(ell(x, y, r), C.white, { rim: 9 }); g.save(); g.clip(ell(x, y, r)); fill(ell(x + lx * r * .36, y + ly * r * .36, r * .6), C.navy, { shadow: false }); fill(ell(x + lx * r * .36 + r * .18, y + ly * r * .36 - r * .22, r * .2), C.white, { shadow: false }); g.restore(); }
function photo(x, y, r, s, dx = 0, o = {}) { at(x, y, r, s, () => { g.save(); g.globalAlpha *= o.alpha ?? 1; fill(torn(300, 330, 9, 3), C.paper, { blur: 16 }); g.save(); g.beginPath(); g.rect(-126, -140, 252, 232); g.clip(); g.fillStyle = tex(o.bg || C.teal); g.fillRect(-126, -140, 252, 232); cookie(dx, -22, .82); g.restore(); g.restore(); }); }
/* the brain at its desk: a small prop character, silent */
function brain(x, y, s, o = {}) { at(x, y, o.r || 0, s, () => {
  const p = P('M-20 -112C-72 -132 -112 -96 -112 -62C-158 -48 -160 14 -122 34C-120 80 -66 96 -34 76C-10 100 40 98 56 74C104 88 140 44 122 10C156 -24 128 -76 92 -76C78 -122 14 -134 -20 -112Z');
  fill(p, '#F39A8C', { rim: 11 });
  for (const d of ['M-20 -110C-2 -84 -26 -66 -8 -42', 'M-110 -60C-84 -66 -72 -44 -84 -28', 'M90 -74C68 -62 78 -40 98 -40', 'M-120 34C-96 40 -84 24 -92 8', 'M56 72C48 52 66 42 84 50']) line(P(d), '#C9604F', 8, { shadow: false });
  const lx = o.lookX || 0, ly = o.lookY || 0;
  for (const ex of [-38, 38]) { fill(ell(ex, -6, 32), C.white, { blur: 3, sy: 2 }); fill(ell(ex + lx * 12, -6 + ly * 12, 13), C.navy, { shadow: false }); g.save(); g.lineWidth = 8; g.strokeStyle = C.navy; g.stroke(ell(ex, -6, 35)); g.restore(); if (o.lid) { g.save(); g.clip(ell(ex, -6, 31)); g.fillStyle = tex('#E5806F'); g.fillRect(ex - 34, -40, 68, 66 * o.lid); g.restore(); } }
  line(P('M-4 -8L4 -8'), C.navy, 8, { shadow: false });
  const m = o.mouth || 'smile';
  if (m === 'o') fill(ell(0, 48, 11, 13), C.navy, { shadow: false }); else line(P(m === 'smile' ? 'M-20 42Q0 60 20 42' : m === 'smirk' ? 'M-14 50Q8 54 22 38' : 'M-20 52Q0 38 20 52'), C.navy, 8, { shadow: false });
  if (o.arms) for (const [sx, h] of [[-104, o.arms[0]], [108, o.arms[1]]]) { line(P(`M${sx} 26Q${(sx + h[0]) / 2} ${Math.max(26, h[1]) + 24} ${h[0]} ${h[1]}`), '#F39A8C', 22); fill(ell(h[0], h[1], 20), '#F39A8C', { blur: 4 }); }
}); }
// ---- text
function font(px, w = 900) { g.font = `${w} ${px}px Nunito`; }
function wrap(text, maxw) { const L = []; let c = ''; for (const w of text.split(' ')) { const q = (c + ' ' + w).trim(); if (g.measureText(q).width <= maxw || !c) c = q; else { L.push(c); c = w; } } L.push(c); return L; }
function label(text, t, t0, t1, x = 48, y = 300, seed = 3, bg = C.mustard, fg = C.navy) {
  if (t < t0 || t > t1 + .15) return; const s = back((t - t0) / .3) * (1 - ramp(t, t1, .15)); if (s < .02) return;
  g.save(); g.font = '62px Alfa'; const w = g.measureText(text).width + 76; at(x + w / 2, y, seed % 2 ? -.05 : .045, s, () => { fill(torn(w, 116, seed), bg, { blur: 12 }); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 5); }); g.restore();
}
function headline(text, a, y = 262) { if (a < .02) return; g.save(); font(112); const w = g.measureText(text).width + 100; at(W / 2, y, -.026, a, () => { fill(torn(w, 164, 41, 8), C.paper, { blur: 18 }); g.fillStyle = C.navy; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 8); }); g.restore(); }
function captions(t) {
  const c = TL.captions.find(c => t >= c.start - .05 && t < c.end - .05); if (!c) return;
  g.save(); font(c.answer ? 78 : 72, c.answer ? 900 : 800); const L = wrap(c.text, 880), lh = 88, h = lh * L.length + 56, a = out((t - c.start + .05) / .16);
  at(W / 2, 1520 - h / 2 + 26 * (1 - a), 0, 1, () => { fill(torn(1010, h, c.text.length, 6), C.paper, { blur: 12 }); g.fillStyle = c.answer ? '#D9401F' : C.navy; g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((s, i) => g.fillText(s, 0, (i - (L.length - 1) / 2) * lh + 4)); }); g.restore();
}
function cam(z, cx, cy, f, r = 0) { g.save(); g.translate(W / 2, H / 2); g.rotate(r); g.scale(z, z); g.translate(-cx, -cy); f(); g.restore(); }
function doubled(amt, f) { if (amt > .02) { g.save(); g.globalAlpha *= .55; g.translate(62 * amt, -14 * amt); f(); g.restore(); } f(); }
function play(scenes, t) {               // each scene slides up over the last like a sheet of paper
  let i = 0; while (i + 1 < scenes.length && t >= scenes[i + 1].t) i++;
  const p = i ? out((t - scenes[i].t) / .32) : 1;
  g.save(); g.fillStyle = C.cream; g.fillRect(0, 0, W, H);
  if (p < 1) { scenes[i - 1].draw(t); g.save(); g.translate(0, H * (1 - p)); g.save(); sh(true, 40, 0, -14, .5); g.fillStyle = C.cream; g.fillRect(0, 0, W, H); g.restore(); g.beginPath(); g.rect(0, 0, W, H); g.clip(); }
  scenes[i].draw(t); if (p < 1) g.restore(); g.restore(); captions(t);
}
