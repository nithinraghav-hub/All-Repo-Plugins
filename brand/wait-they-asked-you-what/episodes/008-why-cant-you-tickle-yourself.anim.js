// Episode 008: "Why You Can't Tickle Yourself". Drawn by tools/wtayw/puppet/render.js with rig.js.
// A list of short shots (SHOTS, near the end). Most are hard cuts; a few slide up. Nothing holds for more than about 2 s.
const on2 = t => Math.floor(t * 15 + 1e-6) / 15, PI = Math.PI;
const SKIN = '#F8907A', HAND = '#8CC3C6', CUFF = C.navy, METAL = '#8FA3B0', DARKM = '#5C7180', SKULL = '#A93320', PINK = '#F39A8C';
const box = (x, y, w, h, r = 8) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const bg = c => { g.fillStyle = tex(c); g.fillRect(-1200, -1200, 3500, 4400); };
function burst(c1, c2, t, x = 540, y = 760) { bg(c1); g.save(); g.translate(x, y); g.rotate(t * .25); g.fillStyle = tex(c2); for (let i = 0; i < 12; i++) { g.rotate(PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-240, -2000); g.lineTo(240, -2000); g.fill(); } g.restore(); }
function room(fl = 1120) { bg('#F6DDB6'); g.fillStyle = 'rgba(238,74,46,.09)'; for (let x = -900; x < 2000; x += 150) g.fillRect(x, -900, 70, 900 + fl); fill(box(-900, fl, 2900, 1700, 0), C.wood, { sy: -6 }); for (const y of [90, 230, 420]) line(P(`M-900 ${fl + y}L2000 ${fl + y}`), '#C48A46', 6, { shadow: false }); }
function rug(x, y) { fill(ell(x, y, 470, 92), C.teal, { rim: 10 }); fill(ell(x, y, 360, 62), '#7DB4BB', { shadow: false }); }
function lab(fl = 1120) { bg('#CFE3E0'); g.fillStyle = 'rgba(255,255,255,.6)'; for (let x = -880; x < 2000; x += 140) g.fillRect(x, -900, 6, 900 + fl); for (let y = -900; y < fl; y += 140) g.fillRect(-900, y, 2900, 6); fill(box(-900, fl, 2900, 1700, 0), '#7FA6A8', { sy: -6 }); }
// ---- props
/* sole of the foot, toes up. o: curl 0..1 (toes bunch), spread 0..1, wig (wiggle) */
function foot(x, y, r, s, o = {}) { at(x, y, r, s, () => {
  const c = o.curl || 0, sp = o.spread || 0, w = o.wig || 0;
  for (const [i, [tx, ty, a, b]] of [[-88, -222, 62, 78], [2, -262, 41, 54], [72, -248, 36, 48], [126, -212, 32, 42], [166, -160, 28, 37]].entries()) { const k = Math.sin(w * 3 + i * 1.7) * (w ? 12 : 0); fill(ell(tx * (1 + .18 * sp), ty + 42 * c - 22 * sp + k, a, b * (1 - .22 * c), (i - 1.5) * .12 * (1 + 2 * sp)), C.tomato, { rim: 9 }); fill(ell(tx * (1 + .18 * sp), ty + 42 * c - 22 * sp + k - 8, a * .55, b * .5 * (1 - .22 * c), (i - 1.5) * .12), SKIN, { shadow: false }); }
  fill(P('M-140 -118C-164 -20 -104 60 -108 172C-112 266 -54 322 4 322C66 322 108 266 102 172C96 64 176 8 172 -110C166 -206 -124 -222 -140 -118Z'), C.tomato, { rim: 9 });
  fill(ell(14, -88, 122, 64, .06), SKIN, { shadow: false }); fill(ell(-3, 226, 72, 66), SKIN, { shadow: false }); fill(P('M-86 0C-70 60 -74 120 -84 160C-50 130 -48 40 -86 0Z'), '#D63C22', { shadow: false });
}); }
/* feather: quill at the origin, tip straight up at -440. bend curves the tip sideways */
function feather(x, y, r, s, bend = 0) { at(x, y, r, s, () => {
  const cx = u => bend * u * u * 88, yy = u => -120 - 330 * u, wd = u => 66 * Math.sin(PI * (.2 + .8 * u)) ** .75;            // u: 0 base .. 1 tip
  const p = new Path2D(), N = 11, GAP = { 3: -1, 7: -1, 5: 1, 9: 1 }; p.moveTo(cx(0), yy(0) + 30);                              // swept-up barbs, with a few splits
  for (const side of [-1, 1]) { const q = []; for (let i = 0; i <= N; i++) { const u = i / N, w = wd(u) * side; q.push([cx(u) + w * .8, yy(u) + 22], [cx(u + .05) + w * 1.06, yy(u) - 20]); if (GAP[i] === side) q.push([cx(u) + w * .3, yy(u) + 14]); } if (side > 0) q.reverse(); else q.push([cx(1), yy(1) - 34]); for (const v of q) p.lineTo(...v); } p.closePath();
  for (const [dx, dy, a] of [[-34, -84, -.9], [32, -80, .9], [-22, -62, -1.3], [22, -58, 1.3]]) fill(ell(dx, dy, 13, 34, a), C.white, { rim: 6 });      // fluff at the base
  fill(p, C.white, { rim: 5 }); g.save(); g.clip(p); g.fillStyle = tex(C.mustard); g.beginPath(); g.rect(-300, -640, 600, 640 + yy(.62)); g.fill(); g.lineCap = 'round'; g.lineWidth = 5; for (let i = 0; i <= 15; i++) { const u = i / 15; g.strokeStyle = u > .6 ? '#C98912' : '#D8C3A0'; g.beginPath(); for (const d of [-1, 1]) { g.moveTo(cx(u), yy(u) + 34); g.quadraticCurveTo(cx(u) + d * 34, yy(u) + 14, cx(u) + d * 78, yy(u) - 34); } g.stroke(); } g.restore();
  g.save(); g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = C.navy; g.stroke(p); g.restore();
  line(P(`M0 40L0 -120Q${bend * 10} -300 ${bend * 84} -446`), C.navy, 11, { shadow: false });
}); }
/* somebody else's hand. Points up; the arm leaves downwards. type grip | claw | open | walk */
function other(type, x, y, r, s, t = 0, flip = 1, cuff = CUFF) { at(x, y, r, s, () => { g.scale(flip, 1);
  line(P('M0 150L0 420'), HAND, 118, { rim: 10 }); line(P('M0 400L0 1700'), cuff, 190, { rim: 10 }); fill(box(-108, 330, 216, 74, 20), C.mustard, { rim: 8 });
  if (type === 'grip') { line(P('M66 150Q96 40 34 -10'), HAND, 58, { rim: 8 }); fill(ell(0, 95, 104, 112), HAND, { rim: 8 }); for (const [i, q] of [-2, 46, 94, 140].entries()) line(P(`M${-74 + i * 4} ${q}L${44 - i * 4} ${q + 4}`), HAND, 46, { rim: 3 }); line(P('M72 120Q88 40 20 14'), HAND, 50, { rim: 4 }); return; }
  const F = [[-92, 20, -.42], [-34, -12, -.12], [30, -12, .14], [86, 18, .4]];
  for (const [i, [fx, fy, a]] of F.entries()) { let k = type === 'claw' ? .5 + .5 * Math.sin(t * 26 + i * 1.6) : 0, l1 = 92, l2 = 84; if (type === 'walk' && i > 1) k = 2.4; const A = a * 1.25, ax = fx + Math.sin(A) * l1, ay = fy + 20 - Math.cos(A) * l1 * (type === 'walk' && i > 1 ? .5 : 1), B = A + (type === 'walk' ? (i < 2 ? (i ? 1 : -1) * .35 * Math.sin(t * 14) : 2) : type === 'claw' ? -(a > 0 ? 1 : -1) * (.5 + 1.3 * k) : 0); line(P(`M${fx} ${fy + 40}L${ax} ${ay}L${ax + Math.sin(B) * l2} ${ay - Math.cos(B) * l2}`), HAND, 52, { rim: 8 }); }
  line(P('M96 130L172 58'), HAND, 52, { rim: 8 }); fill(ell(0, 96, 122, 112), HAND, { rim: 0, shadow: false });
}); }
/* laughing face: squeezed-shut eyes and a wide open mouth, drawn over the usual ones */
function giggle(s) { g.save(); g.scale(1 + (s.squash || 0) * .06, 1 - (s.squash || 0) * .07); g.translate(-415, -900);
  for (const x of [330, 520]) { fill(ell(x, 484, 82), C.tomato, { shadow: false, edge: false }); line(P(`M${x - 52} 512Q${x} 432 ${x + 52} 512`), C.navy, 19, { shadow: false }); }
  fill(ell(425, 610, 74, 80), C.tomato, { shadow: false, edge: false }); const m = P('M342 575Q425 600 508 575C520 670 480 725 425 725C370 725 330 670 342 575Z'); fill(m, C.navy, { blur: 5, sy: 3 }); g.save(); g.clip(m); fill(ell(425, 722, 62, 46), SKIN, { shadow: false }); fill(box(360, 566, 130, 36, 10), C.white, { shadow: false }); g.restore(); g.restore(); }
/* mascot in screen units: feet line at fy. m.L / m.R are screen points */
function mas(mx, k, m, fy) {
  const my = fy - 125 * k, loc = h => h && ({ ...h, x: (h.x - mx) / k, y: (h.y - my) / k, s: h.s || 1.15 }); const s = { x: 0, y: 0, ...m, L: loc(m.L), R: loc(m.R) }, tilt = m.tilt || 0;
  const w = f => () => { g.save(); if (tilt) { g.translate(mx, my - 150 * k); g.rotate(tilt); g.translate(-mx, 150 * k - my); } at(mx, my + (m.jump || 0), 0, k, f); g.restore(); }; const b = w(() => { mascotBody(s); if (m.laugh) giggle(s); }); b.arms = w(() => mascotArms(s)); return b;
}
const both = m => { m(); m.arms(); };
const LAUGH = t => ({ laugh: 1, eyes: {}, brow: 1, mouth: 'big', tail: .4 * Math.sin(t * 22), squash: .9 * Math.sin(t * 24) });
const BLANK = { eyes: { lidL: .42, lidR: .42, lookY: .1 }, brow: 0, mouth: 'flat' };
/* close-up face: eyes land near (540, 640) */
function face(m, k = 1.45, x = 540, y = 640) { mas(x, k, m, y + 535 * k)(); }
function tears(t, x, y, d = 1) { for (let i = 0; i < 5; i++) { const u = (t * 2.2 + i / 5) % 1, q = d * (60 + 330 * u); at(x + q, y - 150 * u + 420 * u * u, d * (.6 + u), 1 - .4 * u, () => fill(P('M0 -34C16 -8 24 4 24 18C24 34 12 42 0 42C-12 42 -24 34 -24 18C-24 4 -16 -8 0 -34Z'), '#6DB4CC', { rim: 5 })); } }
function haha(t, list) { g.save(); g.font = '900 120px Nunito'; g.textAlign = 'center'; for (const [x, y, r, i] of list) at(x, y + 14 * Math.sin(t * 20 + i), r, 1 + .1 * Math.sin(t * 17 + i * 2), () => { g.lineWidth = 22; g.lineJoin = 'round'; g.strokeStyle = C.paper; g.strokeText('HA', 0, 0); g.fillStyle = C.navy; g.fillText('HA', 0, 0); }); g.restore(); }
// ---- the robot
function knee(x0, y0, x1, y1, l, side = 1) { const dx = x1 - x0, dy = y1 - y0, d = Math.min(Math.hypot(dx, dy), 2 * l - 1), h = Math.sqrt(l * l - d * d / 4), q = Math.hypot(dx, dy) || 1; return [(x0 + x1) / 2 - dy / q * h * side, (y0 + y1) / 2 + dx / q * h * side]; }
function robotArm(x0, y0, x1, y1, l, o = {}) { const s = o.s || 1, [kx, ky] = knee(x0, y0, x1, y1, l, o.side || 1); line(P(`M${x0} ${y0}L${kx} ${ky}`), METAL, 54 * s, { rim: 8 }); line(P(`M${kx} ${ky}L${x1} ${y1}`), METAL, 44 * s, { rim: 8 }); feather(x1, y1, o.fr ?? PI, (o.fs || .7), o.bend || 0); fill(ell(x1, y1, 40 * s), DARKM, { rim: 6 }); for (const [x, y] of [[x0, y0], [kx, ky]]) { fill(ell(x, y, 40 * s), DARKM, { rim: 6 }); fill(ell(x, y, 14 * s), C.mustard, { shadow: false }); } }
function robot(x, y, s, o = {}) { at(x, y, o.r || 0, s, () => {
  line(P('M0 -330L0 -400'), DARKM, 14); fill(ell(0, -412, 24), o.on ? C.tomato : C.mustard, { rim: 6 });
  for (const q of [-70, 70]) { line(P(`M${q} 160L${q} 250`), DARKM, 44, { rim: 6 }); fill(box(q - 60, 236, 120, 46, 18), C.navy, { rim: 6 }); }
  fill(box(-150, -70, 300, 250, 34), METAL, { rim: 10 }); fill(box(-90, 0, 180, 110, 18), C.navy, { shadow: false }); for (let i = 0; i < 3; i++) fill(ell(-52 + i * 52, 55, 17), [C.tomato, C.mustard, '#7FC08A'][i], { shadow: false });
  line(P('M0 -70L0 -110'), DARKM, 60); fill(box(-170, -330, 340, 230, 46), METAL, { rim: 10 }); fill(box(-138, -298, 276, 166, 30), C.navy, { shadow: false });
  const b = o.blink ? .12 : 1, lx = (o.look || 0) * 18, ly = (o.lookY || 0) * 14; for (const q of [-58, 58]) fill(ell(q + lx, -226 + ly, 27, 27 * b), '#9BE3DC', { shadow: false }); line(P(o.mouth === 'sly' ? 'M-34 -168Q10 -156 40 -182' : o.mouth === 'flat' ? 'M-30 -168L30 -168' : 'M-34 -178Q0 -150 34 -178'), '#9BE3DC', 9, { shadow: false });
}); }
/* a lever on a box; a = -1..1. Returns the ball's place */
const ballAt = (x, y, s, a) => [x + Math.sin(a * .55) * 330 * s, y - Math.cos(a * .55) * 330 * s];
function lever(x, y, s, a, name) { const [bx, by] = ballAt(x, y, s, a); fill(box(x - 170 * s, y - 20 * s, 340 * s, 190 * s, 26 * s), C.navy, { rim: 9 }); fill(ell(x, y - 6 * s, 96 * s, 24 * s), '#0F1830', { shadow: false }); line(P(`M${x} ${y}L${bx} ${by}`), METAL, 34 * s, { rim: 6 }); fill(ell(bx, by, 56 * s), C.mustard, { rim: 8 }); if (name) { g.save(); g.font = `${54 * s}px Alfa`; g.fillStyle = C.paper; g.textAlign = 'center'; g.fillText(name, x, y + 112 * s); g.restore(); } return [bx, by]; }
/* a wire with a pulse running along it: u 0..1, or null */
function wire(p0, c, p1, u) { line(P(`M${p0}Q${c} ${p1}`), C.navy, 16, { rim: 5 }); if (u != null && u >= 0 && u <= 1) { const q = i => (1 - u) ** 2 * p0[i] + 2 * u * (1 - u) * c[i] + u * u * p1[i]; fill(ell(q(0), q(1), 30), C.tomato, { rim: 8 }); } }
/* the mascot's right palm, huge */
function palm(x, y, r, s, curl = 0) { at(x, y, r, s, () => {
  line(P('M0 260L0 1300'), C.tomato, 300, { rim: 12 });
  for (const [a, l, fx] of [[-.36, 380, -130], [-.02, 430, 0], [.33, 385, 130]]) { const ex = fx + Math.sin(a) * l, ey = -60 - Math.cos(a) * l * (1 - .3 * curl); line(P(`M${fx} -40Q${fx + Math.sin(a) * l * .6} ${-60 - l * .6} ${ex + curl * -40} ${ey}`), C.tomato, 140, { rim: 12 }); fill(ell(ex + curl * -40, ey, 46, 52, a), SKIN, { shadow: false }); }
  line(P(`M190 170Q330 120 ${372 - 60 * curl} -40`), C.tomato, 132, { rim: 12 }); fill(ell(0, 110, 262, 252), C.tomato, { rim: 0, shadow: false }); fill(ell(0, 110, 192, 176), SKIN, { shadow: false }); for (const d of ['M-150 60Q-20 -20 150 40', 'M-160 140Q-10 70 120 150']) line(P(d), '#D9563F', 10, { shadow: false });
}); }
// ---- inside the head
/* v: 0 off .. 1 full tickle */
function dialName(x, y, s, txt = 'TICKLE') { at(x, y, -.02, s, () => { fill(torn(360, 104, 7), C.mustard, { blur: 10 }); g.font = '66px Alfa'; g.fillStyle = C.navy; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 5); }); }
function gauge(x, y, s, v, shake = 0) { at(x, y, shake, s, () => {
  fill(ell(0, 0, 250), C.navy, { rim: 14 }); fill(ell(0, 0, 214), C.paper, { shadow: false }); const a0 = PI * .75, sw = PI * 1.5;
  for (let i = 0; i < 9; i++) { const p = new Path2D(); p.arc(0, 0, 168, a0 + sw * i / 9 + .03, a0 + sw * (i + 1) / 9 - .03); g.lineWidth = 52; g.lineCap = 'butt'; g.strokeStyle = tex(i < 3 ? C.teal : i < 6 ? C.mustard : C.tomato); g.stroke(p); }
  at(0, 0, a0 + sw * v + PI / 2, 1, () => line(P('M0 30L0 -150'), C.navy, 24, { rim: 4 })); fill(ell(0, 0, 58), C.navy, { rim: 6 }); }); dialName(x, y + 215 * s, s); }
function skull(view, red = 0) { bg(red ? C.tomato : SKULL); fill(ell(540, 760, 900, 1060), red ? '#F2684F' : '#C7452F', { shadow: false }); if (view) for (const x of [285, 795]) { fill(ell(x, 430, 208), C.paper, { blur: 26 }); g.save(); g.clip(ell(x, 430, 186)); g.fillStyle = tex('#F6DDB6'); g.fillRect(x - 200, 230, 400, 400); view(x); g.restore(); } }
function desk(y) { fill(box(-200, y, 1500, 1300, 10), '#7A2415', { rim: 0, sy: -8 }); fill(box(-200, y, 1500, 44, 4), C.wood, { rim: 6 }); }
/* the plan: a paper slip with a little drawing of the feather going to the foot */
function plan(x, y, r, s) { at(x, y, r, s, () => { fill(torn(330, 380, 21), C.paper, { blur: 20 }); g.font = '58px Alfa'; g.fillStyle = C.navy; g.textAlign = 'center'; g.fillText('MY PLAN', 0, -118); foot(-62, 50, 0, .32); feather(96, 146, -.95, .34, -.4); }); }
const yawn = (x, y, s, k) => at(x, y, 0, s, () => { fill(ell(0, 52, 30 + 8 * k, 16 + 34 * k), C.navy, { shadow: false }); fill(ell(0, 70 + 10 * k, 18, 12 * k), C.tomato, { shadow: false }); });
const swish = (t, f = 9) => Math.sin(t * f * 2);
const L8 = (i, n = 0) => cue(String(i).padStart(2, '0'), n);
// ======== shots. Each gets (t on twos, t0 smooth, a = shot start, b = shot end)
/* the same hand giving up: arm straight up, wrist gone limp */
function limp(x, y, s, d, t) { at(x, y, 0, s, () => { line(P('M0 40L0 420'), HAND, 118, { rim: 10 }); line(P('M0 400L0 1700'), CUFF, 190, { rim: 10 }); fill(box(-108, 330, 216, 74, 20), C.mustard, { rim: 8 }); at(0, 40, lerp(0, -2.35, d) + .05 * Math.sin(t * 5), 1, () => { for (const [q, l, a] of [[-78, 118, -.18], [-26, 146, -.05], [28, 142, .06], [78, 112, .2]]) line(P(`M${q} -120L${q + Math.sin(a) * l} ${-130 - l}`), HAND, 50, { rim: 8 }); line(P('M80 -50L150 -120'), HAND, 50, { rim: 8 }); fill(ell(0, -80, 114, 106), HAND, { shadow: false }); fill(ell(0, 0, 58), HAND, { shadow: false }); }); }); }
function s1a(t, t0, a, b) { room(1210); const q = swish(t, 7), hx = 800 + 26 * q, hy = 1180;                 // his own feather on his own foot
  const m = mas(745, .92, { eyes: { lookX: -.8, lookY: .35, wide: .5 }, brow: .8, mouth: 'smile', tail: .1 * Math.sin(t * 8), lean: -.05, R: { type: 'fist', x: hx, y: hy, r: -.5, bend: -70, s: 1.4 } }, 1330);
  m(); line(P('M520 1330Q330 1420 330 1150'), C.tomato, 150, { rim: 12 }); foot(325, 850, -.08, 1.28); feather(hx, hy, -.86 + .16 * q, 1.28, -.8 * q); m.arms(); headline('NOT FUNNY!', back((t0 + .25) / .3), 235); }
function s1b(t, t0, a, b) { burst('#F3C98B', '#F6D7A4', t0, 500, 800); const q = swish(t, 8); foot(500, 800, .06, 1.95 + .12 * ramp(t0, a, 1.4)); feather(960 + 60 * q, 1310, -.8 + .13 * q, 1.7, -.9 * q); hand('fist', 960 + 60 * q, 1310, -.4, 2.6); }
function s1c(t, t0, a, b) { const y = Math.sin(cl((t - a) / .95) * PI); skull(x => { foot(x - 20, 440, 0, .5); feather(x + 120, 580, -.8 + .15 * swish(t), .55); }); desk(1160); gauge(815, 960, .72, .02);
  brain(400, 960, 1.75, { lid: .55 + .3 * y, mouth: 'none', r: -.06 * y, arms: [[-150, 90], [150, 90]] }); fill(ell(400, 1044, 48, 24), PINK, { shadow: false }); yawn(400, 960, 1.75, y); }
function s1d(t, t0, a, b) { bg('#F3C98B'); fill(ell(540, 700, 640), '#F6DDB6', { shadow: false }); const bl = t > a + .55 && t < a + .7; face({ ...BLANK, eyes: { lidL: bl ? 1 : .42, lidR: bl ? 1 : .42, lookX: t > a + .7 ? .6 : -.2 }, tilt: .05 * ramp(t, a + .6, .3) }, 1.45 + .12 * ramp(t0, a, 1.2)); feather(930, 1330, -.25 + .1 * swish(t, 3), 1.1, .5); hand('fist', 930, 1330, -.2, 1.9); }
function s2a(t, t0, a, b) { room(1210); const g1 = ramp(t, a + .1, .28), pull = ramp(t, a + .62, .3), hx = lerp(1250, 720, g1) + 420 * pull * 0, hy = lerp(-250, 770, g1) - 500 * pull; // the snatch, from above
  const m = mas(400, .95, { eyes: { lookX: .9, lookY: lerp(.3, -.8, g1), wide: g1 }, brow: 1, mouth: 'o', lean: -.1 * g1, R: { type: pull > .1 ? 'open' : 'fist', x: 720 + 30 * pull, y: 960 - 60 * pull, r: .2, bend: -60, s: 1.3 } }, 1330);
  m(); if (pull < .05) feather(720, 960, .1, 1.1); m.arms(); if (pull >= .05) feather(hx, hy + 190, .1 + .5 * pull, 1.1); other('grip', hx, hy, PI + .25 - .3 * pull, 1.15, t); }
function s2b(t, t0, a, b) { burst(C.mustard, '#F9C355', t0, 480, 800); const q = swish(t, 11); foot(430 + 8 * q, 800, .1 * q, 1.75, { spread: .5 + .5 * q, wig: t * 9 }); feather(930 + 80 * q, 1190, -.9 + .16 * q, 1.6, -q); other('grip', 930 + 80 * q, 1180, -.5, 1.35, t); }
function s2c(t, t0, a, b) { room(1130); rug(520, 1240); const w = Math.sin(t * 13), roll = .55 * Math.sin((t - a) * 7), jx = 60 * Math.sin((t - a) * 7), q = swish(t, 11);
  const fx = 830 + jx * .4, fy = 700 + 60 * w; line(P(`M${520 + jx} 1130Q700 1230 ${fx} ${fy + 170}`), C.tomato, 92, { rim: 10 });
  line(P(`M${390 + jx} 1130Q300 1260 ${200 + 40 * w} ${1130 - 90 * Math.max(0, w)}`), C.tomato, 92, { rim: 10 }); foot(200 + 40 * w, 1080 - 90 * Math.max(0, w), -.7, .55, { spread: 1 });
  const m = mas(430 + jx, .82, { ...LAUGH(t), tilt: roll * .7, L: { type: 'open', x: 130 + jx, y: 620 + 70 * w, r: -.6 + .5 * w, s: 1.2 }, R: { type: 'open', x: 700 + jx, y: 560 - 70 * w, r: .6 + .5 * w, s: 1.2 } }, 1240); both(m); foot(fx, fy, .15 + .2 * w, .8, { spread: 1, wig: t * 9 });
  feather(1000 + 30 * q, 950, -.75 + .15 * q, .9, -q); other('grip', 1000 + 30 * q, 950, -.45, .8, t); }
function s2d(t, t0, a, b) { burst('#F2684F', '#F58A6E', t0); face({ ...LAUGH(t), tilt: .12 * Math.sin(t * 15) }, 1.55, 540, 690); tears(t, 700, 740, 1); tears(t + .3, 360, 740, -1); }
function s3a(t, t0, a, b) { bg(C.teal); const p = back((t - a) / .28); fill(ell(540, 790, 470 * p), '#7DB4BB'); foot(520, 830 + 6 * swish(t, 1), .12 * (1 - p) - .05, 1.5 * p, { curl: pulse(t, a + .55, a + .8, .12) }); }
function s3b(t, t0, a, b) { bg(C.navy); const p = back((t - a) / .28); fill(ell(540, 790, 470 * p), '#33415F'); feather(540, 1110, .5 * Math.sin((t - a) * 5) * p + .1, 1.55 * p, Math.sin((t - a) * 8)); }
function s3c(t, t0, a, b) { burst('#F3C98B', '#F6D7A4', t0); const q = Math.sin(t * 8); const m = mas(540, 1.02, { eyes: { lookX: q > 0 ? .8 : -.8, lookY: -.4 }, brow: -.6, mouth: 'wavy', tilt: .06 * q, tail: .2 * q, L: { type: 'open', x: 150, y: 900, r: -.7, s: 1.2 }, R: { type: 'fist', x: 860, y: 610 + 14 * q, r: -.5, bend: -90, s: 1.3 } }, 1390); m(); feather(860, 610 + 14 * q, -.62, .75, .5 * q); m.arms();
  for (const [x, y, r, i] of [[180, 420, -.3, 0], [930, 330, .25, 1]]) { const k = back((t - a - .12 * i) / .25); if (k > .02) at(x, y, r + .1 * q, k * 1.5, () => { g.font = '170px Alfa'; g.textAlign = 'center'; g.lineWidth = 20; g.strokeStyle = C.paper; g.strokeText('?', 0, 60); g.fillStyle = C.tomato; g.fillText('?', 0, 60); }); } }
function s3d(t, t0, a, b) { lab(1180); const p = back((t - a - .12) / .4), q = ramp(t, a + .55, .3); if (p > .02) { g.save(); g.translate(540, 1180); g.scale(1 + .25 * (1 - p), Math.max(.03, p)); g.translate(-540, -1180); robot(540, 860, 1.25, { on: q > .5, look: Math.sin(t * 5), blink: t > a + .95 && t < a + 1.05 }); g.restore(); } if (q > .02) robotArm(735, 880, lerp(900, 880, q), lerp(1050, 560 + 30 * swish(t, 3), q), 210, { fr: .1 + .2 * swish(t, 3), fs: .75 * q, s: 1.1 }); }
/* wide lab shot: you, lever, wire, robot, your palm. A = lever -1..1, late = seconds the robot lags */
function labWide(t, t0, f, o = {}) { lab(1150); const A = f(t), Bm = f(t - (o.late || 0)); const ball = ballAt(285, 1130, .62, A);
  robot(860, 800, .78, { look: -.6, on: o.on, mouth: o.mouth, blink: o.wait }); wire([375, 1190], [600, 1330], [835, 1000], o.pulse);
  const m = mas(265, .66, { eyes: { lookX: .8, lookY: .3, ...(o.eyes || {}) }, brow: .6, mouth: o.face || 'smile', tail: .1 * Math.sin(t * 6), ...(o.m || {}), L: { type: 'fist', x: ball[0], y: ball[1], r: 0, bend: 90, s: 1.3 }, R: { type: 'open', x: 555, y: 800, r: .5, bend: -40, s: 1.9 } }, 1130); m(); lever(285, 1130, .62, A); m.arms();
  robotArm(745, 830, 650 + 50 * Bm, 520, 185, { side: -1, fr: PI + .32 + .22 * Bm, fs: .58, bend: Bm, s: .8 }); }
function s4a(t, t0, a, b) { labWide(t, t0, () => 0, { on: 1, m: { jump: -26 * Math.abs(Math.sin((t - a) * 9)) } }); }
function s4b(t, t0, a, b) { bg('#CFE3E0'); burst('#CFE3E0', '#DDEDEA', t0, 540, 900); const A = Math.sin((t - a) * 9), [bx, by] = ballAt(540, 1050, 1.6, A); lever(540, 1050, 1.6, A, 'YOU'); line(P(`M${bx} ${by}Q${bx - 330} ${by + 120} -100 ${by + 420}`), C.tomato, 170, { rim: 12 }); hand('fist', bx, by, .1 * A, 2.7); }
function s4c(t, t0, a, b) { const f = x => Math.sin((x - a) * 9); labWide(t, t0, f, { on: 1, pulse: ((t - a) * 2.4) % 1 }); }
function s4d(t, t0, a, b) { bg('#7FA6A8'); fill(ell(540, 800, 700), '#96B8B9', { shadow: false }); const q = Math.sin((t - a) * 9); palm(510, 840, -.06, 1.05); robotArm(1130, 260, 800 + 150 * q, 540, 330, { side: -1, fr: PI + .55 + .16 * q, fs: 1.15, bend: q, s: 1.6 }); }
function s4e(t, t0, a, b) { bg('#F3C98B'); fill(ell(540, 740, 620), '#F6DDB6', { shadow: false }); const sh = pulse(t, a + .5, a + 1.3, .2); const m = mas(540, 1.12, { ...BLANK, eyes: { lidL: .42, lidR: .42, lookX: .7, lookY: .2 }, squash: -.6 * sh, brow: .5 * sh, L: { type: 'open', x: 110, y: 1010 - 150 * sh, r: -1.1, s: 1.3 }, R: { type: 'open', x: 970, y: 1010 - 150 * sh, r: 1.1, s: 1.3 } }, 1440); both(m); const q = swish(t, 5); robotArm(1220, 520, 1090, 780, 220, { fr: -1.6 + .2 * q, fs: .6, s: 1 }); }
const KNOB = (t, a) => ramp(t, a + .25, .55);
function panel(x, y, s, v) { at(x, y, 0, s, () => { fill(box(-330, -330, 660, 620, 50), METAL, { rim: 14 }); for (const [q, w] of [[-280, -280], [280, -280], [-280, 240], [280, 240]]) fill(ell(q, w, 16), DARKM, { shadow: false }); fill(ell(0, 0, 190), C.navy, { rim: 8 }); at(0, 0, lerp(-1, 1, v), 1, () => line(P('M0 -40L0 -150'), C.mustard, 34)); g.font = '56px Alfa'; g.textAlign = 'center'; g.fillStyle = C.navy; g.fillText('NOW', -205, -205); g.fillStyle = C.tomato; g.fillText('LATE', 205, -205); }); }
function s5a(t, t0, a, b) { bg(C.navy); fill(ell(800, 900, 560), '#33415F', { shadow: false }); panel(850, 900, .62, 0); const u = ramp(t, a + .1, 1.3, x => cl(x)), x = lerp(-60, 560, u); other('walk', x, 1030 - 26 * Math.abs(Math.sin(t * 14)), 1.85, 1.15, t, 1, C.paper); robot(330, 470, .72, { mouth: 'flat', look: 1, lookY: 1 }); }
function s5b(t, t0, a, b) { bg(C.navy); const v = KNOB(t, a); panel(540, 720, 1.25 + .15 * ramp(t0, a, .9), v); const an = lerp(-1, 1, v); other('grip', 540 + Math.sin(an) * 60, 790, .35 + .5 * an, 1.5, t, 1, C.paper); }
const LAG = .55;
function s5c(t, t0, a, b) { const f = x => x < a + .12 ? -1 : lerp(-1, 1, ramp(x, a + .12, .3)); const u = (t - a - .2) / (LAG + .1), w = t > a + .35 && t < a + LAG + .1;   // lever goes, robot waits, then follows
  labWide(t, t0, f, { late: LAG + .2, on: t > a + LAG + .2, mouth: w ? 'flat' : 'sly', pulse: u, wait: w && Math.floor(t * 8) % 2, face: 'o', eyes: { wide: w ? 1 : 0, lookY: 0 } }); }
function s6a(t, t0, a, b) { burst(C.mustard, '#F9C355', t0); const q = swish(t, 9); palm(500 + 6 * q, 860, .05 * q, 1.05, .5 + .5 * q); robotArm(1130, 260, 810 + 130 * q, 540, 330, { side: -1, fr: PI + .55 + .2 * q, fs: 1.15, bend: q, s: 1.6 }); }
function s6b(t, t0, a, b) { burst('#F2684F', '#F58A6E', t0); const w = Math.sin(t * 15), u = (t - a) * 1.1; const m = mas(520, 1.1, { ...LAUGH(t), tilt: .1 * w, jump: -40 * Math.abs(w), L: { type: 'open', x: 110, y: 640 + 60 * w, r: -.5 + .4 * w, s: 1.3 }, R: { type: 'open', x: 940, y: 640 - 60 * w, r: .5 + .4 * w, s: 1.3 } }, 1390); both(m); tears(t, 720, 760, 1); tears(t + .4, 330, 760, -1); if (u < 1.2) at(330 + 700 * u, 900 - 1700 * u + 1500 * u * u, u * 9, .8, () => { line(P('M0 150L0 -100'), METAL, 34, { rim: 6 }); fill(ell(0, -130, 60), C.mustard, { rim: 8 }); }); }
const planView = t => x => { foot(x - 20, 440, 0, .5); feather(x + 150 - 40 * Math.sin(t * 6), 590, -.8, .55); };
function s7a(t, t0, a, b) { const p = ramp(t0, a + .1, .55, x => cl(x) ** 3); if (p < 1) { bg('#F3C98B'); cam(1 + 5 * p, 540, lerp(960, 640, p), () => { face({ eyes: { wide: .6 * p, lookX: 0 }, brow: .6, mouth: 'smile' }, 1.3); }); g.save(); g.globalAlpha = p; } else g.save(); skull(planView(t)); desk(1160); brain(540, 960, lerp(1.2, 1.9, p), { lookY: -.5, mouth: 'smile', arms: [[-130, 100], [130, 100]] }); g.restore(); }
function s7b(t, t0, a, b) { skull(planView(t)); desk(1160); const k = back((t - a - .1) / .3); brain(340, 960, 1.75, { lookX: .9, lookY: -.1, mouth: 'smirk', arms: [[-120, 100], [150, lerp(90, -30, cl(k))]] }); if (k > .02) plan(780, 880, .08 + .03 * Math.sin(t * 6), 1.15 * k); }
function s7c(t, t0, a, b) { bg('#F6DDB6'); fill(ell(400, 780, 560), '#FBE9CB', { shadow: false }); const u = ramp(t, a + .95, .3); foot(370, 800, -.05, 1.6, { curl: 0 }); feather(lerp(1080, 930, u), lerp(1420, 1290, u), -.78, 1.5, .2); hand('fist', lerp(1080, 930, u), lerp(1420, 1290, u), -.4, 2.3); const k = back((t - a - .1) / .25); if (k > .02) at(770, 400, 0, k, () => { fill(ell(-130, 230, 26), C.paper); fill(ell(-80, 180, 42), C.paper); fill(ell(0, 0, 250, 180), C.paper, { blur: 20 }); brain(-105, 6, .72, { lookX: .6, lookY: .3, mouth: 'smirk', arms: [[-120, 60], [120, 40]] }); g.font = '62px Alfa'; g.textAlign = 'center'; g.fillStyle = C.navy; g.fillText('I', 90, -50); g.fillText('KNEW', 110, 20); g.fillText('IT', 100, 90); }); }
const down = (t, x, d = .8) => { const u = cl((t - x) / d); return (Math.floor(u * 6) + io((u * 6 % 1) * 2)) / 6; };
function turnDown(t, v) { skull(null); const th = PI * .75 + PI * 1.5 * v + PI / 2, hx = 600 + Math.sin(th) * 200, hy = 720 - Math.cos(th) * 200; gauge(600, 720, 1.5, v, .015 * swish(t, 12) * (v > .1)); line(P(`M-160 1230Q60 1150 ${hx} ${hy}`), PINK, 80, { rim: 10 }); for (const q of [-.55, 0, .55]) line(P(`M${hx} ${hy}l${84 * Math.cos(q - .5)} ${84 * Math.sin(q - .5)}`), PINK, 40, { rim: 6 }); fill(ell(hx, hy, 62), PINK, { shadow: false }); dialName(600, 720 + 215 * 1.5, 1.5); }
function s7d(t, t0, a, b) { turnDown(t, lerp(.92, .06, cl(down(t, a + .15)))); }
function s7e(t, t0, a, b) { const f = Math.floor(t * 9) % 2; skull(x => { palm(x, 520, 0, .36); feather(x + 90 + 20 * swish(t), 250, PI + .5, .5, swish(t)); }, f); desk(1160); const j = -120 * Math.sin(cl((t - a) / .35) * PI); brain(400, 940 + j, 1.8, { lookX: .3, lookY: -.8, mouth: 'o', r: .08 * swish(t, 7), arms: [[-160, -120 + 20 * swish(t, 8)], [165, -120 - 20 * swish(t, 8)]] }); gauge(830, 960, .68, .06 + .5 * ramp(t, a + .3, .3)); const p = ramp(t, a + .1, .6); plan(560 + 500 * p, 700 - 500 * p, 3 * p, .7); }
function s7f(t, t0, a, b) { burst('#F2684F', C.tomato, t0, 540, 740); const v = Math.min(1, lerp(.3, 1, back((t - a) / .35))) - .03 * Math.abs(swish(t, 14)); gauge(540, 740, 1.6, v, .05 * swish(t, 12)); brain(930, 1230, 1.05, { lookX: -.9, lookY: -.7, mouth: 'o', arms: [[-70, -110], [70, -110]] }); }
function s8a(t, t0, a, b) { room(1180); const q = ramp(t, a + .15, .22, back), w = Math.sin(t * 15), on = t > a + .45; const m = mas(400, .98, { ...(on ? LAUGH(t) : { eyes: { lookX: .9, lookY: -.5, wide: 1 }, brow: 1, mouth: 'o' }), tilt: on ? -.12 + .06 * w : 0, L: { type: 'open', x: 60, y: 700 + 50 * w, r: -.6, s: 1.25 }, R: { type: 'open', x: 700, y: 560 - 50 * w, r: .4, s: 1.25 } }, 1330); both(m); other('claw', lerp(1400, 790, q), lerp(600, 920, q), -1.2, 1.15, t); if (on) haha(t, [[190, 330, -.2, 0], [820, 420, .2, 2]]); }
function s8b(t, t0, a, b) { burst(C.teal, '#7DB4BB', t0); const w = swish(t, 6); const m = mas(520, 1.05, { eyes: { lookX: -.5, lookY: .5, lidL: .15, lidR: .15 }, brow: .7, mouth: 'smile', tilt: -.05, L: { type: 'open', x: 250 + 14 * w, y: 985 + 26 * w, r: .9, bend: 190, s: 1.3 }, R: { type: 'open', x: 900, y: 900, r: .7, s: 1.25 } }, 1370); both(m); for (const [x, y] of [[120, 930], [110, 1010], [150, 1085]]) line(P(`M${x + 8 * w} ${y}l-54 ${(y - 1000) * .3}`), C.mustard, 16, { rim: 5 }); other('claw', 1010, 1010, -1.25, .95, t); }
function s8c(t, t0, a, b) { turnDown(t, lerp(.95, .12, cl(down(t, a + .02, .5)))); }
function s8d(t, t0, a, b) { room(1180); const d = ramp(t, a + .1, .4); const m = mas(370, .98, { eyes: { lidL: .3, lidR: .3, lookX: .8, lookY: -.1 }, brow: .8, mouth: 'smile', tilt: .04 * Math.sin(t * 6), tail: .25 * Math.sin(t * 9), L: { type: 'fist', x: 110, y: 1130, r: -.4, bend: 90, s: 1.25 }, R: { type: 'fist', x: 640, y: 1130, r: .4, bend: -90, s: 1.25 } }, 1330); both(m); limp(900, 900, 1, d, t); for (let i = 0; i < 2; i++) at(985 - i * 40, 700 + i * 70 + 60 * ((t * 1.5 + i / 2) % 1), 0, 1.3, () => fill(P('M0 -34C16 -8 24 4 24 18C24 34 12 42 0 42C-12 42 -24 34 -24 18C-24 4 -16 -8 0 -34Z'), '#6DB4CC', { rim: 5 })); }
function s9a(t, t0, a, b) { room(1210); const p = ramp(t, a + .1, .4, back), take = t > a + .75; const hx = lerp(1300, 860, p), gx = take ? 700 : hx - 90, m = mas(380, .95, { eyes: { lookX: .8, lookY: .1, wide: .5 }, brow: 1, mouth: take ? 'big' : 'smile', jump: take ? -30 * Math.abs(Math.sin(t * 10)) : 0, tail: .2 * Math.sin(t * 10), R: { type: take ? 'fist' : 'open', x: lerp(620, 700, ramp(t, a + .4, .3)), y: 900, r: .3, bend: -50, s: 1.3 } }, 1330); m(); feather(take ? 700 : hx - 40, take ? 900 : 940, take ? .1 : -.35, 1); m.arms(); if (!take) other('grip', hx - 40, 940, -.35, 1.05, t); else other('open', 930 + 260 * ramp(t, a + 1, .4), 980, -.2 + .15 * swish(t, 2), 1, t); }
function s9b(t, t0, a, b) { s1b(t, t0, a, b); }
function s9c(t, t0, a, b) { s1a(t, -9, a, b); }
let SHOTS;
const plansh = () => SHOTS = SHOTS || [
  [0, s1a], [L8(1, 1) - .08, s1b], [L8(1, 2) - .1, s1c], [L8(1, 3) - .1, s1d],
  [L8(2) - .2, s2a, 1], [L8(2, 1) - .02, s2b], [L8(2, 2) - .05, s2c], [L8(2, 2) + 1.05, s2d],
  [L8(3) - .2, s3a, 1], [L8(3, 1) - .1, s3b], [L8(3, 2) - .1, s3c], [L8(3, 3) - .15, s3d, 1],
  [L8(4) - .2, s4a], [L8(4, 1) - .1, s4b], [L8(4, 2) - .1, s4c], [L8(4, 3) - .1, s4d], [L8(4, 5) - .1, s4e],
  [L8(5) - .25, s5a, 1], [L8(5, 1) - .1, s5b], [L8(5, 2) - .1, s5c],
  [L8(6) - .2, s6a], [L8(6, 1) - .05, s6b],
  [L8(7) - .3, s7a], [L8(7, 1) - .1, s7b], [L8(7, 2) - .1, s7c], [L8(7, 3) - .1, s7d], [L8(7, 5) - .1, s7e], [L8(7, 6) - .05, s7f],
  [L8(8) - .25, s8a, 1], [L8(8, 2) - .1, s8b], [L8(8, 3) - .05, s8c], [L8(8, 4) - .02, s8d],
  [L8(9) - .25, s9a, 1], [L8(9, 1) - .08, s9b], [L8(9, 2) - .08, s9c]];
const LABELS = () => [['Help!', L8(2, 2) + .1, L8(2, 2) + 1, 60, 300, 4], ['You steer', L8(4, 1), L8(4, 2) - .2, 330, 300, 4],
  ['A bit late', L8(5, 2) + .1, L8(6) - .3, 60, 300, 4, C.tomato, C.paper], ['Ha!', L8(6, 1) + .1, L8(7) - .4, 110, 330, 3], ['Fight back!', L8(8, 2), L8(8, 3) - .3, 300, 280, 4]];
/* captions: one short strip, only as wide as its words, clear of the action */
function strip(t) { const c = TL.captions.find(c => t >= c.start - .05 && t < c.end - .05); if (!c) return; g.save(); g.font = '900 82px Nunito'; const w = g.measureText(c.text).width + 84, a = back((t - c.start + .05) / .16); at(W / 2, 1450, 0, .8 + .2 * a, () => { fill(torn(w, 132, c.text.length, 6), C.paper, { blur: 14 }); g.fillStyle = c.answer ? '#D9401F' : C.navy; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c.text, 0, 5); }); g.restore(); }
function frame(t) {
  const S = plansh(); let i = 0; while (i + 1 < S.length && t >= S[i + 1][0]) i++;
  const draw = j => { const a = S[j][0], b = S[j + 1]?.[0] ?? TL.total, z = 1 + .07 * cl((t - a) / (b - a)) + .07 * (1 - out((t - a) / .22)) * (j > 0 && !S[j][2]); g.save(); g.translate(540, 800); g.scale(z, z); g.translate(-540, -800); S[j][1](on2(t), t, a, b); g.restore(); };
  const p = i && S[i][2] ? out((t - S[i][0]) / .28) : 1;
  if (p < 1) { draw(i - 1); g.save(); g.translate(0, H * (1 - p)); g.save(); sh(true, 40, 0, -14, .5); g.fillStyle = C.cream; g.fillRect(0, 0, W, H); g.restore(); g.beginPath(); g.rect(0, 0, W, H); g.clip(); draw(i); g.restore(); } else draw(i);
  for (const l of LABELS()) label(l[0], t, l[1], l[2], l[3], l[4], l[5], l[6], l[7]); strip(t);
}
