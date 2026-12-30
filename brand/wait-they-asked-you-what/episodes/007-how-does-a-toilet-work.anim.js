// Episode 007: "Building a Toilet From a Hole in the Floor". Drawn by tools/wtayw/puppet/render.js with rig.js.
const on2 = t => Math.floor(t * 15 + 1e-6) / 15;
const FLOOR = 900, K = .56, HX = 330, LEVEL = 1068, WATER = '#6DB4CC', FOAM = '#D8F0F2', STINK = '#93B84A', SOIL = '#A87850', DARK = '#4A342A';
const blink = t => { const q = t % 3.3; return q > 3.12 ? 1 : 0; };
const poly = pts => { const p = new Path2D(); pts.forEach((q, i) => p[i ? 'lineTo' : 'moveTo'](q[0], q[1])); return p; };
const box = (x, y, w, h, r = 8) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const soft = pts => { const p = new Path2D(); p.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], e = i === pts.length - 2 ? b : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; p.quadraticCurveTo(...a, ...e); } if (pts.length === 2) p.lineTo(...pts[1]); return p; };
// ---- pipes as evenly spaced points, so things can travel along them
function samples(parts) { const o = []; for (const s of parts) { if (s.arc) { const [x, y, r, a, b] = s.arc; for (let i = 0; i <= 24; i++) { const q = lerp(a, b, i / 24); o.push([x + Math.cos(q) * r, y + Math.sin(q) * r]); } } else { const [x, y, u, v] = s.l; for (let i = 0; i <= 12; i++) o.push([lerp(x, u, i / 12), lerp(y, v, i / 12)]); } }
  const L = [0]; for (let i = 1; i < o.length; i++) L.push(L[i - 1] + Math.hypot(o[i][0] - o[i - 1][0], o[i][1] - o[i - 1][1])); const N = 160, r = []; let j = 0; for (let i = 0; i <= N; i++) { const d = L[L.length - 1] * i / N; while (j < L.length - 2 && L[j + 1] < d) j++; const f = (d - L[j]) / (L[j + 1] - L[j] || 1); r.push([lerp(o[j][0], o[j + 1][0], f), lerp(o[j][1], o[j + 1][1], f)]); } return r; }
const PI = Math.PI;
const BEND = samples([{ l: [HX, FLOOR, HX, 1120] }, { arc: [420, 1120, 90, PI, 0] }, { l: [510, 1120, 510, 1110] }, { arc: [600, 1110, 90, PI, 2 * PI] }, { l: [690, 1110, 690, 1640] }]);
const STRAIGHT = samples([{ l: [HX, FLOOR, HX, 1640] }]);
const TRAP = samples([{ l: [470, 1000, 470, 1070] }, { arc: [405, 1070, 65, 0, PI] }, { l: [340, 1070, 340, 1010] }, { arc: [275, 1010, 65, 0, -PI] }, { l: [210, 1010, 210, 1640] }]);
const mixPts = (a, b, k) => a.map((p, i) => [lerp(p[0], b[i][0], k), lerp(p[1], b[i][1], k)]);
const along = (pts, u) => { const f = cl(u) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)); return [lerp(pts[i][0], pts[i + 1][0], f - i), lerp(pts[i][1], pts[i + 1][1], f - i)]; };
const sect = (pts, u, v) => { const o = []; const n = 14; for (let i = 0; i <= n; i++) o.push(along(pts, lerp(u, v, i / n))); return o; };
/* draw things clipped to a dark hollow. hollow(g): fills the shape; inside(): draws on top of it */
function hollow(shape, inside) { const Q = 1.5, c = new OffscreenCanvas(1080 * Q, 2000 * Q), old = g; g = c.getContext('2d'); g.scale(Q, Q); shape(); g.globalCompositeOperation = 'source-atop'; inside(); g = old; g.drawImage(c, 0, 0, 1080, 2000); }
/* the smell: a green ribbon with a face at its last point */
function smell(pts, o = {}) {
  const s = o.s || 1, h = pts[pts.length - 1]; line(soft(pts), STINK, 66 * s, { rim: 8 * s });
  at(h[0], h[1], o.r || 0, s, () => {
    g.save(); g.scale(1 + .3 * (o.squash || 0), 1 - .3 * (o.squash || 0));
    fill(P('M-70 26C-92 -8 -66 -52 -34 -52C-22 -82 34 -82 44 -50C82 -46 92 0 66 26C54 60 -46 62 -70 26Z'), STINK, { rim: 9 });
    const lx = (o.lx || 0) * 8, ly = (o.ly || 0) * 8;
    for (const [e, lid] of [[-25, o.lidL || 0], [25, o.lidR ?? (o.lidL || 0)]]) { fill(ell(e, -14, 21, 23), C.white, { shadow: false }); fill(ell(e + lx, -12 + ly, 10), C.navy, { shadow: false }); if (lid > .05) { g.save(); g.clip(ell(e, -14, 23, 25)); g.fillStyle = tex('#7A9C38'); g.fillRect(e - 26, -40, 52, 52 * lid); g.restore(); } }
    line(P('M-48 -46L-14 -38M48 -46L14 -38'), C.navy, 7, { shadow: false });
    line(P(o.mouth === 'sad' ? 'M-18 32Q0 18 18 32' : 'M-26 20Q0 46 28 18'), C.navy, 8, { shadow: false }); if (o.mouth === 'big') fill(P('M-26 18Q0 60 28 16Z'), C.navy, { shadow: false });
    g.restore();
  });
}
function paper(x, y, r, s = 1) { at(x, y, r, s, () => { fill(P('M-40 -26Q-10 -36 14 -26T44 -28L40 26Q12 16 -10 27T-42 24Z'), C.white, { rim: 4, blur: 6, sy: 4 }); line(P('M-8 -26L-10 24'), '#D9C7A8', 3, { shadow: false, dash: [6, 6] }); }); }
// ---- the bathroom
function wall(fl) {
  g.fillStyle = tex(C.cream); g.fillRect(-900, -900, 2900, 3000); const y0 = fl - 330; g.fillStyle = tex('#C9E0DC'); g.fillRect(-900, y0, 2900, 340);
  g.fillStyle = 'rgba(255,255,255,.55)'; for (let x = -890; x < 1990; x += 110) g.fillRect(x, y0, 6, 340); for (let y = y0 + 104; y < fl; y += 110) g.fillRect(-900, y, 2900, 6);
  fill(box(-900, y0 - 14, 2900, 24, 4), C.teal, { blur: 6, sy: 4 });
}
function ground(fl, hole) {
  g.fillStyle = tex(SOIL); g.fillRect(-900, fl, 2900, 1700); for (let i = 0; i < 46; i++) { const x = -300 + rnd(i) * 1700, y = fl + 90 + rnd(i + 70) * 900; fill(ell(x, y, 10 + rnd(i + 9) * 16, 8 + rnd(i + 9) * 9, rnd(i) * 3), i % 2 ? '#94663F' : '#BB8D62', { shadow: false, edge: false }); }
  for (const [x, w] of hole ? [[-900, 900 + HX - 62], [HX + 62, 1700]] : [[-900, 2900]]) fill(box(x, fl, w, 38, 4), C.wood, { rim: 5, blur: 10 });
}
function mas(mx, k, m, fy = FLOOR + 6) {
  const my = fy - 125 * k, loc = h => h && ({ ...h, x: (h.x - mx) / k, y: (h.y - my) / k, s: h.s || 1.15 }); const s = { x: 0, y: 0, ...m, L: loc(m.L), R: loc(m.R) }, tilt = m.tilt || 0;
  const w = f => () => { g.save(); if (tilt) { g.translate(mx, my - 150); g.rotate(tilt); g.translate(-mx, 150 - my); } at(mx, my + (m.jump || 0), 0, k, f); g.restore(); }; const b = w(() => mascotBody(s)), a = w(() => mascotArms(s)); b.arms = a; return b;
}
const rest = (mx, side = 1, k = K, fl = FLOOR) => ({ type: 'open', x: mx + side * 325 * k, y: fl - 120 * k, r: side * .9, flip: side, bend: side * -30 });
const both = m => { m(); m.arms(); };
const waves = (y, t, x0 = -900, x1 = 2000, amp = 10) => { const p = new Path2D(); p.moveTo(x0, 2600); for (let x = x0; x <= x1; x += 30) p.lineTo(x, y + amp * Math.sin(x * .021 + t * 5)); p.lineTo(x1, 2600); p.closePath(); return p; };
/* everything under the floor. o: bend 0..1, level (water), rush 0..1 (flush), paperU (place along the pipe), paperXY, trickle, stink {pts,...} */
function under(t, o) {
  const pts = mixPts(STRAIGHT, BEND, o.bend ?? 1), path = poly([...pts, [pts[160][0], 2200]]), rush = o.rush || 0; g.save(); g.beginPath(); g.rect(-900, FLOOR - 4, 2900, 2000); g.clip();
  line(path, C.teal, 134, { rim: 9 });
  hollow(() => { g.lineJoin = 'round'; g.lineWidth = 102; g.strokeStyle = tex(DARK); g.stroke(path); }, () => {
    if (o.stink) smell(o.stink.pts, o.stink);
    const lv = o.level ?? LEVEL; if (lv < 1200) { g.save(); g.beginPath(); g.rect(0, 0, 600, 1700); g.clip(); fill(waves(lv - 110 * rush, t, 200, 620, 5 + 6 * rush), WATER, { shadow: false }); g.restore(); }
    if (o.trickle) { const q = sect(BEND, .5, .5 + .5 * o.trickle).map(([x, y], i) => { const a = Math.atan2(y - 1110, x - 600); return y < 1110 ? [600 + Math.cos(a) * 50, 1110 + Math.sin(a) * 50] : [650, y]; }); line(poly(q), WATER, 15, { shadow: false }); }
    if (rush > .02) { const e = Math.min(1, rush * 1.6); g.lineCap = 'butt'; g.lineWidth = 102; g.strokeStyle = tex(WATER); g.stroke(poly([...sect(BEND, 0, e), ...(e > .97 ? [[690, 2200]] : [])])); for (let i = 0; i < 9; i++) { const u = ((t * 1.1 + i / 9) % 1) * e; line(poly(sect(BEND, u, Math.min(e, u + .07))), FOAM, 12 + i % 3 * 6, { shadow: false }); } }
    if (o.paperU != null) { const [x, y] = along(BEND, o.paperU); paper(x, y, o.paperR || 0); }
  });
  g.restore();
}
function above(f) { g.save(); g.beginPath(); g.rect(-900, -900, 2900, 900 + FLOOR + 4); g.clip(); f(); g.restore(); }
function hand2(m, L, R) { return { ...m, L, R }; }
const idle = t => ({ tail: .08 * Math.sin(t * 5) });
const creep = (t, top) => { const o = []; for (let i = 0; i <= 5; i++) { const y = lerp(2050, top, i / 5); o.push([HX + 16 * Math.sin(i * 1.7 + t * 5) * (i < 5 ? 1 : .3), y]); } return o; };
// ---- 01
function hole(t0) {
  const t = on2(t0), w = cue('01', 1), reach = ramp(t, w, .5), pat = Math.sin(t * 7);
  const hx = lerp(470, 588, reach) + 10 * pat, hy = lerp(560, 600, reach) + 12 * Math.sin(t * 5), pts = [[HX, 2050], [HX + 14 * Math.sin(t * 5), 1250], [HX, 940], [HX - 60 + 14 * Math.sin(t * 6), 790], [HX + 30, 670 + 10 * pat], [hx - 90, hy + 20], [hx, hy]];
  const m = mas(790, K, { lean: .13 + .05 * reach + .02 * Math.sin(t * 11), tail: .3 + .1 * Math.sin(t * 9), eyes: { lookX: -.95, lookY: -.1, wide: 1 - reach * .6, lidL: .25 * reach, lidR: .25 * reach }, brow: -.6 - .4 * reach, mouth: 'wavy', L: { type: 'open', x: lerp(655, 690, reach), y: lerp(760, 790, reach), r: -.5, bend: 50 }, R: { type: 'open', x: 1000, y: 560 + 10 * pat, r: .5, bend: -50 } });
  cam(1.04 + .05 * ramp(t0, 0, 4), 545, 940, () => { wall(FLOOR); ground(FLOOR, 1); under(t, { bend: 0, level: 9999, stink: { pts } }); m(); above(() => smell(pts, { lx: 1, ly: .1, mouth: 'big', r: .06 * pat })); m.arms(); });
  headline('IT STINKS!', 1 - ramp(t0, cue('02') - .35, .2), 270);
}
// ---- 02
function lidScene(t0) {
  const t = on2(t0), a = cue('02'), b = cue('02', 1), c = cue('02', 2), drop = ramp(t, a + .15, .3, x => cl(x) ** 2), sit = ramp(t, a + .45, .35), up = ramp(t, c - .15, .35), op = ramp(t, c + .35, .15, out), burst = ramp(t, c + .45, .4, out), bump = t > a + .7 && op < .1 ? Math.abs(Math.sin(t * 6)) : 0;
  const mx = lerp(lerp(790, HX, sit), 800, up), jy = -170 * Math.sin(PI * sit) * (sit < 1) - 130 * Math.sin(PI * up) * (up < 1), fy = lerp(FLOOR + 6, lerp(FLOOR - 30, FLOOR + 6, up), sit);
  const top = burst > 0 ? 0 : 990 - 26 * bump, pts = burst > 0 ? [[HX, 2050], [HX + 10, 1250], [HX, 940], [HX - 40, lerp(930, 790, burst)], [HX + 20, lerp(920, 640, burst)], [HX + 60 * burst, lerp(920, 510, burst) + 10 * Math.sin(t * 9)]] : creep(t, top);
  const m = mas(mx, K, { ...idle(t), jump: jy - 7 * bump * (sit >= 1 && up <= 0), lean: .16 * burst, eyes: { lookX: up > .5 ? -.95 : sit < 1 ? -.8 : .2, lookY: burst > .2 ? -.5 : up > .5 ? .5 : sit < 1 ? .8 : t > b ? .9 : -.1, wide: burst, lidL: t < b && sit > .9 ? .35 : blink(t), lidR: t < b && sit > .9 ? .35 : blink(t) }, brow: burst > .2 ? 1 : t > b && up < .5 ? -.7 : .6, mouth: burst > .2 ? 'big' : t > b ? 'flat' : 'smile',
    L: up > .8 ? { type: 'fist', x: lerp(470, 432, op), y: lerp(870, 690, op), r: -.4, bend: 40 } : rest(mx, -1, K, fy), R: burst > .2 ? { type: 'open', x: 1010, y: 560, r: .5, bend: -50 } : rest(mx, 1, K, fy) });
  const lid = () => at(HX - 110, lerp(-200, FLOOR - 12, drop) - 6 * bump * (up > 0), 0, 1, () => { g.translate(op * 60, 0); g.rotate(-1.0 * op); at(110, 0, 0, 1, () => { fill(box(-130, -18, 260, 34, 10), '#C58A4B', { rim: 7 }); line(P('M-26 -22Q0 -58 26 -22'), C.navy, 13); }); });
  cam(1.08, 545, 940, () => { wall(FLOOR); ground(FLOOR, 1); under(t, { bend: 0, level: 9999, stink: { pts, lx: burst ? 1 : 0, ly: -1, mouth: burst ? 'big' : 'sad', squash: bump > .8 ? .6 : 0 } }); lid(); if (burst > 0) above(() => smell(pts, { lx: 1, mouth: 'big' })); both(m); });
  label('A lid', t0, a + .4, b + .5, 48, 300, 3); label('Oh no.', t0, c + .5, cue('03') - .25, 48, 300, 4, C.navy, C.paper);
}
// ---- 03: the bend
function bendScene(t0) {
  const t = on2(t0), a = cue('03'), b = cue('03', 1), c = cue('03', 2), k = ramp(t, a + .2, 1.1), lv = lerp(1290, LEVEL, ramp(t, b + .1, .9)), pour = pulse(t, b, b + .85, .12), go = ramp(t, c - .1, .45), bonk = Math.max(0, Math.sin((t - c - .3) * 7)) * (t > c + .3), ok = t > c + .5;
  const end = [lerp(690, 655, go), lerp(1420, 1046, go) + 10 * bonk], pts = t < b ? creep(t, 1420) : [[690, 2050], [690 + 6 * Math.sin(t * 6), 1300], [690, lerp(1500, 1120, go)], end];
  const pull = Math.sin(t * 14) * 8 * (k > 0 && k < 1), mx = 800, m = mas(mx, K, { ...idle(t), lean: k < 1 ? .1 * Math.sin(k * PI) + .05 : 0, squash: k < 1 ? .3 : 0, eyes: { lookX: -.8, lookY: .9, lidL: ok ? .3 : 0, lidR: ok ? .3 : 0 }, brow: k < 1 ? -.8 : .7, mouth: k < 1 ? 'wavy' : ok ? 'smile' : 'o', L: pour > .05 || (t > b - .3 && t < c) ? { type: 'fist', x: 470, y: 640, r: -.5, bend: 40 } : { type: 'fist', x: lerp(560, 600, k) + pull, y: lerp(870, 840, k), r: -.6, bend: 30 }, R: k < 1 ? { type: 'fist', x: 690 + pull, y: 870, r: -.3, bend: 120 } : ok ? { type: 'fist', x: 960, y: 830, r: 0, bend: -90 } : rest(mx) });
  cam(1.08 + .12 * ramp(t0, c - .2, .5), 545, 940 + 60 * ramp(t0, c - .2, .5), () => { wall(FLOOR); ground(FLOOR, 1); under(t, { bend: k + .06 * Math.sin(k * PI) * Math.sin(t * 14), level: lv, stink: { pts, s: .74, lx: -1, ly: -.2, mouth: go > .8 ? 'sad' : 'smile', squash: bonk * .8 } });
    m(); if (t > b - .3 && t < c) { jug(430, 640, -1.1 * ramp(t, b - .15, .2)); if (pour > .05) line(P(`M${HX + 8} 660Q${HX} 700 ${HX} ${lerp(700, lv, pour)}`), WATER, 26, { shadow: false }); } m.arms();
    if (k > 0 && k < 1) for (const [x, y, r] of [[120, 1130, -.3], [900, 1130, .3]]) at(x, y, r, 1, () => line(P('M-20 -30Q0 0 -20 30M14 -40Q40 0 14 40'), C.paper, 10)); });
  label('A bend', t0, a + .6, b, 48, 300, 5); label('Smell blocked!', t0, c + .35, cue('04') - .25, 48, 300, 4);
}
function jug(x, y, r) { at(x, y, r, 1, () => { line(P('M52 -30C110 -34 104 40 50 34'), C.navy, 16, { rim: 6 }); fill(P('M-62 -66L58 -66L50 66L-50 66Z'), C.navy, { rim: 8 }); fill(ell(-2, -64, 56, 12), WATER, { shadow: false }); }); }
function bucket(x, y, r = 0, s = 1, full = 1) { at(x, y, r, s, () => { line(P('M-92 -88C-80 -190 80 -190 92 -88'), C.navy, 11); fill(P('M-100 -90L100 -90L74 90L-74 90Z'), C.mustard, { rim: 9 }); fill(ell(0, -90, 98, 20), full ? WATER : '#C98912', { shadow: false }); fill(P('M-94 -46L94 -46L90 -18L-90 -18Z'), '#D9921A', { shadow: false, edge: false }); }); }
const hold = (t, s = .74) => ({ pts: [[690, 2050], [690 + 6 * Math.sin(t * 6), 1300], [690, 1120], [655, 1046 + 6 * Math.sin(t * 4)]], s, lx: -1, ly: -.2, mouth: 'sad' });
// ---- 04: the paper is stuck
function stuck(t0) {
  const t = on2(t0), a = cue('04'), b = cue('04', 1), c = cue('04', 2), f = ramp(t, a + .05, .55, x => cl(x)), dry = t > c + .7, tilt = ramp(t, b + .1, .3) * (1 - ramp(t, c + .5, .3)), pour = pulse(t, b + .3, c + .5, .15), poke = pulse(t, a + .8, b, .15);
  const px = HX + 60 * Math.sin(f * 9) * (1 - f), py = lerp(500, LEVEL - 12, f) + 5 * Math.sin(t * 4) + 8 * poke * Math.sin(t * 16);
  const m = mas(800, K, { ...idle(t), lean: -.06, eyes: { lookX: -.85, lookY: .8, lidL: dry ? .4 : blink(t), lidR: dry ? .4 : blink(t) }, brow: dry ? -.9 : t < b ? -.4 : .6, mouth: dry ? 'flat' : t < b ? 'wavy' : 'o', L: t < b - .3 ? { type: 'open', x: 610, y: 860, r: -1.3, bend: 40 } : { type: 'fist', x: 470, y: 690, r: -.3, bend: 40 }, R: dry ? { type: 'fist', x: 960, y: 830, r: 0, bend: -90 } : rest(800) });
  cam(1.14, 545, 965, () => { wall(FLOOR); ground(FLOOR, 1); under(t, { level: LEVEL, trickle: ramp(t, c - .1, .5) * (1 - ramp(t, c + 1.1, .4)), stink: hold(t), paperU: null }); paper(px, py, .5 * Math.sin(f * 8) * (1 - f) + .08 * Math.sin(t * 3), .95);
    m(); if (t > b - .3) { at(430, 690, -1.2 * tilt, 1, () => { line(P('M34 -14C74 -18 70 28 32 24'), C.teal, 11, { rim: 5 }); fill(P('M-42 -40L40 -40Q38 40 0 42Q-38 40 -42 -40Z'), C.teal, { rim: 7 }); }); if (pour > .05) line(P(`M${HX + 50} 706Q${HX + 24} 730 ${HX + 24} ${LEVEL - 6}`), WATER, 13, { shadow: false }); } m.arms(); });
  label('Stuck!', t0, a + .6, b + .1, 48, 300, 3); label('Still stuck', t0, c + .6, cue('05') - .2, 48, 300, 4);
}
// ---- 05: the whole bucket
function whoosh(t0) {
  const t = on2(t0), a = cue('05'), b = cue('05', 1), c = cue('05', 2), lift = ramp(t, a + .1, .6), wob = Math.sin(t * 12) * lift * (t < b), tip = ramp(t, b - .15, .2), rush = pulse(t, b + .05, c + 1.5, .2), go = ramp(t, b + .35, 1.5, x => cl(x) ** 1.4), done = t > c + 1.5, pour = pulse(t, b, c + 1.1, .12);
  const mx = 760, bx = lerp(480, 560, lift) - 60 * tip, by = lerp(800, 330, lift) + 30 * tip, st = rush > .1 ? { pts: [[690, 1900], [690, lerp(1300, 2130, ramp(t, b + .3, .4))], [690, lerp(1200, 2120, ramp(t, b + .3, .4))]], s: .74, mouth: 'sad', ly: -1 } : hold(t);
  const m = mas(mx, K, { ...idle(t), lean: .05 * wob - .08 * tip, squash: lift < 1 ? .4 * Math.sin(lift * PI) : 0, jump: done ? -40 * Math.abs(Math.sin(t * 9)) : 0, eyes: { lookX: -.8, lookY: t < b ? -.9 : .8, wide: rush }, brow: t < b ? -.7 : 1, mouth: t < b ? 'wavy' : 'big', L: done ? { type: 'fist', x: 580, y: 560, r: 0 } : { type: 'fist', x: bx + 62 - 20 * tip, y: by + 78 - 10 * tip, r: .2, bend: 40 }, R: done ? { type: 'fist', x: 960, y: 560, r: 0, bend: -60 } : { type: 'open', x: 985 + 12 * wob, y: 600 + 14 * wob, r: .5, bend: -60 } });
  const shake = rush > .5 ? 5 * Math.sin(t * 50) : 0; cam(1.1 + .06 * rush, 545, 950 + shake, () => { wall(FLOOR); ground(FLOOR, 1); under(t, { level: lerp(LEVEL, LEVEL, 1), rush, stink: st, paperU: go > 0 ? lerp(.2, 1, go) : null, paperR: go * 9 }); if (go <= 0) paper(HX, LEVEL - 12 + 5 * Math.sin(t * 4), .08, .95);
    m(); if (pour > .05) { line(P(`M${bx - 80} ${by - 10}C${HX + 10} ${by + 20} ${HX} ${by + 200} ${HX} ${lerp(by + 200, 1000, pour)}`), WATER, 92, { rim: 6 }); for (let i = 0; i < 4; i++) { const u = (t * 2 + i / 4) % 1; line(P(`M${HX - 26 + i * 17} ${by + 220 + 260 * u}l0 60`), FOAM, 11, { shadow: false }); } for (let i = 0; i < 6; i++) { const u = (t * 2.4 + i / 6) % 1, w = (i - 2.5) * 46; fill(ell(HX + w * (1 + u), FLOOR - 30 - 90 * Math.sin(u * PI), 11 * (1 - u) + 3), WATER, { blur: 3, sy: 2 }); } }
    if (!done) bucket(bx, by, -1.75 * tip + .06 * wob, .95, tip < .5); m.arms(); });
  label('All at once!', t0, b, c + 1.2, 590, 225, 4);
}
// ---- the bucket on the wall, cut open. water 0..1, plug 0..1 (lifted), tap flow, ball
const TB = { x: 330, top: 330, bot: 580, w: 130 };
const surface = w => lerp(TB.bot - 12, TB.top + 34, w);
function wallBucket(t, o) {
  const y = surface(o.water ?? 0); if (o.pipe) { line(P(`M${HX} ${TB.bot + 20}L${HX} ${FLOOR + 4}`), C.teal, 66, { rim: 7 }); line(P(`M${HX} ${TB.bot + 26}L${HX} ${FLOOR + 4}`), DARK, 44, { shadow: false }); if (o.fall > .05) line(P(`M${HX} ${TB.bot + 20}L${HX} ${lerp(TB.bot + 20, FLOOR + 4, o.fall)}`), WATER, 40, { shadow: false }); }
  const sh_ = P(`M${TB.x - TB.w} ${TB.top}L${TB.x + TB.w} ${TB.top}L${TB.x + 104} ${TB.bot}L${TB.x - 104} ${TB.bot}Z`); fill(sh_, C.mustard, { rim: 12 }); const inn = P(`M${TB.x - TB.w + 16} ${TB.top - 2}L${TB.x + TB.w - 16} ${TB.top - 2}L${TB.x + 90} ${TB.bot - 16}L${TB.x - 90} ${TB.bot - 16}Z`); fill(inn, '#8A5A1A', { shadow: false });
  g.save(); g.clip(inn); if ((o.water ?? 0) > .01) fill(waves(y, t, 150, 520, 4), WATER, { shadow: false }); g.restore();
  if (o.plugIn) { const py = lerp(TB.bot - 22, TB.bot - 90, o.plug || 0) - 300 * (1 - o.plugIn); line(P(`M${HX} ${py - 10}L${HX} ${TB.top - 30}L${TB.x + 190} ${TB.top - 30}L${TB.x + 190} ${TB.top + 60 + 90 * (o.plug || 0)}`), C.navy, 8, { shadow: false }); fill(P(`M${HX - 34} ${py - 14}L${HX + 34} ${py - 14}L${HX + 24} ${py + 22}L${HX - 24} ${py + 22}Z`), C.tomato, { rim: 5 }); fill(ell(TB.x + 190, TB.top + 82 + 90 * (o.plug || 0), 24), C.tomato, { rim: 7 }); }
  if (o.tap) { line(P('M-120 270L190 270Q236 270 236 312'), '#8FA3AD', 34, { rim: 7 }); fill(box(80, 216, 62, 30, 8), '#8FA3AD', { rim: 6 }); line(P('M111 246L111 262'), '#8FA3AD', 14, { shadow: false }); if (o.flow > .03) line(P(`M236 328L236 ${Math.max(334, y + 6)}`), WATER, 20 * o.flow, { shadow: false }); }
  if (o.ball) { const bx = 400, by = (o.water ?? 0) > .01 ? y - 16 : TB.bot - 60, q = o.ball; at(0, -260 * (1 - q), 0, 1, () => { line(P(`M236 318L${bx} ${by}`), C.navy, 11, { shadow: false }); fill(ell(bx, by, 40), C.teal, { rim: 7 }); fill(ell(bx - 12, by - 14, 11, 7, -.5), '#B8DDE2', { shadow: false, edge: false }); }); }
}
const topRoom = (z, f) => cam(z, 545, 900, f);
// ---- 06
function hang(t0) {
  const t = on2(t0), a = cue('06'), b = cue('06', 1), c = cue('06', 2), d = cue('06', 3), fly = ramp(t, b + .1, .45), plug = ramp(t, c + .15, .3, back), pull = pulse(t, d + .3, d + 1.3, .12), rush = pulse(t, d + .55, d + 1.4, .15), tired = t < b, step = tired ? Math.sin(t * 8) : 0, mx = tired ? lerp(980, 760, ramp(t, a - .1, 1.6)) : 790, water = plug < .5 ? 0 : lerp(.85, .05, ramp(t, d + .4, .7)) * ramp(t, c + .3, .3);
  const m = mas(mx, K, { tail: tired ? .5 : .08 * Math.sin(t * 6), lean: tired ? .06 * step : 0, squash: tired ? .7 : pull * .5, jump: tired ? -10 * Math.abs(step) : 0, eyes: { lookX: -.8, lookY: tired ? .5 : -.7, lidL: tired ? .5 : 0, lidR: tired ? .5 : 0 }, brow: tired ? -.9 : 1, mouth: tired ? 'wavy' : pull > .3 ? 'big' : 'smile', L: tired ? { type: 'fist', x: mx - 200, y: 690 + 8 * step, r: 0 } : { type: 'fist', x: lerp(560, 540, plug), y: t < d ? lerp(720, 480, fly) : 425 + 90 * pull, r: -.2, bend: 50 }, R: tired ? { type: 'fist', x: mx + 185, y: 690 - 8 * step, r: 0 } : rest(mx) });
  topRoom(1.06, () => { wall(FLOOR); ground(FLOOR, 1); under(t, { rush, stink: rush > .1 ? { pts: [[690, 2140], [690, 2130], [690, 2120]], s: .74 } : hold(t) });
    if (tired) for (const s of [-1, 1]) if (s < 0) {} if (fly > .99) wallBucket(t, { water, plugIn: cl(plug) || .001, plug: pull, pipe: 1, fall: rush });
    m(); if (tired) { bucket(mx - 200, 800 + 8 * step, .05 * step, .68); bucket(mx + 185, 800 - 8 * step, -.05 * step, .68); for (let i = 0; i < 3; i++) { const u = (t * 1.2 + i / 3) % 1; fill(P(`M${mx + 80 + i * 30} ${430 - 60 * u}q-12 22 0 28q12 -6 0 -28`), WATER, { blur: 2, sy: 1 }); } } else if (fly <= .99) bucket(lerp(560, 330, fly), lerp(800, 455, fly) - 120 * Math.sin(fly * PI), -.5 * Math.sin(fly * PI), lerp(.68, 1.3, fly), 0); m.arms(); });
  label('Again?', t0, a + .5, b - .1, 48, 300, 6, C.navy, C.paper); label('A plug', t0, c + .2, d, 610, 270, 3); label('Pull!', t0, d + .2, d + 1.4, 610, 270, 4);
}
// ---- 07: the flood
function flood(t0) {
  const t = on2(t0), a = cue('07'), b = cue('07', 1), proud = t < b, w = lerp(.35, 1.06, ramp(t, a, b + .5 - a, x => cl(x))), over = ramp(t, b + .4, .3), F = lerp(FLOOR + 20, 690, ramp(t, b + .6, 1.9)), fl = F < FLOOR - 40 ? 1 : 0, aft = cl((FLOOR - 40 - F) / 120), mx = 790 + 60 * Math.sin(t * 1.8) * aft;
  const m = mas(mx, K, { ...idle(t), jump: aft * (F - 760) + 12 * Math.sin(t * 5) * aft, tilt: .16 * Math.sin(t * 2.6) * aft, eyes: { lookX: proud ? 0 : -.9, lookY: proud ? -.1 : -.6, lidL: proud ? .45 : 0, lidR: proud ? .45 : 0, wide: proud ? 0 : 1 }, brow: proud ? .6 : 1, mouth: proud ? 'smile' : 'big', L: proud ? { type: 'fist', x: 640, y: 800, r: .3, bend: 90 } : { type: 'open', x: mx - 190, y: 480 + 20 * Math.sin(t * 13) + aft * (F - 760), r: -.4 }, R: proud ? { type: 'fist', x: 945, y: 800, r: -.3, bend: -90 } : { type: 'open', x: mx + 190, y: 480 - 20 * Math.sin(t * 13) + aft * (F - 760), r: .4, bend: -60 } });
  topRoom(1.06, () => { wall(FLOOR); ground(FLOOR, 1); under(t, { stink: hold(t) }); wallBucket(t, { water: Math.min(1.06, w), plugIn: 1, pipe: 1, tap: 1, flow: 1 }); if (over > .02) for (const s of [-1, 1]) line(P(`M${330 + s * 118} 328Q${330 + s * 152} 330 ${330 + s * 154} 400L${330 + s * 154} ${lerp(400, F + 20, over)}`), WATER, 34, { rim: 4 }); both(m);
    if (F < FLOOR + 10) { g.save(); g.beginPath(); g.rect(-900, -900, 2900, 900 + FLOOR); g.clip(); g.globalAlpha = .82; fill(waves(F, t), WATER, { sy: -4 }); g.globalAlpha = 1; for (let i = 0; i < 5; i++) line(P(`M${(i * 260 + t * 60) % 1300 - 100} ${F + 50 + i % 3 * 40}q30 -14 60 0t60 0`), FOAM, 8, { shadow: false }); g.restore(); if (fl) duck(560 + 40 * Math.sin(t * 1.3), F - 8 + 8 * Math.sin(t * 4), .08 * Math.sin(t * 4)); } });
  label('Uh-oh.', t0, b + .5, cue('08') - .25, 610, 270, 6, C.navy, C.paper);
}
function duck(x, y, r) { at(x, y, r, .8, () => { fill(P('M-70 0C-84 -40 -40 -44 -12 -34C-22 -86 48 -98 58 -52C62 -30 50 -20 52 -6C52 34 -58 38 -70 0Z'), '#FFD34F', { rim: 7 }); fill(P('M54 -58L92 -48L56 -38Z'), '#F08A24', { shadow: false }); fill(ell(28, -60, 7), C.navy, { shadow: false }); }); }
// ---- 08: the ball
function ballScene(t0) {
  const t = on2(t0), a = cue('08'), b = cue('08', 1), c = cue('08', 2), drop = ramp(t, a + .3, .35, back), F = lerp(690, FLOOR + 40, ramp(t, a + .5, 2.2)), aft = cl((FLOOR - 40 - F) / 120), w = lerp(.22, .86, ramp(t, b, c + .5 - b, x => cl(x))), shut = ramp(t, c + .45, .12), mx = 790, happy = t > c + .6;
  const m = mas(mx, K, { ...idle(t), jump: aft * (F - 760) - (happy ? 16 * Math.abs(Math.sin(t * 8)) : 0), eyes: { lookX: -.9, lookY: lerp(-.3, -.8, w), lidL: blink(t), lidR: blink(t) }, brow: .8, mouth: happy ? 'big' : 'o', L: t < b ? { type: 'open', x: 500, y: lerp(430, 480, drop), r: -.8, bend: 40 } : { type: 'point', x: 580, y: 500, r: -1.1, bend: 40 }, R: happy ? { type: 'fist', x: 975, y: 560, r: 0, bend: -60 } : rest(mx) });
  const z = ramp(t0, b - .2, .5); cam(1.06 + .3 * z, 545 - 60 * z, 900 - 200 * z, () => { wall(FLOOR); ground(FLOOR, 1); under(t, { stink: hold(t) }); wallBucket(t, { water: t < b ? .22 : w, plugIn: 1, pipe: 1, tap: 1, flow: 1 - shut, ball: cl(drop) || .001 }); m();
    if (F < FLOOR) { g.save(); g.beginPath(); g.rect(-900, -900, 2900, 900 + FLOOR); g.clip(); g.globalAlpha = .82; fill(waves(F, t), WATER, { sy: -4 }); g.restore(); duck(560, F - 8, .08 * Math.sin(t * 4)); }
    if (t > b && !happy) { const y = surface(w) - 90; line(P(`M400 ${y + 6}L400 ${y - 44}M380 ${y - 24}L400 ${y - 46}L420 ${y - 24}`), C.tomato, 11, { rim: 5 }); } m.arms(); if (shut > .1 && t < c + 1.2) for (let i = 0; i < 6; i++) { const q = i * 1.05; line(P(`M${236 + Math.cos(q) * 60} ${315 + Math.sin(q) * 60}l${Math.cos(q) * 28} ${Math.sin(q) * 28}`), C.mustard, 10); } });
  label('A float', t0, a + .4, b, 610, 270, 5); label('Tap off!', t0, c + .5, cue('09') - .25, 610, 270, 4);
}
// ---- the finished toilet, side on. cut 0..1: how far it is opened up
const TF = 1230, TLV = 983;
const PORC = P('M70 700L330 700L336 790L664 790C672 960 604 1040 556 1084L556 1232L150 1232L150 1010C150 900 70 880 70 770Z'), POCKET = P('M344 812L640 812C636 940 566 1000 508 1070L432 1070C432 1010 350 950 344 812Z');
function toilet(t, o) {
  const cut = o.cut ?? 1, lv = o.level ?? TLV, rush = o.rush || 0; line(poly([...TRAP.slice(-60), [210, 2200]]), C.teal, 104, { rim: 7 }); ground(TF, 0);
  g.save(); g.beginPath(); g.rect(-900, TF + 2, 2900, 900); g.clip(); line(poly([...TRAP, [210, 2200]]), C.teal, 104, { rim: 7, shadow: false }); g.restore();
  fill(box(64, 380, 270, 316, 22), C.white, { rim: 10 }); fill(box(48, 352, 302, 44, 14), '#EFE0C6', { rim: 7 }); fill(box(284, 440, 74, 22, 11), '#8FA3AD', { rim: 5 });
  fill(PORC, C.white, { rim: 10 });
  if (cut > .02) { g.save(); g.globalAlpha = cut; hollow(() => { g.lineJoin = 'round'; g.lineWidth = 76; g.strokeStyle = tex(DARK); g.stroke(poly([...TRAP, [210, 2200]])); g.fillStyle = tex('#E4D3B6'); g.fill(POCKET); g.save(); g.clip(POCKET); g.fillStyle = 'rgba(74,52,42,.25)'; g.fillRect(300, 1010, 400, 100); g.restore(); }, () => {
    if (o.stink) smell(o.stink.pts, o.stink);
    g.save(); g.beginPath(); g.rect(275, 0, 900, 1700); g.clip(); if (lv < 1160) fill(waves(lv - 50 * rush, t, 270, 720, 4 + 8 * rush), o.fresh ? '#83CBDD' : WATER, { shadow: false }); g.restore();
    if (rush > .02) { const e = Math.min(1, rush * 1.5); g.lineWidth = 76; g.lineCap = 'butt'; g.strokeStyle = tex(WATER); g.stroke(poly([...sect(TRAP, 0, e), ...(e > .97 ? [[210, 2200]] : [])])); for (let i = 0; i < 7; i++) { const u = ((t * 1.2 + i / 7) % 1) * e; line(poly(sect(TRAP, u, Math.min(e, u + .06))), FOAM, 10 + i % 3 * 5, { shadow: false }); } for (const s of [365, 620]) line(P(`M${s} 815Q${s} 900 ${lerp(s, 480, .5)} 980`), WATER, 24, { shadow: false }); }
  }); g.restore(); }
  at(500, 776, 0, 1, () => { g.translate(0, -(o.seatUp || 0)); fill(box(-176, -20, 352, 34, 17), C.teal, { rim: 8 }); }); if (o.lid !== false) at(338, 760 - (o.seatUp || 0), -.12, 1, () => fill(box(-18, -300, 34, 300, 16), '#4B8590', { rim: 7 }));
}
const lurk = (t, sq = 0) => ({ pts: [[210, 2050], [210 + 5 * Math.sin(t * 5), 1300], [210, 1060], [236, 984 + 5 * Math.sin(t * 4)]], s: .56, lx: 1, ly: .1, mouth: 'sad', squash: sq });
const M9 = 870;
// ---- 09: the reveal
function seat(t0) {
  const t = on2(t0), a = cue('09'), b = cue('09', 1), r = cue('09', 2), n = cue('09', 3), h = cue('09', 4), f = cue('09', 5), up = 520 * (1 - ramp(t, a + .25, .35, x => cl(x) ** 2));
  if (t0 > b + .15 && t0 < n - .15) {                                    // looking straight down into the bowl
    const p = ramp(t, b + .15, .3, back), look = ramp(t, r, .4); g.fillStyle = tex('#C9E0DC'); g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 12; i++) { g.fillRect(i * 160 - 20, 0, 7, H); g.fillRect(0, i * 160 + 30, W, 7); }
    cam(lerp(1.25, 1, p) + .16 * ramp(t0, r, 1.8), 540, 820, () => { g.save(); g.translate(0, -110); fill(ell(540, 900, 372, 452), C.teal, { rim: 14, blur: 30 }); fill(ell(540, 905, 288, 366), C.white, { blur: 10 }); fill(ell(540, 930, 226, 292), '#EADBC0', { shadow: false }); const q = 1 + .03 * Math.sin(t * 5); fill(ell(540, 960, 138 * q, 116 * q), WATER, { rim: 6, shadow: false });
      g.save(); g.clip(ell(540, 960, 132, 110)); g.globalAlpha = .55; at(540, 985 + 4 * Math.sin(t * 5), 0, .3, () => mascotBody({ x: 0, y: 260, eyes: { wide: 1, lookY: .2 }, brow: 1, mouth: 'o' })); g.restore(); line(P('M446 916Q474 880 516 870'), FOAM, 11, { shadow: false });
      if (look > .05) for (let i = 0; i < 10; i++) { const q = i * .628 + t * .6, R = 180 + 10 * Math.sin(t * 8 + i); line(P(`M${540 + Math.cos(q) * R} ${960 + Math.sin(q) * R * .88}l${Math.cos(q) * 34 * look} ${Math.sin(q) * 34 * look}`), C.mustard, 13); } g.restore(); });
    label('This puddle', t0, r + .1, n - .2, 600, 300, 5); return;
  }
  const cut = t0 < b + .3 ? 0 : ramp(t, n - .1, .4), z = t0 < n - .2 ? 0 : ramp(t0, n - .1, .8), zo = ramp(t0, f - .2, .5), rush = pulse(t, f + .15, f + 1.15, .15), sq = Math.max(0, Math.sin((t - h) * 7)) * (t > h && t < f);
  const m = mas(M9, K, { ...idle(t), lean: z > 0 ? -.08 : 0, jump: t > a + .6 && t < b + .3 ? -26 * Math.abs(Math.sin(t * 9)) : 0, eyes: { lookX: -.95, lookY: z > 0 ? .9 : lerp(-.6, .4, ramp(t, a + .25, .35)), wide: z }, brow: 1, mouth: t < n ? 'big' : 'o', L: up > 5 ? { type: 'fist', x: 690, y: 770 - up * .55, r: -.5, bend: 40 } : zo > .5 ? { type: 'point', x: 640, y: 700, r: -1.6, bend: 40 } : { type: 'open', x: 700, y: 760, r: -.8, bend: 40 }, R: { type: 'open', x: 1045, y: 1130, r: .8, bend: -30 } }, TF + 6);
  const zz = z * (1 - zo * .65); cam(1.03 + .75 * zz, 545 - 170 * zz, 900 + 120 * zz, () => { wall(TF); toilet(t, { cut, seatUp: up, rush, fresh: t > f + .9, stink: rush > .1 ? { pts: [[210, 2140], [210, 2130], [210, 2120]], s: .56 } : lurk(t, sq) }); both(m); });
  label('Smell stopper', t0, h + .05, f - .2, 520, 300, 4); label('Fresh water', t0, f + .7, cue('10') - .3, 600, 300, 5);
}
function suitcase(x, y, r = 0) { at(x, y, r, 1, () => { line(P('M-26 -54L-26 -82L26 -82L26 -54'), C.navy, 12); fill(box(-74, -56, 148, 112, 14), C.mustard, { rim: 8 }); for (const s of [-44, 32]) fill(box(s, -56, 14, 112, 2), '#C98912', { shadow: false }); }); }
// ---- 10: it dries out
function dry(t0) {
  const t = on2(t0), a = cue('10'), b = cue('10', 1), c = cue('10', 2), walk = ramp(t, a + .35, 1.3, x => cl(x)), mx = M9 + 620 * walk, st = Math.sin(t * 13) * (walk < 1), lv = lerp(TLV, 1150, ramp(t, a + .9, c - a - .6)), wake = ramp(t, b + .6, .25), go = ramp(t, c, 1.3), z = ramp(t0, a + 1.2, .6) * (1 - ramp(t0, c + .5, .6));
  const u = lerp(.42, 0, cl(go * 1.6)), tip = go > .625 ? [lerp(480, 560, (go - .625) / .375), lerp(1000, 600, (go - .625) / .375) + 10 * Math.sin(t * 6)] : along(TRAP, u), pts = go <= 0 ? lurk(t).pts : [[210, 2050], ...sect(TRAP, .62, u), ...(go > .625 ? [[480, lerp(1000, 800, (go - .625) / .375)], [lerp(480, 440, (go - .625) / .375), lerp(1000, 700, (go - .625) / .375)]] : []), tip], opt = { pts, s: lerp(.56, .8, cl((go - .6) * 2.5)), lx: 1, lidL: go > 0 ? 0 : 1, lidR: 1 - wake, mouth: 'smile' };
  const m = mas(mx, K, { jump: -12 * Math.abs(st), lean: .05 * st, tail: .1 * st, eyes: { lookX: .9 }, brow: .7, mouth: 'smile', L: { type: 'fist', x: mx - 120, y: 1040, r: 0, bend: 70 }, R: { type: 'open', x: mx + 170, y: 830 + 20 * st, r: .4, bend: -50 } }, TF + 6);
  cam(1.03 + .62 * z, 545 - 140 * z, 900 + 110 * z, () => { wall(TF); if (z < .9 || walk >= 1) at(850, 500, 0, 1, () => { fill(ell(0, 0, 92), C.navy, { rim: 9 }); fill(ell(0, 0, 72), C.white, { shadow: false }); at(0, 0, t * 9, 1, () => line(P('M0 6L0 -52'), C.navy, 8, { shadow: false })); at(0, 0, t * 1.4, 1, () => line(P('M0 6L0 -36'), C.navy, 11, { shadow: false })); });
    toilet(t, { level: lv, stink: opt }); if (go > .625) { g.save(); g.beginPath(); g.rect(-900, -900, 2900, 1680); g.clip(); smell(pts, opt); g.restore(); } if (walk < 1) { m(); suitcase(mx - 120, 1130, .08 * st); m.arms(); } });
  label('Gone dry', t0, b + .3, c, 600, 300, 3); label('Hello again', t0, c + .9, cue('11') - .3, 560, 300, 6, C.navy, C.paper);
}
// ---- 11: back to the first frame
function home(t0) {
  const t = on2(t0), a = cue('11'), w = cue('11', 1), walk = ramp(t, a - .1, .8), st = Math.sin(t * 13) * (walk < 1), k = ramp(t, w + .45, .3), mx = lerp(1400, M9, walk) + 10 * k, hx = lerp(545, 700, k) + 8 * Math.sin(t * 7), hy = lerp(600, 860, k) + 10 * Math.sin(t * 5);
  const pts = [[210, 2050], ...sect(TRAP, .62, 0), [480, 820], [430, 690], [lerp(470, 560, k), lerp(610, 600, k)], [lerp(500, 690, k), lerp(600, 680, k)], [hx, hy]], o = { pts, s: .85, lx: 1, ly: .1, mouth: 'big' };
  const m = mas(mx, K, { jump: -12 * Math.abs(st), lean: .15 * k, tail: .1 * st + .35 * k, eyes: { lookX: -.9, lookY: -.1, wide: k }, brow: k > .4 ? -1 : .8, mouth: k > .4 ? 'wavy' : 'smile', L: k > .3 ? { type: 'open', x: mx - 105, y: 1110, r: -.5, bend: 50 } : { type: 'open', x: mx - 190, y: 800 + 24 * Math.sin(t * 12), r: -.3 }, R: { type: 'fist', x: (mx + 130), y: 1060, r: 0, bend: -40 } }, TF + 6);
  cam(1.05, 545, 900, () => { wall(TF); toilet(t, { level: 1165, stink: o }); m(); g.save(); g.beginPath(); g.rect(-900, -900, 2900, 1680); g.rect(676, 700, 900, 500); g.clip(); smell(pts, o); g.restore(); suitcase((mx + 130), 1150, .08 * st); m.arms(); });
  headline('IT STINKS!', back((t0 - w - .55) / .3) * (t0 > w + .55), 270);
}
function frame(t) {
  play([hole, lidScene, bendScene, stuck, whoosh, hang, flood, ballScene, seat, dry, home].map((draw, i) => ({ t: i ? cue(String(i + 1).padStart(2, '0')) - .22 : 0, draw })), t);
}
