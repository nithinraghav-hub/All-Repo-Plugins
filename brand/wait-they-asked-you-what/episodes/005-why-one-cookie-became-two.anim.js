// Episode 005: "Why One Cookie Just Became Two". Drawn by tools/wtayw/puppet/render.js with rig.js.
const PLX = 400, PLY = 1205, REAL = [330, 1130], GH = [232, -34];
const on2 = t => Math.floor(t * 15 + 1e-6) / 15;                       // characters move on twos, like stop motion
const FIST = { type: 'fist', x: 752, y: 968, r: -.15, elbow: [930, 1205], flip: 1 };
const mix = (a, b, p) => ({ ...(p > .5 ? b : a), x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), r: lerp(a.r || 0, b.r || 0, p), elbow: a.elbow && b.elbow ? b.elbow : (p > .5 ? b.elbow : a.elbow) });
const blink = t => { const q = t % 3.3; return q > 3.12 ? 1 : 0; };

function room(t, s) {
  g.fillStyle = tex(C.cream); g.fillRect(-300, -300, W + 600, H + 600);
  for (let x = -240; x < 1400; x += 150) { g.fillStyle = 'rgba(239,190,130,.16)'; g.fillRect(x, -300, 70, 1700); }
  const d = s.dbl || [0, 0, 0, 0];
  doubled(d[0], () => clock(165, 660, t)); doubled(d[1], () => plant(956, 1085)); 
  if (s.m) mascotBody(s.m);
  g.save(); sh(true, 26, 0, -8, .3); g.fillStyle = tex(C.wood); g.fillRect(-300, 1172, W + 600, 1200); g.restore();
  g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(-300, 1172, W + 600, 7);
  for (let y = 1290; y < 2200; y += 118) { g.fillStyle = 'rgba(120,70,25,.13)'; g.fillRect(-300, y, W + 600, 5); }
  doubled(d[2], () => mug(92, 1135)); plate(PLX, PLY);
  if (s.food) s.food(); if (s.m) mascotArms(s.m); if (s.over) s.over();
}

function table1(t0) {                                                  // lines 01-04
  const t = on2(t0), two = cue('01', 1), grab = cue('02'), thru = cue('02', 1), boo = cue('02', 2);
  const q = cue('03'), sh1 = cue('03', 1), one1 = cue('03', 2), sh2 = cue('03', 3), one2 = cue('03', 4), fine = cue('04'), bo = cue('04', 1), again = cue('04', 2);
  const sq = .72 + .28 * springy((t - two + .1) * 1.1) * (t > two - .1) + .1 * Math.sin(t * 7) * (t < two);
  const lidR = ramp(t, sh1, .13) * (1 - ramp(t, sh2 + .1, .13)), lidL = ramp(t, sh2 + .1, .13) * (1 - ramp(t, bo, .12)), lidR2 = lidR;
  // where the second cookie sits, and whether anyone can see it
  const spread = t < two ? .5 + .12 * Math.sin(t * 7) : lerp(.5, 1, springy((t - two + .1) * 1.2));
  const leftSees = 1 - lidL, rightSees = 1 - lidR2;
  const swipe = p => Math.sin(p * Math.PI * 2);
  const reach = ramp(t, grab + .15, .45) * (1 - ramp(t, boo - .2, .3)), sw = t > thru ? swipe(cl((t - thru - .1) / 1.6) * 1.5) : 0;
  const rest = { type: 'open', x: 150, y: 1120, r: -.5 }, gh = [REAL[0] + GH[0] * spread, REAL[1] + GH[1] * spread];
  const over = { type: 'open', x: gh[0] - 20 + sw * 120, y: gh[1] - 18 + Math.abs(sw) * 26 - 60 * (1 - reach) , r: .25 + sw * .35, bend: 130 };
  const shrug = pulse(t, again, cue('05') + 1, .25), L = reach > .01 ? mix(rest, over, reach) : mix(rest, { type: 'open', x: 60, y: 900, r: -.35, bend: 90 }, shrug);
  const spook = pulse(t, boo - .05, boo + 1.2, .15);
  const m = { x: 500 + 14 * sq, y: 1222 + 18 * sq + 3 * Math.sin(t * 3), lean: .075 + (t > thru && t < boo ? .02 * Math.sin(t * 14) : 0) - .05 * spook, squash: .5, tail: .08 * Math.sin(t * 3.2) + .3 * spook * Math.sin(t * 24),
    eyes: { push: sq, lidL: Math.max(lidL, t < q ? blink(t + 1) : 0), lidR, lookX: t < q ? lerp(-.2, .25, reach) : lerp(-.35, .1, .5), lookY: .85, wide: spook + .5 * pulse(t, two, two + .9) + .6 * pulse(t, bo, bo + 1.6) },
    brow: spook ? 1 : t < two ? -.5 : t < grab ? .8 : t < q ? .3 : t < bo ? .4 : 1, mouth: spook ? 'big' : t < two ? 'flat' : t < grab + .2 ? 'o' : t < thru ? 'smile' : t < q ? 'wavy' : t < one1 ? 'flat' : t < sh2 ? 'smile' : t < fine ? 'smile' : t < bo ? 'smile' : t < again ? 'flat' : 'wavy', L, R: FIST };
  const float = spook * 1, food = () => {
    // left eye sees the real spot; the squashed right eye sees the shifted spot
    const k = Math.min(1, spread);
    if (leftSees > .02) cookie(REAL[0], REAL[1], 1, { alpha: leftSees });
    if (rightSees > .02) { const solid = lidL; cookie(gh[0], gh[1] - 90 * float * (1 + .2 * Math.sin(t * 9)), 1 + .06 * spook, { alpha: Math.max(.86 * spook, lerp(.62, 1, solid)) * rightSees, ghost: true, face: spook, r: .12 * Math.sin(t * 6) * spook }); }
  };
  const z = 1 + .03 * Math.sin(t0 * .7) + .22 * pulse(t0, grab, boo - .05, .5) + .1 * pulse(t0, boo, boo + 1.1, .15) + .34 * pulse(t0, q, fine, .45);
  const fx = pulse(t0, grab, boo - .05, .5), fq = pulse(t0, q, fine, .45);
  cam(z, 540 - 60 * fx, 960 + 90 * fx + 20 * fq, () => room(t, { m, food }));
  headline('TWO COOKIES?', 1 - ramp(t0, grab - .1, .2));
  label('Not there!', t0, thru + .5, boo - .1, 48, 300, 3); label('Boo!', t0, boo + .05, q - .1, 700, 330, 4, C.navy, C.paper);
  label('One!', t0, one1 - .05, sh2 - .05, 48, 300, 5); label('Still one!', t0, one2 - .05, fine + 1.2, 48, 300, 6); label('Both: two!', t0, again - .05, cue('05'), 48, 300, 7);
}

function dark() { g.fillStyle = tex(C.navy); g.fillRect(0, 0, W, H); const r = g.createRadialGradient(540, 800, 100, 540, 800, 900); r.addColorStop(0, 'rgba(247,174,34,.20)'); r.addColorStop(1, 'rgba(0,0,0,.25)'); g.fillStyle = r; g.fillRect(0, 0, W, H); }
function ears(t, look) { eyeball(300, 420, 120, look[0], look[1]); eyeball(780, 420 + (look[4] || 0), 120, look[2], look[3]); }
function desk(p) { g.save(); sh(true, 24, 0, -8, .4); g.fillStyle = tex(C.wood); g.fillRect(0, 1210, W, 900); g.restore(); }

function brain1(t0) {                                                  // line 05: two photos become one
  const t = on2(t0), a = cue('05'), sn = cue('05', 1), bl = cue('05', 2), join = ramp(t, bl + .35, .6), land = t - bl - .95;
  dark(); ears(t, [.3, .9, -.3, .9]);
  brain(540, 1030, 1.25, { lookY: join > .1 && land < 0 ? .2 : -.6, lookX: Math.sin(t * 3) * .4 * (1 - join), mouth: land > 0 ? 'smile' : 'o', arms: [[lerp(-170, -66, join), lerp(-190, -150, join)], [lerp(170, 66, join), lerp(-190, -150, join)]] });
  desk(); const f = i => back((t - sn - .1 - i * .3) / .4), sq = land > 0 ? 1 + .12 * Math.exp(-land * 7) * Math.cos(land * 24) : 1;
  const y = lerp(720, 700, join);
  if (f(0) > .01) photo(lerp(300, 540, join), lerp(420, y, f(0)), lerp(-.12, 0, join), f(0) * sq * lerp(1, 1.12, join), 16 * (1 - join));
  if (f(1) > .01) photo(lerp(780, 540, join), lerp(420, y, f(1)), lerp(.12, 0, join), f(1) * sq * lerp(1, 1.12, join), -16 * (1 - join), { alpha: lerp(1, land > 0 ? 0 : .7, join) });
  for (const [i, x] of [[0, 300], [1, 780]]) { const k = t - sn - .1 - i * .3; if (k > 0 && k < .12) { g.save(); g.globalAlpha = .85; g.fillStyle = C.white; g.fill(ell(x, 420, 190)); g.restore(); } }
  label('Two pictures', t0, sn + .5, bl + .2, 48, 235, 4); label('One cookie!', t0, bl + 1, cue('06') + .3, 48, 235, 5);
}

function aim(t0) {                                                     // line 06: both eyes aim at one spot, then the fist nudges one
  const t = on2(t0), same = cue('06', 1), fist = cue('06', 2), push = cue('06', 3) + .1, n = springy((t - push) * .9) * (t > push), on = ramp(t, same - .3, .5);
  dark(); const wob = n * 36 * -1;
  const L = [300, 420], R = [780, 420 + wob], tg = [540, 1085], bad = [lerp(tg[0], 765, n), lerp(tg[1], 1010, n)];
  const ray = (a, b, c) => { const p = new Path2D(); p.moveTo(a[0] + (b[0] - a[0]) * .14, a[1] + (b[1] - a[1]) * .14); p.lineTo(a[0] + (b[0] - a[0]) * on, a[1] + (b[1] - a[1]) * on); line(p, c, 13, { dash: [30, 26], off: -t * 90, shadow: false }); };
  ray(L, tg, C.mustard); ray(R, bad, n > .1 ? C.tomato : C.mustard);
  cookie(tg[0], tg[1], 1.15); if (n > .3) { g.save(); g.lineWidth = 9; g.strokeStyle = C.tomato; g.setLineDash([20, 16]); g.stroke(ell(bad[0], bad[1], 60)); g.restore(); line(P(`M${bad[0] - 22} ${bad[1] - 22}l44 44m0 -44l-44 44`), C.tomato, 12, { shadow: false }); }
  if (on > .95 && n < .1) { const s = 128 + 8 * Math.sin(t * 9); g.save(); g.lineWidth = 9; g.strokeStyle = C.mustard; g.stroke(ell(tg[0], tg[1], s)); g.restore(); }
  ears(t, [.34, .94, lerp(-.34, 0, n), lerp(.94, .75, n), wob]);
  const f = ramp(t, fist, push - fist, x => cl(x) ** 2), hx = lerp(1240, 968, f), hy = lerp(980, 700, f) + wob * .8;
  fill(ell(205, 600, 66, 50), C.mustard, { rim: 9 }); fill(ell(875, 600 + wob * 1.6, 66 + 10 * n, 50 - 9 * n), C.mustard, { rim: 9 });   // the fist pushes the cheek, never the eye
  if (f > 0) { line(P(`M1250 ${hy + 330}Q1130 ${hy + 180} ${hx} ${hy}`), C.tomato, 100); hand('fist', hx, hy, -.3, 1.75); }
  label('Same spot', t0, same + .3, fist - .05, 48, 235, 4); label('Off target!', t0, push + .15, cue('07') + .3, 48, 235, 5);
}

function brain2(t0) {                                                  // line 07: the photos won't line up
  const t = on2(t0), a = cue('07'), b = cue('07', 1), giveUp = ramp(t, b - .1, .3), shake = Math.sin(t * 19) * 26 * (1 - giveUp), off = lerp(60, 175, giveUp);
  dark(); ears(t, [.3, .9, 0, .7, -36]);
  brain(540, 1030, 1.25, { lookX: giveUp ? 0 : Math.sin(t * 9) * .7, lookY: giveUp ? .1 : -.6, lid: giveUp * .45, mouth: giveUp > .5 ? 'smirk' : 'frown', r: .05 * Math.sin(t * 9) * (1 - giveUp), arms: [[lerp(-90, -205, giveUp), lerp(-150, -60, giveUp)], [lerp(90, 205, giveUp), lerp(-150, -60, giveUp)]] });
  desk(); photo(540 - off + shake, 700, -.07, 1.02, 0); photo(540 + off - shake, 660, .1, 1.02, 0, { alpha: lerp(.75, 1, giveUp) });
  label("Won't line up", t0, a + .4, b - .1, 48, 235, 4); label('Have both!', t0, b + .15, cue('08'), 48, 235, 5);
}

function table2(t0) {                                                  // lines 08 and 09 (first half)
  const t = on2(t0), go = cue('08') + .15, one = cue('08', 1), fix = cue('08', 2), ex = cue('09'), up = cue('09', 1), past = cue('09', 2);
  const fr = 1 - (t > go ? springy((t - go) * .8) : 0), merge = 1 - ramp(t, one - .1, .35, back), eat = ramp(t, one + .75, .35), bite = t > fix - .15 ? 2 : 0;
  const down = { type: 'open', x: 860, y: 1135, r: .5 }, R = t < go ? FIST : mix({ ...FIST }, down, ramp(t, go, .3));
  const fingerUp = ramp(t, up, .35, back), hold = { type: 'fist', x: 330, y: 1000, r: .2, bend: 60 }, mouthPos = { type: 'fist', x: 470, y: 1040, r: .3, bend: 90 };
  const Rf = t > up - .05 ? { type: 'point', x: lerp(860, 925, fingerUp), y: lerp(1135, 900, fingerUp), r: .06 + .04 * Math.sin(t * 6), s: 1.25, bend: 70 } : R;
  const back1 = ramp(t, fix + .55, .35), L0 = mix({ type: 'open', x: 150, y: 1120, r: -.5 }, mouthPos, eat), L = back1 ? mix(mouthPos, { type: 'fist', x: 245, y: 1085, r: 0 }, back1) : L0;
  const cp = eat > .3 ? [L.x - 10, L.y - 62] : REAL, frz = t > ex - .05 && t < up;
  const m = { x: 505, y: 1226 + 3 * Math.sin(t * 3) - 14 * pulse(t, one, one + .3, .15), lean: .075 * cl(fr, -.6, 1) + (t > fix && !frz ? .02 * Math.sin(t * 8) : 0), squash: .3 * cl(fr), tail: frz ? .35 : .1 * Math.sin(t * 4),
    eyes: { push: cl(fr, -.25, 1), lidL: t < fix ? 0 : t < fix + .75 ? 1 : 0, lidR: t < fix ? 0 : t < fix + .75 ? 1 : 0, lookX: t > past ? .75 : t > up ? .8 : frz ? 0 : -.3, lookY: t > past ? -.95 : t > up ? .55 : frz ? 0 : .8, wide: frz ? 1 : .4 * pulse(t, go, one) },
    brow: frz ? 1 : .5, mouth: t < one + .7 ? 'smile' : t < fix - .15 ? 'big' : t < up - .1 ? (frz ? 'o' : 'chew') : 'smile', chew: t, L, R: Rf };
  const food = () => { if (eat <= .3) { cookie(REAL[0], REAL[1], 1 + .1 * pulse(t, one + .1, one + .25, .1)); if (merge > .03) cookie(REAL[0] + GH[0] * merge, REAL[1] + GH[1] * merge, 1, { alpha: .62 * cl(merge * 3), ghost: true }); } };
  const over = () => { if (eat > .3) cookie(cp[0], cp[1], .85, { bite, r: .2 }); if (t > fix - .15 && t < fix + .7) for (let i = 0; i < 9; i++) { const k = t - fix + .15; fill(ell(450 + (rnd(i) - .5) * 420 * k, 960 + (rnd(i + 20) * 90) * k + 620 * k * k, 9 + 6 * rnd(i + 40)), C.cookie, { blur: 3, sy: 2 }); } };
  const z = 1.06 + .3 * pulse(t0, ex - .06, up, .1) + .12 * ramp(t0, up, .4) * (t0 > up);
  cam(z, 540 + 75 * ramp(t0, up, .4), 960 - 40 * pulse(t0, ex - .06, up, .1), () => room(t, { m, food, over }), frz ? -.03 : 0);
  label('Fixed!', t0, fix - .05, ex - .12, 48, 300, 4); label('Hmm...', t0, ex, up - .05, 48, 300, 5, C.navy, C.paper);
}

function pov(t0) {                                                     // line 09: your own finger, looking past it at the wall
  const t = on2(t0), no = cue('09', 4), two = cue('09', 5), s = t > two - .1 ? springy((t - two + .1) * .9) : 0, near = t < no;
  g.fillStyle = tex(C.cream); g.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 150) { g.fillStyle = 'rgba(239,190,130,.2)'; g.fillRect(x, 0, 70, H); }
  cam(1 + .05 * ramp(t0, two - .3, .8), 540, 900, () => {
    at(540, 560, 0, 1.75, () => { g.translate(-540, -560); fill(torn2(540, 560, 330, 250), C.wood, { rim: 0 }); fill(torn2(540, 560, 280, 200), C.teal, { shadow: false }); g.save(); g.beginPath(); g.rect(400, 460, 280, 200); g.clip(); fill(ell(470, 690, 150, 90), '#6FA36B', { shadow: false }); fill(ell(640, 700, 150, 100), '#5B8C5A', { shadow: false }); fill(ell(620, 510, 26), C.mustard, { shadow: false }); g.restore(); });
    const fing = (x, a) => { g.save(); g.globalAlpha *= a; at(x, 1130, .05 * Math.sin(t * 5) * (t > no && t < two ? 4 : 1), 1, () => { const p = P('M-88 1300L-88 -240C-88 -350 88 -350 88 -240L88 1300Z'); fill(p, C.tomato, { rim: 14, blur: 30 }); fill(P('M-50 -236C-50 -304 50 -304 50 -236L46 -166C46 -140 -46 -140 -46 -166Z'), '#FF9C84', { blur: 4, sy: 2 }); for (const y of [30, 52]) line(P(`M-54 ${y}Q0 ${y + 16} 54 ${y}`), '#B5331D', 7, { shadow: false }); }); g.restore(); };
    if (s < .03) fing(540, 1); else { fing(540 - 190 * s, .72); fing(540 + 190 * s, .72); }
  });
  label('Look at the wall', t0, cue('09', 3) - .1, no - .05, 48, 300, 4); label('No touching!', t0, no, two - .15, 48, 300, 5, C.tomato, C.paper); label('Two!', t0, two + .1, cue('10'), 420, 300, 6);
}
const torn2 = (x, y, w, h) => { const p = new Path2D(); p.rect(x - w / 2, y - h / 2, w, h); return p; };

function table3(t0) {                                                  // lines 10 and 11, ending on the first frame's pose
  const t = on2(t0), a = cue('10'), br = cue('10', 1), now = cue('11'), why = cue('11', 1), end = TL.total, st = [a + .15, a + .5, a + .85];
  const d = st.map(s => (t > s ? springy((t - s) * 1.2) : 0) * (1 - ramp(t, now - .2, .25))), lean = ramp(t, why + .75, .4), sq = lean * .72;
  const bub = back((t - br + .15) / .35) * (1 - ramp(t, now - .15, .2)), look = t < st[0] ? [0, .6] : t < st[1] ? [-.95, -.6] : t < st[2] ? [.95, .2] : t < br ? [-.95, .7] : t < now ? [.6, -.95] : [0, .1];
  const hold = { type: 'fist', x: 245, y: 1085, r: 0 }, show = { type: 'fist', x: 215, y: 985, r: .1, bend: 40 }, p = pulse(t, now, why + .7, .3), free = { type: 'open', x: 860, y: 1135, r: .5 };
  const L = mix(hold, show, p), R = lean > 0 ? { ...mix(free, FIST, lean) } : t > now && t < why + .75 ? mix(free, { type: 'open', x: 960, y: 880, r: .4 + .2 * Math.sin(t * 14), bend: -60 }, pulse(t, now, why + .7, .25)) : free;
  const m = { x: 505 + 10 * lean, y: 1224 + 14 * sq + 3 * Math.sin(t * 3) - 12 * Math.abs(Math.sin(t * 7)) * p, lean: .075 * lean, squash: .5 * lean, tail: .09 * Math.sin(t * 4),
    eyes: { push: sq, lidL: 0, lidR: 0, lookX: lerp(look[0], -.2, lean), lookY: lerp(look[1], .85, lean), wide: t > st[0] && t < now ? .8 : 0 }, brow: t < now ? .9 : lean > .5 ? -.5 : .5, mouth: t < st[0] ? 'chew' : t < br ? 'o' : t < now ? 'flat' : lean > .5 ? 'flat' : 'smile', chew: t, L, R };
  const g2 = lean * .5, food = () => { if (lean > .02) { cookie(REAL[0], REAL[1], back(lean)); cookie(REAL[0] + GH[0] * g2, REAL[1] + GH[1] * g2, back(lean), { alpha: .62, ghost: true }); } };
  const over = () => { if (lean < .5) cookie(L.x - 6, L.y - 66, .85 * (1 - ramp(t, why + .7, .2)) + .001, { bite: 3, r: .2 }); };
  cam(lerp(.94, 1, ramp(t0, now, .5)), 540, 960, () => room(t, { m, food, over, dbl: [d[0], d[1], d[2]] }));
  if (bub > .02) { fill(ell(640, 640, 16 * bub), C.paper); fill(ell(680, 575, 26 * bub), C.paper); at(790, 400, 0, bub, () => { fill(ell(0, 0, 235, 175), C.paper, { rim: 0, blur: 20 }); const s = Math.sin(t * 5); brain(0, 8, .92, { lookX: s > 0 ? .9 : -.9, lookY: -.6, mouth: 'o', arms: [[-150, 20 + 8 * s], [156, 20 + 8 * s]] }); g.font = '900 58px Nunito'; g.fillStyle = C.navy; g.fillText('♪', 150, -70 + 10 * s); g.fillText('♫', -190, -60 - 10 * s); }); }
  label('All day long', t0, st[2] + .25, now - .15, 48, 235, 4); headline('TWO COOKIES?', lean > .3 ? back((t0 - why - 1.05) / .3) : 0);
}
function frame(t) {
  play([{ t: 0, draw: table1 }, { t: cue('05') - .2, draw: brain1 }, { t: cue('06') - .15, draw: aim }, { t: cue('07') - .15, draw: brain2 }, { t: cue('08') - .15, draw: table2 }, { t: cue('09', 3) - .25, draw: pov }, { t: cue('10') - .3, draw: table3 }], t);
}
