// Episode 006: "Trying to Drop Toast the Right Way Up". Drawn by tools/wtayw/puppet/render.js with rig.js.
const on2 = t => Math.floor(t * 15 + 1e-6) / 15;
const FLOOR = 1240, TOP = 780, EDGE = 430, TALL = -600, K = .56;
const blink = t => { const q = t % 3.3; return q > 3.12 ? 1 : 0; };
const BREAD = [[-96, 78], [-96, -28], [-108, -46], [-104, -78], [-72, -96], [0, -100], [72, -96], [104, -78], [108, -46], [96, -28], [96, 78], [84, 92], [-84, 92]];
const poly = pts => { const p = new Path2D(); pts.forEach((q, i) => p[i ? 'lineTo' : 'moveTo'](q[0], q[1])); p.closePath(); return p; };
const smooth = pts => { const p = new Path2D(), n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; const s = mid(pts[n - 1], pts[0]); p.moveTo(...s); for (let i = 0; i < n; i++) { const m = mid(pts[i], pts[(i + 1) % n]); p.quadraticCurveTo(pts[i][0], pts[i][1], ...m); } p.closePath(); return p; };
const ROUND = BREAD.flatMap((b, i, B) => { const n = B.length, a = B[(i + n - 1) % n], c = B[(i + 1) % n], m = q => [(b[0] + q[0]) / 2, (b[1] + q[1]) / 2], u = m(a), v = m(c); return [0, .25, .5, .75].map(k => [0, 1].map(d => (1 - k) ** 2 * u[d] + 2 * k * (1 - k) * b[d] + k * k * v[d])); });
const SLICE = smooth(BREAD), BUTTER = smooth([[-66, 58], [-76, 0], [-62, -54], [-10, -70], [56, -62], [74, -20], [62, 30], [74, 60], [20, 66], [-20, 50]]);
/* a slice of toast in the air, seen slightly from above. th: how far it has turned (radians). up: what is on its top face */
function toast(x, y, th, s = 1, up = 'butter', o = {}) {
  const c = Math.cos(th), n = Math.sin(th), sp = o.tilt ?? .46, cp = Math.sqrt(1 - sp * sp), h = 17;
  const U = [c, n * cp], V = [-.16 * (1 - sp) / .54, sp], N = [n * h, -c * cp * h], face = k => ROUND.map(([u, v]) => [u * U[0] + v * V[0] + k * N[0], u * U[1] + v * V[1] + k * N[1]]);
  at(x, y, 0, s, () => {
    const a = face(1), b = face(-1), side = new Path2D(); side.addPath(poly(a)); side.addPath(poly(b)); for (let i = 0; i < a.length; i++) { const j = (i + 1) % a.length; side.addPath(poly([a[i], a[j], b[j], b[i]])); }
    g.save(); sh(true, 12, 4, 10, .35); g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = tex(C.paper); g.stroke(side); g.restore();
    g.fillStyle = tex('#A5682F'); g.fill(poly(a)); g.fill(poly(b)); for (let i = 0; i < a.length; i++) { const j = (i + 1) % a.length; g.fill(poly([a[i], a[j], b[j], b[i]])); }
    const top = c > 0, k = top ? 1 : -1; if (Math.abs(U[0] * V[1] - U[1] * V[0]) < .02) return;
    g.save(); g.transform(U[0], U[1], V[0], V[1], k * N[0], k * N[1]); g.scale(.91, .91);
    fill(SLICE, top ? '#EBC283' : '#D79B55', { shadow: false });
    if (top && up === 'butter') { fill(BUTTER, '#FFD34F', { shadow: false }); fill(ell(-28, -26, 20, 10, -.4), '#FFF0B0', { shadow: false, edge: false }); }
    if (top && up === 'B') letterB(o.ink ?? 1);
    if (!top) for (let i = 0; i < 9; i++) fill(ell(-60 + rnd(i) * 120, -60 + rnd(i + 30) * 120, 7), '#B97B3A', { shadow: false, edge: false });
    g.restore();
  });
}
function letterB(ink) { g.save(); g.lineCap = g.lineJoin = 'round'; g.lineWidth = 24; g.strokeStyle = C.navy; g.setLineDash([620 * ink, 2000]); g.stroke(P('M-34 58L-34 -58C52 -66 56 0 -30 0C70 -4 66 66 -34 58')); g.restore(); }
function splat(x, y, p, s = 1) { if (p <= 0) return; const q = back(p * 3.2); fill(ell(x, y + 20, 156 * q * s, 46 * q * s), '#FFD34F', { shadow: false }); for (let i = 0; i < 7; i++) { const a = -2.9 + i * .44, d = 60 + 130 * out(p * 1.6) * (1 + rnd(i) * .3), u = p * 1.6; fill(ell(x + Math.cos(a) * d * s, y + 14 + Math.sin(a) * d * .55 * s + Math.min(1, u) ** 2 * 40, (13 - i % 3 * 3) * s), '#FFD34F', { blur: 3, sy: 2 }); } }
const FL = FLOOR + 18;                                                 // where a slice's middle rests on the floor
/* p 0..1: from just balanced on the edge to the floor, turning `turns` half-turns */
const fall = (p, top = TOP, half = 1, dx = 130) => { p = cl(p); return [EDGE + 6 + dx * p, lerp(top - 22, FL, p ** 1.9), Math.PI * half * (p < .25 ? p * p * 1.6 : lerp(.1, 1, (p - .25) / .75))]; };
function dial(x, y, r, frac, s = 1) { at(x, y, 0, s, () => { fill(ell(0, 0, r), C.paper, { rim: 0, blur: 18 }); fill(ell(0, 0, r * .84), '#F3D9B4', { shadow: false }); if (frac > .005) { const p = new Path2D(); p.moveTo(0, 0); p.arc(0, 0, r * .84, -Math.PI / 2, -Math.PI / 2 + frac * 6.2832); p.closePath(); fill(p, C.mustard, { shadow: false }); } fill(ell(0, 0, r * .46), C.paper, { blur: 5, sy: 2 }); g.fillStyle = C.navy; g.font = `900 ${r * .56}px Nunito`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(frac > .97 ? '1' : frac > .47 ? '½' : '0', 0, 4); const a = -Math.PI / 2 + frac * 6.2832; fill(ell(Math.cos(a) * r * .84, Math.sin(a) * r * .84, r * .13), C.tomato, { blur: 4, sy: 2 }); }); }
// ---- the kitchen
function wall() {
  g.fillStyle = tex(C.cream); g.fillRect(-1600, -2600, 4400, 4200);
  for (let x = -1590; x < 2700; x += 150) { g.fillStyle = 'rgba(239,190,130,.16)'; g.fillRect(x, -2600, 70, 4000); }
}
function floor() {
  g.save(); sh(true, 22, 0, -8, .28); g.fillStyle = tex(C.wood); g.fillRect(-1600, FLOOR - 40, 4400, 2400); g.restore();
  g.fillStyle = tex('#FFF3DF'); g.fillRect(-1600, FLOOR - 62, 4400, 24);
  for (let i = 0, y = FLOOR + 62; y < 3000; y += 90 + 14 * i++) { g.fillStyle = 'rgba(120,70,25,.13)'; g.fillRect(-1600, y, 4400, 5); }
}
const box = (x, y, w, h, r = 8) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
function table(top) { for (const x of [-50, 330]) fill(box(x, top + 20, 44, FLOOR + 30 - top), '#4B8590', { rim: 8 }); fill(box(-120, top, EDGE + 120, 42), C.teal, { rim: 9 }); }
function butterDish(x, y, s, o = {}) { at(x, y, 0, s, () => {                 // sits on y
  const k = o.shy || 0; at((o.shake || 0), -12, 0, 1, () => { g.scale(1 + .1 * k, 1 - .34 * k); fill(box(-72, -92, 144, 92, 16), '#FFD34F', { rim: 8 }); fill(box(-56, -82, 70, 14, 7), '#FFF0B0', { shadow: false, edge: false });
    if (o.face) { for (const e of [-28, 28]) { fill(ell(e, -48, 19, 22), C.white, { shadow: false }); fill(ell(e + (o.lx || 0) * 7, -46 + (o.ly || 0) * 8, 9), C.navy, { shadow: false }); } line(P('M-15 -14Q0 -26 15 -14'), C.navy, 7, { shadow: false }); if (k > .1) fill(P('M62 -96C52 -76 74 -76 62 -96Z'), '#7DB4BB', { shadow: false }); } });
  fill(box(-104, -14, 208, 20, 10), C.paper, { blur: 6, sy: 4 }); }); }
function breadPlate(x, y, n = 2) { fill(ell(x, y - 8, 108, 16), C.paper, { blur: 6, sy: 4 }); for (let i = 0; i < n; i++) toast(x + (i % 2) * 8, y - 26 - i * 26, 0, .8, 'plain', { tilt: .2 }); }
/* mascot at floor position mx, scale k. Hands are given in world coordinates */
function mas(mx, k, m, fy = FLOOR + 34) {
  const my = fy - 125 * k, loc = h => h && ({ ...h, x: (h.x - mx) / k, y: (h.y - my) / k, s: h.s || 1.15 }); const s = { x: 0, y: 0, ...m, L: loc(m.L), R: loc(m.R) };
  return { body: () => at(mx, my + (m.jump || 0), 0, k, () => mascotBody(s)), arms: () => at(mx, my + (m.jump || 0), 0, k, () => mascotArms(s)) };
}
const rest = (mx, k = K, side = 1) => ({ type: 'open', x: mx + side * 330 * k, y: FLOOR - 90 * k, r: side * .9, flip: side > 0 ? 1 : -1, bend: side * -30 });
function room(t, o) {
  wall(); if (o.back) o.back(); if (o.clock !== false) clock(905, 590, t); const m = o.m;
  if (m && o.behind) m.body(); floor(); if (o.mid) o.mid(); if (m && !o.behind) { fill(ell(o.mx, FLOOR + 34, 150, 20), 'rgba(90,50,20,.25)', { shadow: false, edge: false }); m.body(); }
  table(o.top ?? TOP); if (o.on) o.on(); if (o.items !== false) { mug(60, (o.top ?? TOP) - 66); } if (o.over) o.over(); if (m) m.arms(); if (o.front) o.front();
}
const oldSlices = n => { [[655, 1262, .92], [748, 1246, .85]].slice(0, n).forEach(([x, y, s]) => { splat(x, y, 9, s * .9); toast(x, y, Math.PI, s, 'butter'); }); };

function lunge(t, k, sad) {                                            // the first and last pose: diving for the toast
  const x = lerp(850, 800, k);
  return [x, mas(x, K, { lean: lerp(0, -.2, k) + sad * .1, squash: sad * .5, tail: .1 * Math.sin(t * 9) * (1 - sad) - .3 * k + .5 * sad, eyes: { lookX: lerp(-.6, -.95, k), lookY: lerp(.2, .5, k) + sad * .3, wide: k * (1 - sad), lidL: sad * .35, lidR: sad * .35 }, brow: sad > .5 ? -.8 : 1, mouth: sad > .5 ? 'wavy' : k > .3 ? 'big' : 'smile',
    L: { type: 'open', x: lerp(665, 600, k) + sad * 70, y: lerp(1170, 930, k) + sad * 240, r: -1.1, bend: 40 }, R: { type: 'open', x: lerp(1035, 985, k) + sad * 40, y: lerp(1190, 850, k) + sad * 330, r: lerp(.9, .5, k) + sad * .4, bend: lerp(-30, -60, k) } })];
}
const P0 = .3;                                                         // where the toast is in its fall on the first frame
function drop1(t0) {                                                   // 01
  const t = on2(t0), hit = cue('01', 1) + .75, ag = cue('01', 2), p = t < hit ? P0 + (1 - P0) * (t / hit) ** 1.6 : 1, s = ramp(t, ag - .1, .3), [mx, m] = lunge(t, 1, s), q = fall(p), sq = pulse(t0, hit, hit + .12, .06);
  cam(1.12 + .12 * pulse(t0, hit, hit + .5, .15) - .06 * ramp(t0, ag, .3), 555, 1035 + 6 * sq, () => room(t, { m, mx, mid: () => oldSlices(t > ag - .12 ? 2 : 0), on: () => { butterDish(235, TOP, .8); }, front: () => { splat(q[0], q[1], (t - hit) * 1.2); toast(q[0], q[1], q[2], 1); } }));
  headline('NOT AGAIN!', 1 - ramp(t0, cue('02') - .3, .2));
}
function blame(t0) {                                                   // 02
  const t = on2(t0), h = cue('02', 1), in_ = ramp(t, cue('02') + .1, .35), shy = ramp(t, cue('02') + .6, .3), shake = t > h ? 7 * Math.sin(t * 30) : 0, mx = lerp(760, 690, in_);
  const m = mas(mx, .74, { lean: -.13 * in_, tail: .06 * Math.sin(t * 8), eyes: { lookX: -1, lookY: -.05, lidL: .3, lidR: .3 }, brow: -1, mouth: t > h ? 'big' : 'flat', L: { type: 'point', x: 492 + 14 * Math.sin(t * 16) * in_, y: 690, r: -1.45, s: 1.2, bend: 40 }, R: { type: 'fist', x: 880, y: 1020, r: 0, bend: -90 } });
  cam(1.42 + .08 * ramp(t0, cue('02'), 2.6), 450, 860, () => room(t, { m, mx, behind: true, items: false, clock: false, on: () => butterDish(258 - 14 * shy, TOP, 1.5, { face: 1, shy, shake, lx: 1, ly: -.3 }) }));
  const w = back((t0 - h - .1) / .3); if (w > .02) at(500, 455, 0, w, () => { toast(0, 0, .32 + .05 * Math.sin(t * 8), 1.25); line(P('M112 78L112 150M82 122L112 154L142 122'), C.tomato, 18, { rim: 8 }); });
  label('Guilty?', t0, cue('02') + .5, cue('03') - .25, 48, 300, 3);
}
const PILE = [[540, 0, 1], [640, 0, 1], [588, -34, 1], [700, 6, 2], [556, -66, 1], [634, -70, 1]];
function plain(t0) {                                                   // 03
  const t = on2(t0), b = cue('03', 1), d = cue('03', 2), end = cue('04'), ink = ramp(t, b + .1, .8, x => cl(x));
  if (t0 < d - .15) {
    g.fillStyle = tex('#F3D3A6'); g.fillRect(0, 0, W, H); const pop = back((t - cue('03') + .15) / .3);
    toast(540, 820, .04 * Math.sin(t * 2), 3.1 * Math.max(.01, pop), 'B', { tilt: 1, ink });
    const path = [[-34, 58], [-34, -58], [30, -40], [-30, 0], [42, 26], [-34, 58]], u = ink * 5, i = Math.min(4, Math.floor(u)), f = u - i, px = lerp(path[i][0], path[i + 1][0], f), py = lerp(path[i][1], path[i + 1][1], f), hx = 540 + (px - py * .15) * 2.8, hy = 800 + py * 2.8, away = ramp(t, b + 1, .3);
    const X = lerp(1200, hx, ramp(t, b - .25, .3)) + 700 * away, Y = hy; line(P(`M${X + 420} ${Y + 620}Q${X + 260} ${Y + 420} ${X + 92} ${Y + 130}`), C.tomato, 130, { rim: 12 }); line(P(`M${X} ${Y}L${X + 130} ${Y + 100}`), C.navy, 34, { rim: 8 }); hand('fist', X + 112, Y + 120, .5, 1.9);
    label('No butter!', t0, cue('03') + .4, d - .2, 48, 300, 4); return;
  }
  const s0 = d - .1, gap = Math.min(.42, (end - .35 - s0) / 7), m = mas(850, K, { jump: -10 * Math.abs(Math.sin(t * 9)), tail: .12 * Math.sin(t * 9), eyes: { lookX: -.9, lookY: lerp(-.2, .8, (t * 2.4) % 1) }, brow: .7, mouth: 'o', L: { type: 'point', x: 690 + 8 * Math.sin(t * 12), y: 1000, r: -.9, bend: 30 }, R: rest(850) });
  let n = 0; cam(1.1, 555, 1035, () => room(t, { m, mx: 850, on: () => { breadPlate(230, TOP, 3); }, front: () => PILE.forEach(([x, y, h], i) => { const p = (t - s0 - i * gap) / .5; if (p <= 0) return; const q = fall(p, TOP, h, x - EDGE - 6), k = cl(p); if (h === 1 && p >= 1) n++; toast(q[0], q[1] + y * k, q[2] + (rnd(i) - .5) * .12 * k, .92, 'B'); }) }));
  label(`B down: ${n}`, t0, s0 + .5, end - .2, 48, 300, 4);
}
function edge(t0) {                                                    // 04: slow motion at the edge
  const t = on2(t0), lk = cue('04', 1), tip = cue('04', 2), spin = cue('04', 3), slide = ramp(t, cue('04') + .1, tip - cue('04') - .2), th = .5 * ramp(t, tip, spin - tip) ** 1.5, go = cl((t - spin - .1) / 1.15), X = lerp(EDGE - 150, EDGE + 6, slide);
  const m = mas(785, .8, { lean: -.06, tail: .06 * Math.sin(t * 4), eyes: { lookX: -.95, lookY: lerp(-.35, .4, go), wide: .8 * (1 - blink(t)), lidL: blink(t), lidR: blink(t) }, brow: 1, mouth: t > tip ? 'o' : 'flat', L: { type: 'open', x: 610, y: 1130, r: -.7 }, R: { type: 'fist', x: 1010, y: 1100, r: 0, bend: -60 } });
  cam(lerp(1.25, 1.5, ramp(t0, lk - .2, .5)) - .2 * go, lerp(555, 560, ramp(t0, lk - .2, .5)), lerp(900, 850, ramp(t0, lk, .5)) + 70 * go, () => room(t, { m, mx: 785, behind: true, items: false, clock: false, on: () => { if (t < lk) butterDish(150, TOP, .9); }, front: () => {
    if (go <= 0) { const c = Math.cos(th), n = Math.sin(th); toast(X + 40 * th * 2, TOP - 22 + 22 * th, th, 1); } else toast(EDGE + 46 + 80 * go, TOP - 11 + 330 * go ** 1.8, .5 + 2.1 * go, 1);
    if (t > tip - .1) { const s = back((t - tip + .1) / .25) * (1 - ramp(t, spin + .2, .2)); if (s > .02) { fill(ell(EDGE, TOP + 2, 15 * s), C.tomato, { rim: 5 }); at(EDGE + 130, TOP - 128, 0, s, () => { line(P('M-44 -6C0 -20 44 4 52 50'), C.tomato, 15, { rim: 7 }); line(P('M26 34L53 58L72 26'), C.tomato, 15, { rim: 7 }); }); } }
    if (go > 0 && go < 1) { g.save(); g.lineCap = 'round'; const x = EDGE + 46 + 80 * go, y = TOP - 11 + 330 * go ** 1.8; for (const a of [0, 3.14]) { const p = new Path2D(); p.arc(x, y, 150, a + go * 5, a + go * 5 + 1.3); line(p, C.tomato, 13, { rim: 6 }); } g.restore(); } } }));
  label('It tips', t0, tip + .1, spin - .05, 48, 300, 5); label('It spins!', t0, spin + .2, cue('05') + .1, 48, 300, 4);
}
function low(t0) {                                                     // 05
  const t = on2(t0), a = cue('05'), b = cue('05', 1), th = cue('05', 2), fl = cue('05', 3), hit = fl + .1, p = t < b ? 0 : t < hit - .12 ? .9 * cl((t - b) / (th - b + .1)) : lerp(.9, 1, cl((t - hit + .12) / .12)), q = fall(p), s = t > hit ? 1 : 0;
  const m = mas(850, K, { tail: .1 * Math.sin(t * 5), eyes: { lookX: -.9, lookY: lerp(-.3, .8, p), wide: .5 * (1 - s), lidL: s * .4, lidR: s * .4 }, brow: s ? -.6 : .8, mouth: s ? 'flat' : 'o', L: { type: 'open', x: 668, y: 1190, r: -.9 }, R: rest(850) });
  cam(1.1, 555, 1035 + 6 * pulse(t0, hit, hit + .1, .06), () => room(t, { m, mx: 850, clock: false, on: () => butterDish(235, TOP, .8), front: () => {
    const u = back((t - a - .2) / .35) * (1 - ramp(t, b + .1, .2)); if (u > .03) { const x = 545; line(P(`M${x} ${1010 - 200 * u}L${x} ${1010 + 200 * u}M${x - 28} ${1010 - 200 * u + 32}L${x} ${1010 - 200 * u}L${x + 28} ${1010 - 200 * u + 32}M${x - 28} ${1010 + 200 * u - 32}L${x} ${1010 + 200 * u}L${x + 28} ${1010 + 200 * u - 32}`), C.tomato, 16, { rim: 7 }); }
    splat(q[0], q[1], (t - hit) * 1.2); toast(q[0], q[1], q[2], 1); } }));
  dial(850, 425, 140, q[2] / 6.2832, back((t0 - b + .2) / .3) || .001);
  label('Low!', t0, a + .3, b, 48, 300, 4); label('Half a turn', t0, th - .4, cue('06') - .1, 48, 300, 5);
}
function hoop(x, y) { fill(box(x, y - 60, 30, FLOOR - y + 90), C.navy, { rim: 9 }); fill(box(x - 44, y - 250, 40, 290, 6), C.white, { rim: 12 }); line(P(`M${x - 48} ${y}L${x - 230} ${y}`), C.tomato, 24, { rim: 8 }); for (let i = 0; i < 5; i++) line(P(`M${x - 222 + i * 40} ${y + 14}L${x - 200 + i * 29} ${y + 130}M${x - 200 + i * 29} ${y + 14}L${x - 222 + i * 40} ${y + 130}`), C.white, 7, { shadow: false }); }
const tallCam = [.48, 640, 1107];                                       // zoom and centre that show the whole giant table
function giant(t0) {                                                   // 06 and 07
  const t = on2(t0), b = cue('06', 1), n = cue('06', 2), up = cue('07'), but = cue('07', 1), end = cue('08'), grow = ramp(t0, b + .1, 1.1), top = lerp(TOP, TALL, grow), hit = up - .12, p = cl((t - n - .1) / (hit - n - .1)), q = fall(p, TALL, 2, 170), z = lerp(1.1, tallCam[0], grow), yes = pulse(t, hit, but, .15), sad = t > but;
  const hop = sad && t < end - .5 ? Math.abs(Math.sin((t - but) * 5)) : 0, mx = lerp(850, 760, ramp(t, but, .3)) + 90 * (1 - ramp(t, but, .3)) * grow;
  const m = mas(mx, lerp(K, .8, grow), { jump: -120 * hop - 70 * yes * Math.abs(Math.sin(t * 10)), tail: .15 * Math.sin(t * 9), eyes: { lookX: sad ? -.5 : -.6, lookY: p >= 1 && !sad ? .7 : -.95, wide: .6 }, brow: sad ? -.7 : 1, mouth: sad ? 'wavy' : yes > .3 ? 'big' : 'o', L: sad ? { type: 'open', x: mx - 190, y: 640, r: -.2 } : yes > .2 ? { type: 'fist', x: mx - 260, y: 720, r: 0 } : rest(mx, .8, -1), R: sad || yes > .2 ? { type: yes > .2 ? 'fist' : 'open', x: mx + (sad ? 90 : 260), y: 640, r: .2, bend: -60 } : rest(mx, .8) });
  cam(z, lerp(555, tallCam[1], grow), lerp(1035, tallCam[2] - 380, grow), () => room(t, { m, mx, top, items: false, clock: false, back: () => { if (grow > .3) hoop(1330, lerp(1800, TALL, ramp(t, b + .55, .7))); }, on: () => { butterDish(40, top, .9 + .7 * grow); breadPlate(250, top, 2); }, front: () => {
    if (t < n + .1) { if (grow < .02 || grow > .9) toast(EDGE - 40, top - 22, 0, lerp(1, 1.5, grow)); else toast(EDGE - 40, top - 22, 0, lerp(1, 1.5, grow)); } else { if (p >= 1) for (let i = 0; i < 8; i++) { const a = i * .785 + t, r = 230 + 20 * Math.sin(t * 8 + i); if (yes > .1) line(P(`M${q[0] + Math.cos(a) * r} ${q[1] + Math.sin(a) * r * .5}L${q[0] + Math.cos(a) * (r + 46)} ${q[1] + Math.sin(a) * (r + 46) * .5}`), C.mustard, 16); } toast(q[0], q[1], q[2], 1.5); }
    if (sad) { const u = ramp(t, but, .5); line(P(`M560 ${FLOOR - 560}L560 ${lerp(FLOOR - 560, TALL + 120, u)}`), C.tomato, 18, { dash: [46, 40], off: -t * 90, shadow: false }); } } }));
  const ds = back((t0 - n + .2) / .3) * (1 - ramp(t0, but, .2)); if (ds > .02) dial(725, 640, 118, q[2] / 6.2832 * (t < n + .1 ? 0 : 1), ds);
  label('Giant table', t0, b + 1.15, n - .1, 420, 178, 4); label('Full turn!', t0, hit - .05, but - .05, 420, 178, 5); label('Too high!', t0, but + .3, end - .2, 420, 178, 6);
}
function short(t0) {                                                   // 08: the reveal
  const t = on2(t0), a = cue('08'), b = cue('08', 1), r = cue('08', 2), s = cue('08', 3), sink = ramp(t0, a - .05, .7), top = lerp(TALL, TOP, sink + .05 * Math.sin(Math.min(1, sink) * Math.PI)), close = ramp(t0, s - .1, .45), meas = ramp(t, b, .3), off = t > s + .3;
  const HEAD = 868, m = mas(760, .56, { tail: t > s ? .4 : .08 * Math.sin(t * 5), squash: off ? .5 : 0, eyes: { lookX: t < b ? -.8 : off ? 0 : -.7, lookY: t < b ? -.6 : off ? 0 : -.3, wide: t > r && !off ? .7 : 0, lidL: off ? .45 : blink(t), lidR: off ? .45 : blink(t) }, brow: off ? -1 : .8, mouth: off ? 'flat' : t > r ? 'o' : 'smile', L: { type: 'open', x: 575, y: 1185, r: -.9 }, R: meas > .05 ? { type: 'open', x: lerp(945, 860, meas), y: lerp(1190, 838, meas), r: -1.45, bend: -130 } : rest(760) });
  const z = lerp(tallCam[0], 1.12, sink) + .62 * close; cam(z, lerp(tallCam[1], 555, sink) + 175 * close, lerp(tallCam[2] - 380, 1035, sink) - 45 * close, () => room(t, { m, mx: 760, top, clock: false, on: () => { butterDish(235, top, .8); toast(EDGE - 70, top - 22, 0, 1); }, front: () => {
    if (meas > .05) { line(P(`M${EDGE + 20} ${HEAD - 4}L${lerp(EDGE + 20, 900, meas)} ${HEAD - 4}`), C.navy, 9, { dash: [24, 20], shadow: false });
      fill(box(945, lerp(FLOOR + 20, HEAD - 10, meas), 60, FLOOR + 30 - lerp(FLOOR + 20, HEAD - 10, meas)), C.mustard, { rim: 8 }); for (let y = FLOOR; y > lerp(FLOOR + 20, HEAD, meas); y -= 38) line(P(`M947 ${y}L${(y - FLOOR) % 76 ? 966 : 980} ${y}`), C.navy, 6, { shadow: false }); }
    if (t > r && t < s) for (let i = 0; i < 5; i++) { const q = (t * 1.3 + i * .2) % 1; at(EDGE - 160 + i * 45, top - 70 - 90 * q, q * 2, 1 - q, () => fill(P('M0 -20L6 -6L20 0L6 6L0 20L-6 6L-20 0L-6 -6Z'), C.mustard, { blur: 3, sy: 2 })); } } }), -.02 * close);
  label('Low tables', t0, a + .5, r - .35, 48, 300, 4); label('Not cursed', t0, r + .1, s - .1, 48, 300, 5); label('Too short!', t0, s + .15, cue('09') - .3, 48, 300, 6);
}
function shove(t0) {                                                   // 09
  const t = on2(t0), a = cue('09'), g1 = cue('09', 1), fly = cue('09', 2), up = cue('09', 3), fl = cue('09', 4), hit = g1 + 1.1, land = up - .05, p = cl((t - fly) / (land - fly)), wind = ramp(t, a + .3, .4) * (1 - ramp(t, hit - .12, .12)), sm = ramp(t, hit - .12, .12), yes = pulse(t, land, fl + .1, .12), sad = ramp(t, fl + .3, .3);
  const slip = ramp(t, g1 - .1, 1.1), tx = t < hit ? lerp(EDGE - 90, EDGE - 40, slip) : t < fly ? lerp(EDGE - 40, EDGE + 90, ramp(t, hit, fly - hit)) : lerp(EDGE + 90, 830, p), ty = t < fly ? TOP - 22 : lerp(TOP - 22, FL, p ** 2), rot = t < fly ? .02 : .3 * Math.sin(p * Math.PI);
  const mx = 185, m = mas(mx, .95, { lean: -.12 * wind + .16 * sm * (1 - yes) + .05 * sad, squash: sad * .6, tail: .12 * Math.sin(t * 8) + .4 * sad, jump: -40 * yes * Math.abs(Math.sin(t * 9)), eyes: { lookX: .9, lookY: lerp(.3, .85, p), wide: .5 * (1 - sad), lidL: sad * .4, lidR: sad * .4 }, brow: sad > .5 ? -.9 : t < hit ? -.6 : 1, mouth: sad > .5 ? 'wavy' : yes > .2 ? 'big' : t < hit ? 'flat' : 'smile',
    L: yes > .2 ? { type: 'fist', x: -50, y: 470, r: 0 } : { type: 'open', x: 60, y: 750, r: -.5 }, R: yes > .2 ? { type: 'fist', x: 520, y: 520, r: .2, bend: -50 } : { type: 'open', x: lerp(lerp(500, 470, wind), 445, sm) + 55 * sad, y: lerp(lerp(960, 560, wind), 742, sm), r: lerp(.3, 1.2, sm), bend: -80 } }, 1112);
  const zf = ramp(t0, fl - .1, .5); cam(1.08 + .1 * zf, 512 + 45 * zf, 1035 + 20 * zf, () => room(t, { m, mx, behind: true, items: false, mid: () => fill(box(20, 1098, 330, 182, 14), C.navy, { rim: 9 }), front: () => {
    if (t > hit && t < fly + .2) for (let i = 0; i < 4; i++) line(P(`M${tx - 150 - i * 14} ${ty - 30 + i * 20}L${tx - 240 - i * 20} ${ty - 30 + i * 20}`), C.paper, 10); toast(tx, ty, rot, 1);
    if (yes > .1) for (let i = 0; i < 8; i++) { const w = i * .785 + t, r = 150 + 12 * Math.sin(t * 8 + i); line(P(`M${tx + Math.cos(w) * r} ${ty + Math.sin(w) * r * .55}L${tx + Math.cos(w) * (r + 32)} ${ty + Math.sin(w) * (r + 32) * .55}`), C.mustard, 11); }
    if (t > fl) { const f = ramp(t, fl, .5), x = tx + Math.cos(t * 5) * 90 + 300 * (1 - f), y = ty - 95 + Math.sin(t * 8) * 30 - 160 * (1 - f); fill(ell(x - 13, y - 17, 21, 12, -.6 + .5 * Math.sin(t * 60)), C.white, { blur: 2, sy: 1 }); fill(ell(x + 13, y - 17, 21, 12, .6 - .5 * Math.sin(t * 60)), C.white, { blur: 2, sy: 1 }); fill(ell(x, y, 19, 14), C.navy, { blur: 3, sy: 2 }); for (const [dx, dy, r] of [[-120, 26, 13], [128, 34, 16], [90, -30, 10]]) fill(ell(tx + dx, ty + dy, r * f + .1, r * .7 * f + .1), '#A79C8E', { blur: 3, sy: 2 }); } } }));
  label('Shove it!', t0, hit - .7, fly + .3, 560, 300, 4); label('Butter up!', t0, land + .05, fl - .05, 560, 300, 5); label('Oh.', t0, fl + .35, cue('10') - .3, 600, 300, 6, C.navy, C.paper);
}
function again(t0) {                                                   // 10, ending on the first frame
  const t = on2(t0), a = cue('10'), w = cue('10', 1), nud = w + .9, end = TL.total, slip = ramp(t, nud, .3), k = ramp(t, nud + .3, .3), p = t < nud + .3 ? 0 : P0 * cl((t - nud - .3) / Math.max(.3, end - nud - .4)), q = p > 0 ? fall(p) : [lerp(EDGE - 60, EDGE + 6, slip), TOP - 22, 0], proud = pulse(t, a, w + .5, .25);
  let mx, m; if (k > .01) [mx, m] = lunge(t, k, 0); else { mx = 850; m = mas(mx, K, { jump: -14 * Math.abs(Math.sin(t * 7)) * proud, tail: .1 * Math.sin(t * 5), eyes: { lookX: slip > .3 ? -.9 : -.1, lookY: .1, lidL: blink(t + .4), lidR: blink(t + .4), wide: slip }, brow: .8, mouth: slip > .3 ? 'o' : 'smile', L: { type: 'open', x: lerp(668, 540, ramp(t, w + .5, .35)), y: lerp(1185, 765, ramp(t, w + .5, .35)), r: -1.2, bend: 40 }, R: { type: 'open', x: 1035 - 10 * proud, y: lerp(1190, 830, proud), r: .4 + .25 * Math.sin(t * 13) * proud, bend: lerp(-30, -70, proud) } }); }
  cam(1.12, 555, 1035, () => room(t, { m, mx, on: () => butterDish(235, TOP, .8), front: () => toast(q[0], q[1], q[2], 1) }));
  headline('NOT AGAIN!', back((t0 - nud - .35) / .3) * (t0 > nud + .35));
}
function frame(t) {
  play([{ t: 0, draw: drop1 }, { t: cue('02') - .2, draw: blame }, { t: cue('03') - .2, draw: plain }, { t: cue('04') - .2, draw: edge }, { t: cue('05') - .2, draw: low }, { t: cue('06') - .2, draw: giant }, { t: cue('08') - .2, draw: short }, { t: cue('09') - .25, draw: shove }, { t: cue('10') - .3, draw: again }], t);
}
