// "How is glass made?" — Paper Pop-up Book, 1080×1920. Scene, spreads, choreography, camera, captions. window.render(t) is deterministic.
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clamp, lerp, seg, ss, eio, eo, back, spring, TAU, mulberry, track } from './engine/lib.js';
import { cv, paperFill, GRAIN, INK } from './engine/paper.js';
import { makeBook, coverCanvases, texOf, BW, BD, PG } from './engine/book.js';
import { cutMesh, particles, thread } from './engine/cutmesh.js';
import { makePost } from './engine/post.js';
import * as A from './art.js';
const { C } = A;

const Q = new URLSearchParams(location.search);
const W = innerWidth || 1080, H = innerHeight || 1920;
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('stage').appendChild(renderer.domElement);
const ov = document.getElementById('ov'); ov.width = W; ov.height = H; const OX = ov.getContext('2d');
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(34, W / H, .004, 30);
const post = makePost(renderer, scene, cam, W, H);

// ---------- timeline ----------
const TL = await (await fetch('timeline.json')).json();
const S = TL.S, DUR = TL.DUR, LN = Object.fromEntries(TL.lines.map(l => [l.id, l]));
const cap = (id, i) => LN[id].caps[i][0];            // start time of caption chunk i of line id
const OPEN = [1.25, 2.05];                            // cover swings open on "WHAT"
const TURNS = [[S['03'] - 1.7, S['03'] - .15], [S['05'] - 1.7, S['05'] - .15], [S['07'] - 1.7, S['07'] - .15], [S['12'] - 1.7, S['12'] - .15], [S['15'] - 1.7, S['15'] - .15]];
const SP = (i) => i === 0 ? OPEN[1] : TURNS[i - 1][1];   // time spread i is fully shown
const FOLDT = (i) => i < 5 ? TURNS[i][0] : 1e9;           // time spread i starts folding

// ---------- assets ----------
await Promise.all(['400 40px "Alfa Slab One"', '800 40px Nunito', '900 40px Nunito'].map(f => document.fonts.load(f, 'Aa')));
const LIBA = '/core/assets/polyhaven/';
const hdr = await new RGBELoader().loadAsync(LIBA + 'lythwood_lounge_2k.hdr'); hdr.mapping = THREE.EquirectangularReflectionMapping;
scene.environment = hdr; scene.background = hdr; scene.backgroundBlurriness = .25;
scene.backgroundRotation.set(0, 2.3, 0); scene.environmentRotation.set(0, 2.3, 0);
const tl = new THREE.TextureLoader();
const wt = n => { const t = tl.load(LIBA + `walnut_${n}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.2, 1.4); t.anisotropy = 12; return t; };
const wdiff = wt('diff'); wdiff.colorSpace = THREE.SRGBColorSpace;
const desk = new THREE.Mesh(new THREE.BoxGeometry(2.6, .04, 1.7), new THREE.MeshStandardMaterial({ map: wdiff, normalMap: wt('nor'), roughnessMap: wt('rough'), color: '#c9a88a', envMapIntensity: .8 }));
desk.position.set(0, -.02, .25); desk.receiveShadow = true; scene.add(desk);
const gl = new GLTFLoader();
async function prop(name, x, z, s, ry) {
  const m = (await gl.loadAsync(LIBA + `${name}/${name}.gltf`)).scene;
  m.position.set(x, 0, z); m.scale.setScalar(s); m.rotation.y = ry;
  m.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); scene.add(m); return m;
}
const lamp = await prop('desk_lamp_arm_01', -.33, .12, .55, -.4);
lamp.traverse(o => { if (o.isMesh && o.material.name.includes('light')) { o.material = o.material.clone(); o.material.emissive = new THREE.Color('#ffd9a0'); o.material.emissiveIntensity = 6; } });
const tea = await prop('tea_set_01', .02, -.05, 1, 0);
{ const keep = { tea_set_01_cup_small_01: [.3, .32, 2.2], tea_set_01_saucer_circular_04: [.3, .32, 0] }, dead = [];
  tea.traverse(o => { if (!o.name.startsWith('tea_set_01_')) return; const k = keep[o.name]; if (!k) dead.push(o); else { o.position.x = k[0]; o.position.z = k[1]; o.rotation.y = k[2]; } });
  dead.forEach(o => o.parent && o.parent.remove(o)); }
// a real drinking glass on the desk (the answer's payoff)
const glassProfile = [[0, 0], [.026, 0], [.027, .002], [.031, .088], [.0295, .0885], [.0255, .004], [0, .004]].map(([r, y]) => new THREE.Vector2(r, y));
const realGlass = new THREE.Mesh(new THREE.LatheGeometry(glassProfile, 48), new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 0, roughness: .04, transmission: 1, thickness: .003, ior: 1.5, transparent: true, envMapIntensity: 1.4, side: THREE.DoubleSide }));
const realWater = new THREE.Mesh(new THREE.CylinderGeometry(.0278, .0262, .048, 48), new THREE.MeshPhysicalMaterial({ color: '#cfeef5', roughness: .02, transmission: .95, thickness: .05, ior: 1.33, transparent: true }));
realWater.position.y = .028; realGlass.add(realWater);
realGlass.position.set(.205, 0, .3); realGlass.castShadow = true; scene.add(realGlass);

// ---------- book + page art ----------
const book = makeBook(coverCanvases()); scene.add(book.root);
const PW = 2048, PH = Math.round(2048 * BD / BW);
const gx = xm => (xm / BW + .5) * PW, gz = zm => zm / BD * PH;
function page(fn) { const c = cv(PW, PH), x = c.getContext('2d'); fn(x); x.save(); x.globalAlpha = .65; x.fillStyle = x.createPattern(GRAIN, 'repeat'); x.fillRect(0, 0, PW, PH); x.restore(); return texOf(c); }
const grad = (x, stops, h = PH) => { const g = x.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(0, 0, PW, PH); };
const PG_ = {
  kitchenSky: page(x => { paperFill(x, PW, PH, '#f6ebd9', 2); for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? 'rgba(242,179,61,.28)' : 'rgba(255,255,255,.15)'; x.fillRect(i * PW / 12, 0, PW / 12, PH); } x.fillStyle = '#e5533d'; x.fillRect(0, PH * .9, PW, PH * .1); }),
  kitchenGround: page(x => { const n = 8, s = PW / n; for (let i = 0; i < n; i++) for (let j = 0; j < Math.ceil(PH / s); j++) { x.fillStyle = (i + j) % 2 ? '#f6ebd9' : '#3f8f8a'; x.fillRect(i * s, j * s, s, s); } }),
  beachSky: page(x => { grad(x, [[0, '#1f2a44'], [.55, '#33416a'], [1, '#5fa3b8']]); const R = mulberry(5); for (let i = 0; i < 80; i++) { x.beginPath(); x.arc(R() * PW, R() * PH * .6, 3 + R() * 5, 0, TAU); x.fillStyle = 'rgba(255,240,200,.8)'; x.fill(); } }),
  beachGround: page(x => { grad(x, [[0, '#5fb3c9'], [.22, '#5fb3c9'], [.27, '#f6ebd9'], [.3, '#eccb8c'], [1, '#e2bb76']]); const R = mulberry(8); for (let i = 0; i < 500; i++) { x.beginPath(); x.arc(R() * PW, PH * (.3 + R() * .7), 3 + R() * 4, 0, TAU); x.fillStyle = 'rgba(150,100,50,.25)'; x.fill(); } }),
  oldSky: page(x => { grad(x, [[0, '#f2b33d'], [1, '#f6d58f']]); x.fillStyle = 'rgba(229,83,61,.18)'; for (let i = 0; i < 6; i++) x.fillRect(0, PH * (.15 + i * .14), PW, 10); }),
  oldGround: page(x => { paperFill(x, PW, PH, '#d9b27c', 4); x.strokeStyle = 'rgba(120,70,40,.35)'; x.lineWidth = 8; const s = 256; for (let j = 0; j < PH / s * 2; j++) for (let i = 0; i < PW / s + 1; i++) x.strokeRect(i * s - (j % 2) * s / 2, j * s / 2, s, s / 2); }),
  factorySky: page(x => { grad(x, [[0, '#f6ebd9'], [1, '#e9d9bb']]); x.fillStyle = 'rgba(31,42,68,.08)'; for (let i = 0; i < 9; i++) x.fillRect(i * PW / 9, 0, 12, PH); }),
  factoryGround: page(x => { paperFill(x, PW, PH, '#c9c4b8', 6); x.fillStyle = '#f2b33d'; for (let i = 0; i < 14; i++) { x.save(); x.translate(i * 170, PH * .9); x.rotate(-.6); x.fillRect(0, 0, 70, 200); x.restore(); } x.fillStyle = '#1f2a44'; x.fillRect(0, PH * .88, PW, 14); }),
  factsSky: page(x => { grad(x, [[0, '#1f2a44'], [1, '#3f4f7c']]); const R = mulberry(12); for (let i = 0; i < 60; i++) { x.beginPath(); x.arc(R() * PW, R() * PH, 3 + R() * 5, 0, TAU); x.fillStyle = 'rgba(242,179,61,.7)'; x.fill(); } }),
  factsGround: page(x => { grad(x, [[0, '#e2bb76'], [1, '#d0a560']]); const R = mulberry(14); for (let i = 0; i < 400; i++) { x.beginPath(); x.arc(R() * PW, R() * PH, 3 + R() * 4, 0, TAU); x.fillStyle = 'rgba(120,80,40,.25)'; x.fill(); } }),
};
const SPREAD = [['kitchenSky', 'kitchenGround'], ['beachSky', 'beachGround'], ['oldSky', 'oldGround'], ['factorySky', 'factoryGround'], ['factsSky', 'factsGround'], ['kitchenSky', 'kitchenGround']].map(([s, g]) => ({ sky: PG_[s], ground: PG_[g] }));

// ---------- pop-up pieces ----------
// every piece has its own in/out time; ground pieces hinge at their bottom edge, rising back to front; hung pieces drop on strings
const POPS = [], EV = [];
function pop(item, x, z, tIn, tOut, o = {}) {
  const g = new THREE.Group(); g.position.set(x, o.y || 0, z);
  const m = cutMesh(item, o); if (o.flip) m.scale.x = -1; g.add(m); (o.parent || book.stage).add(g);
  const d = o.noDelay ? 0 : z * 1.1;
  const r = { g, m, tIn: tIn + d, tOut: tOut + (o.noDelay ? 0 : (BD - z) * .4), dir: o.dir ?? (z < .12 ? -1 : 1), sway: o.sway || 0, ph: x * 40, hang: o.hang, y0: o.y || 0, scaleIn: o.scaleIn };
  POPS.push(r); if (tIn < DUR) EV.push({ t: r.tIn + .12, type: o.hang ? 'drop' : 'pop', z }); if (tOut < DUR) EV.push({ t: r.tOut, type: 'fold' });
  return r;
}
function hang(item, x, y, z, tIn, tOut, o = {}) {   // on the backdrop (book.sky frame), dropping on two strings
  const r = pop(item, x, z, tIn, tOut, { ...o, parent: book.sky, y, hang: true, noDelay: true });
  const len = .5;
  for (const k of [-.3, .3]) { const th = thread(len); th.position.set(item.w * k, item.h * (1 - item.ay), -.001); r.g.add(th); }
  return r;
}
function riseOf(r, t) { return back(seg(t, r.tIn, r.tIn + .5), 1.7) * (1 - eio(seg(t, r.tOut, r.tOut + .4))); }
function updatePops(t) {
  for (const r of POPS) {
    const k = riseOf(r, t); r.g.visible = k > .002; if (!r.g.visible) continue;
    if (r.hang) { const s = t - r.tIn, drop = s < 0 ? 0 : spring(s, 5, .42); r.g.position.y = r.y0 + (1 - drop) * .3 + ss(seg(t, r.tOut, r.tOut + .5)) * .35; r.g.visible = t < r.tOut + .5; r.m.rotation.z = Math.sin(t * 1.4 + r.ph) * .025 * (1 - clamp(s * .3)); }
    else if (r.scaleIn) { r.g.scale.setScalar(Math.max(k, .001)); }
    else r.g.rotation.x = r.dir * (Math.PI / 2) * (1 - k);
    if (r.sway) r.m.rotation.z = Math.sin(t * 1.6 + r.ph) * r.sway * clamp(k);
  }
}
const swap = (list, t, times) => { let i = 0; for (let k = 0; k < times.length; k++) if (t >= times[k]) i = k; list.forEach((r, k) => r.m.visible = k === i); };

// -- spread 0: the kitchen (question) --
const k0in = OPEN[1] - .2, k0out = FOLDT(0);
pop(A.window_(.13), -.045, .004, k0in, k0out, { parent: book.sky, y: .3, noDelay: true, dir: 1 });
const shelf0 = pop(A.shelf(.11), .085, .03, k0in, k0out);
const table0 = pop(A.kitchenTable(.14), .05, .12, k0in, k0out);
const jar0 = pop(A.paperGlass(.035, false), .07, .121, k0in + .1, k0out, { dir: 1 });
const parentQ = [pop(A.parent(.17, 'stand', {}), -.07, .2, k0in, k0out), pop(A.parent(.17, 'shrug', { eyes: 'wide', mouth: 'wavy', brows: 1 }), -.07, .2, k0in, k0out)];
const childQ = [pop(A.child(.115, 'ask', { mouth: 'open' }), .055, .24, k0in, k0out)];
const bubbleQ = hang(A.bubble(.15, ['How is', 'glass made?'], { tail: .7 }), .03, .25, .03, cap('02', 1) - .1, k0out);
// -- spread 1: the beach legend --
const b1in = SP(1) - .7, b1out = FOLDT(1);
const moon1 = hang(A.moon(.035), .08, .34, .02, b1in + .2, cap('03', 2) + .2);
const sun1 = pop(A.sunDisc(.03), -.07, .03, cap('03', 2), b1out, { parent: book.sky, y: .2, noDelay: true }); sun1.hang = false; sun1.rise = true;
for (let k = 0; k < 3; k++) pop(A.waveStrip(.31, .02 + k * .004, ['#8fd3e4', '#6cbcd4', '#4aa3be'][k], ['#6cbcd4', '#4aa3be', '#2f86a6'][k], 40 + k, 6), 0, .02 + k * .025, b1in, b1out, { dir: -1 });
hang(A.star(.012), -.1, .36, .02, b1in + .3, cap('03', 2) + .2); hang(A.star(.009), -.03, .38, .02, b1in + .45, cap('03', 2) + .2); hang(A.star(.01), .02, .33, .02, b1in + .6, cap('03', 2) + .2);
const boat1 = pop(A.boat(.07), -.08, .1, b1in, cap('04', 1));
const legend = [pop(A.sailor(.09, 3), -.085, .2, b1in, cap('04', 1)), pop(A.sailor(.085, 8, C.tomato), .085, .21, b1in, cap('04', 1), { flip: true }), pop(A.campfire(.075), 0, .23, b1in, cap('04', 1))];
const fire1 = pop(A.flame(.065), 0, .231, b1in + .1, cap('04', 1), { dir: 1 });
const glints1 = pop(A.sandPile(.09, .03, C.sand, C.sandS, 5, true), 0, .3, cap('03', 3), cap('04', 1));
const realSecret = [pop(A.sandPile(.09, .045, C.sand, C.sandS, 9), -.075, .24, cap('04', 3) + .1, b1out), pop(A.plusCard(.04), 0, .25, cap('04', 4), b1out), pop(A.flame(.075), .075, .25, cap('04', 4) + .35, b1out)];
// -- spread 2: the olden days --
const o2in = SP(2) - .7, o2out = FOLDT(2);
pop(A.arch(.09), -.1, .02, o2in, o2out); pop(A.arch(.09), .1, .02, o2in, o2out); pop(A.sunDisc(.04), .06, .006, o2in, o2out, { parent: book.sky, y: .3, noDelay: true, dir: 1 });
const beads = hang(A.beadString(.24), 0, .2, .06, S['05'] - .1, S['06'] - .2);
const blower = pop(A.glassblower(.16), -.07, .2, S['06'] - .3, o2out);
const pipe2 = pop(A.pipe(.12), -.072, .201, S['06'] - .1, o2out, { y: .126, scaleIn: true, noDelay: true });
const bub2 = pop(A.glowBlob(.014), .05, .2015, S['06'] + .2, o2out, { y: .126, scaleIn: true, noDelay: true });
const cups2 = pop(A.cupsBottles(.13), .07, .1, cap('06', 3), o2out);
const kiln2 = pop(A.furnace(.08), .08, .05, S['06'] - .3, o2out);
// -- spread 3: the factory (one machine per pull) --
const f3in = SP(3) - .7, f3out = FOLDT(3);
const wall3 = pop(A.factoryWall(.3), 0, .015, f3in, f3out, { dir: -1 });
const step = [S['08'] - .2, S['09'] - .2, S['10'] - .2, S['11'] - .2, f3out];
const st1 = [pop(A.hopper(.13), 0, .14, step[0], step[1] - .3), pop(A.ingredient(.05, 'SAND', C.sand), -.1, .23, step[0] + .1, step[1] - .3), pop(A.ingredient(.05, 'SODA ASH', '#ffffff', '#e9e4da'), -.035, .25, step[0] + .5, step[1] - .3), pop(A.ingredient(.05, 'LIMESTONE', '#d9d4c7', '#b9b3a6'), .035, .25, step[0] + .9, step[1] - .3), pop(A.ingredient(.05, 'OLD GLASS', C.glass, C.glass, true), .1, .23, cap('08', 1), step[1] - .3)];
const st2 = [pop(A.furnace(.15), 0, .14, step[1], step[2] - .3), pop(A.thermometer(.08), .105, .22, cap('09', 1), step[2] - .3)];
const st3 = [pop(A.tinBath(.26), 0, .17, step[2], step[3] - .3)];
const ribbon3 = pop(A.glassRibbon(.24), .12, .171, step[2] + .4, step[3] - .3, { y: .028, scaleIn: true, noDelay: true });
const st4 = [pop(A.coolingRack(.25), 0, .17, step[3], f3out), pop(A.crack(.045), .1, .25, cap('11', 1), f3out)];
const tab3 = pop(A.pullTab(.06, 'PULL'), .13, .36, f3in, f3out, { dir: 1, noDelay: true });
// -- spread 4: fun facts --
const x4in = SP(4) - .7, x4out = FOLDT(4);
const fact = [S['12'], S['13'], S['14'], x4out];
const fx1 = [pop(A.sandPile(.2, .04, C.sand, C.sandS, 21), 0, .22, fact[0] - .3, fact[1] - .2), pop(A.fulgurite(.08), 0, .222, fact[0] + .6, fact[1] - .2, { y: -.0, dir: 1 })];
const bolt4 = hang(A.lightning(.17), .0, .06, .2, fact[0] + .35, fact[0] + 1.2);
const fx2 = [pop(A.volcano(.2), 0, .12, fact[1] - .1, fact[2] - .2), pop(A.obsidian(.07), .04, .25, cap('13', 1) - .2, fact[2] - .2)];
const fx3 = [pop(A.recycle(.13), 0, .14, fact[2] - .1, x4out, { y: .07, scaleIn: true, noDelay: true }), pop(A.bottle(.07, '#6fae7a'), -.02, .2, fact[2], x4out), pop(A.bottle(.06, '#5f8fc9'), .035, .22, fact[2] + .25, x4out)];
// -- spread 5: kitchen again (the answer) + end --
const k5in = SP(5) - .7;
pop(A.window_(.13), -.045, .004, k5in, 1e9, { parent: book.sky, y: .3, noDelay: true, dir: 1 });
pop(A.shelf(.11), .085, .03, k5in, S['16'] + .4);
pop(A.kitchenTable(.14), .05, .12, k5in, S['16'] + .4);
const glass5 = pop(A.paperGlass(.05), .07, .121, cap('15', 1), 1e9, { dir: 1 });
const parentA = pop(A.parent(.17, 'explain', { eyes: 'happy', mouth: 'open' }), -.07, .2, k5in, S['16'] + .4);
const childA = pop(A.child(.115, 'happy', { eyes: 'happy', mouth: 'open' }), .055, .24, k5in, S['16'] + .4);
const bubbleA = hang(A.bubble(.16, ['Melt sand.', 'Shape it.', 'Cool it!'], { tail: .3, ratio: .8, col: C.tomato }), .03, .23, .03, cap('15', 1), S['16'] - .3);
hang(A.bubble(.2, ['Big kid questions.', 'Short answers you can use.'], { ratio: .32, tail: -5, col: '#f6ebd9', fs: 70, bg: '#1f2a44' }), 0, .085, .035, S['16'] + 1.6, 1e9);
const endSign = hang(A.bubble(.24, ['FOLLOW • LIKE', 'SUBSCRIBE'], { ratio: .5, tail: -5, col: C.tomato, face: '"Alfa Slab One"', weight: 400 }), 0, .2, .03, S['16'] + .9, 1e9);

// ---------- lights ----------
const key = new THREE.DirectionalLight('#fff3e0', 2.4); key.position.set(-.35, .7, .85); key.target.position.set(0, .05, .18);
key.castShadow = true; key.shadow.mapSize.set(4096, 4096); key.shadow.bias = -.00008; key.shadow.normalBias = .0003; key.shadow.radius = 4;
Object.assign(key.shadow.camera, { left: -.35, right: .35, top: .4, bottom: -.3, near: .1, far: 3 }); scene.add(key, key.target);
const lampSpot = new THREE.SpotLight('#ffd9a0', 1.2, 3, .7, .6, 2); lampSpot.position.set(-.26, .4, .2); lampSpot.target.position.set(.02, 0, .2); scene.add(lampSpot, lampSpot.target);
const hemi = new THREE.HemisphereLight('#dfe9ff', '#caa27a', .6); scene.add(hemi);
const furnaceGlow = new THREE.PointLight('#ff8a2a', 0, .4, 2); furnaceGlow.position.set(0, PG + .05, .25); scene.add(furnaceGlow);

// ---------- particles ----------
function spriteTex(fn, n = 64) { const c = cv(n, n), x = c.getContext('2d'); fn(x, n); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const starTex = spriteTex((x, n) => { x.translate(n / 2, n / 2); x.fillStyle = '#fff'; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = i % 2 ? n * .1 : n * .48; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); }, 128);
const puffTex = spriteTex((x, n) => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, cx = n / 2 + Math.cos(a) * n * .15, cy = n / 2 + Math.sin(a) * n * .15, g = x.createRadialGradient(cx, cy, 0, cx, cy, n * .3); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, n, n); } }, 128);
const quad = new THREE.PlaneGeometry(1, 1), camQ = new THREE.Quaternion(), eul = new THREE.Euler();
const addMat = (map, col) => new THREE.MeshBasicMaterial({ map, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
const bill = fn => (i, t) => { const p = fn(i, t); if (p) { eul.setFromQuaternion(camQ); p.rx = eul.x; p.ry = eul.y; p.rz = eul.z + (p.spin || 0); } return p; };
const PS = [];
const sparkleBurst = (t0s, n, col, area) => { const ps = particles(quad, addMat(starTex, col), n, bill((i, t) => {
  const R = mulberry(i * 13 + 5), t0 = t0s[i % t0s.length] + R() * .9, life = .9 + R() * .8, k = (t - t0) / life; if (k < 0 || k > 1) return null;
  return { x: lerp(area[0], area[1], R()), y: area[4] + k * (.05 + R() * .06), z: lerp(area[2], area[3], R()), s: .006 * Math.sin(k * Math.PI) * (.5 + R()), spin: t * 2 + i };
})); book.stage.add(ps); PS.push(ps); };
sparkleBurst([OPEN[0] + .4], 70, new THREE.Color(2.4, 1.9, .9), [-.13, .13, .05, .35, 0]);                 // book opens
sparkleBurst([cap('03', 3)], 30, new THREE.Color(1.6, 2.2, 2.4), [-.04, .04, .29, .31, .01]);              // glass in the sand
sparkleBurst([cap('15', 1)], 40, new THREE.Color(1.6, 2.2, 2.4), [.05, .09, .1, .14, .03]);                // the answer's glass
sparkleBurst([fact[0] + .6], 30, new THREE.Color(2.4, 2.2, 1.2), [-.03, .03, .21, .23, .01]);              // lightning glass
const embers = particles(quad, addMat(starTex, new THREE.Color(2.6, 1.2, .4)), 30, bill((i, t) => {
  const on = (t > SP(1) - .5 && t < cap('04', 1)) || (t > step[1] && t < step[2] - .3); if (!on) return null;
  const R = mulberry(i * 7 + 2), per = 1.2 + R(), k = ((t + R() * per) % per) / per, fz = t < step[0] ? .231 : .2, fy = t < step[0] ? .03 : .05;
  return { x: (R() - .5) * .03 + Math.sin(k * 8 + i) * .006, y: fy + k * .08, z: fz, s: .003 * (1 - k) };
})); book.stage.add(embers); PS.push(embers);
const smoke = particles(quad, new THREE.MeshBasicMaterial({ map: puffTex, transparent: true, depthWrite: false, color: '#f6ebd9', opacity: .8 }), 14, bill((i, t) => {
  if (t < f3in + .6 || t > f3out) return null;
  const R = mulberry(i * 5 + 1), per = 3, k = ((t + i * per / 14) % per) / per;
  return { x: .108 + k * .04, y: .19 + k * .12, z: .012, s: .02 + k * .04 };
})); book.stage.add(smoke); PS.push(smoke);

// ---------- camera ----------
// keys: [t, [cx, cy, cz, tx, ty, tz, fov, aperture]] in world metres; each array is one continuous shot (a new array = a cut)
const V = (cx, cy, cz, tx, ty, tz, fov = 34, ap = 2.2) => [cx, cy, cz, tx, ty, tz, fov, ap];
const WIDE = (tx = 0, tz = .16) => V(tx * .5, .36, 1.05, tx, .115, tz, 38, 1.4);            // the whole spread, book edges and desk in frame
const TURN = V(0, .55, 1.0, 0, .08, .2, 38, 1.2);                                        // pulled up and back for the page turn
const SHOTS = [
  [[0, V(0, .95, .45, 0, 0, .2, 30, 1)], [.9, V(0, .66, .66, 0, .02, .2, 34, 1.2)], [OPEN[1] + .4, WIDE()], [S['02'] + 2.2, WIDE(.01)], [cap('02', 1) + .6, V(0.02, 0.27, 0.95, 0.02, 0.11, 0.14, 35, 1.8)], [TURNS[0][0], V(0.01, 0.3, 0.95, 0.01, 0.125, 0.15, 36, 1.6)]],
  [[TURNS[0][0] + .01, TURN], [TURNS[0][1] + .2, V(-0.02, 0.3, 0.98, 0, 0.095, 0.18, 36, 1.6)], [S['04'], V(0.02, 0.3, 0.95, 0, 0.085, 0.19, 36, 1.6)], [cap('04', 3), V(0, 0.3, 0.85, 0, 0.035, 0.24, 34, 1.8)], [TURNS[1][0], V(0, 0.3, 0.85, 0, 0.035, 0.24, 34, 1.8)]],
  [[TURNS[1][0] + .01, TURN], [TURNS[1][1] + .2, V(0, 0.28, 0.78, 0, 0.155, 0.1, 34, 2)], [S['06'] - .4, V(0, 0.28, 0.76, 0, 0.155, 0.1, 34, 2)], [S['06'] + .4, V(-0.02, 0.24, 0.86, -0.01, 0.085, 0.16, 34, 1.8)], [cap('06', 3), WIDE(.01)], [TURNS[2][0], WIDE(.01)]],
  [[TURNS[2][0] + .01, TURN], [S['07'], V(0, 0.38, 1.1, 0, 0.105, 0.14, 38, 1.4)], [S['08'] - .3, V(0, 0.3, 0.92, 0, 0.065, 0.2, 36, 1.6)], [S['11'] + 2, V(0, 0.3, 0.9, 0, 0.065, 0.2, 36, 1.6)], [TURNS[3][0], V(0, 0.3, 0.92, 0, 0.065, 0.2, 36, 1.6)]],
  [[TURNS[3][0] + .01, TURN], [TURNS[3][1] + .2, V(0, 0.3, 0.9, 0, 0.085, 0.18, 36, 1.6)], [TURNS[4][0], V(0, 0.3, 0.88, 0, 0.085, 0.18, 36, 1.6)]],
  [[TURNS[4][0] + .01, TURN], [TURNS[4][1] + .2, WIDE(.02)], [cap('15', 1) + 1, V(0.06, 0.27, 0.9, 0.1, 0.065, 0.22, 34, 2)], [cap('15', 3), V(.2, .22, .86, .12, .05, .24, 34, 2.2)], [S['16'], V(.2, .22, .86, .12, .05, .24, 34, 2.2)], [S['16'] + .8, V(0, 0.38, 1.1, 0, 0.135, 0.15, 38, 1.3)], [DUR, V(0, 0.42, 1.18, 0, 0.145, 0.14, 38, 1.2)]],
];
const DIST = parseFloat(Q.get('dist') || '1');
const camTracks = SHOTS.map(k => ({ t0: k[0][0], f: track(k) }));
function camAt(t) { let s = camTracks[0]; for (const c of camTracks) if (t >= c.t0) s = c; const v = s.f(t), d = s.t0 > 0 ? DIST : 1, tg = new THREE.Vector3(v[3], v[4], v[5]); return { pos: new THREE.Vector3(v[0], v[1], v[2]).sub(tg).multiplyScalar(d).add(tg), tgt: new THREE.Vector3(v[3], v[4], v[5]), fov: v[6], aper: v[7] }; }

// ---------- HUD: captions, labels ----------
const LABELS = [[S['05'] - .3, S['06'] - .2, 'THE OLDEN DAYS', 'about 4,500 years ago'], [S['06'] - .2, TURNS[2][0], 'THE OLDEN DAYS', 'about 2,000 years ago'],
  [S['08'] - .2, S['09'] - .2, 'STEP 1', 'Mix'], [S['09'] - .2, S['10'] - .2, 'STEP 2', 'Melt ~1,500°C'], [S['10'] - .2, S['11'] - .2, 'STEP 3', 'Float on tin'], [S['11'] - .2, TURNS[3][0], 'STEP 4', 'Cool slowly'],
  [S['12'] - .3, S['13'] - .2, 'FUN FACT #1', 'Lightning glass'], [S['13'] - .2, S['14'] - .2, 'FUN FACT #2', 'Volcano glass'], [S['14'] - .2, TURNS[4][0], 'FUN FACT #3', 'Recycle forever']]
  .map(([t0, t1, a, b]) => ({ t0, t1, img: A.hangTag(.1, a, b).c }));
function wrap(x, text, maxW) { const ws = text.split(' '), out = []; let cur = ''; for (const w of ws) { const t = cur ? cur + ' ' + w : w; if (x.measureText(t).width > maxW && cur) { out.push(cur); cur = w; } else cur = t; } if (cur) out.push(cur); return out; }
const CAPS = TL.lines.flatMap(l => l.caps.map(([a, b, s], i) => ({ t0: a, t1: i === l.caps.length - 1 ? b + .25 : b, s, ans: l.id === '15' && i >= 1, title: l.id === '01' })));
function drawCaption(x, t) {
  const c = CAPS.find(c => t >= c.t0 - .05 && t < c.t1); if (!c) return;
  const a = eo((t - c.t0 + .05) / .18), fs = c.title ? 84 : 62;
  x.save(); x.font = `${c.title ? '400' : '900'} ${fs}px ${c.title ? '"Alfa Slab One"' : 'Nunito'}`; const lines = wrap(x, c.s, W - 200), lh = fs * 1.2;
  const bh = lines.length * lh + 56, by = 1520 - bh + (1 - a) * 24;
  x.globalAlpha = a; x.shadowColor = 'rgba(20,20,30,.35)'; x.shadowBlur = 18; x.shadowOffsetY = 6;
  const R = mulberry(c.s.length); x.beginPath(); x.moveTo(50, by); for (let i = 1; i <= 24; i++) x.lineTo(50 + (W - 100) * i / 24, by + (R() - .5) * 8); for (let i = 1; i <= 24; i++) x.lineTo(W - 50 + (R() - .5) * 8, by + bh * i / 24); for (let i = 24; i >= 0; i--) x.lineTo(50 + (W - 100) * i / 24, by + bh + (R() - .5) * 8); x.closePath();
  x.fillStyle = c.title ? '#1f2a44' : 'rgba(246,235,217,.96)'; x.fill(); x.shadowBlur = 0; x.shadowOffsetY = 0;
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = c.title ? C.mustard : c.ans ? C.tomato : INK;
  lines.forEach((l, i) => x.fillText(l, W / 2, by + 28 + lh * (i + .5)));
  x.restore();
}
function drawLabels(x, t) {
  for (const L of LABELS) {
    if (t < L.t0 || t > L.t1 + .3) continue;
    const k = back(seg(t, L.t0, L.t0 + .4), 1.6) * (1 - ss(seg(t, L.t1, L.t1 + .3))), sw = Math.sin((t - L.t0) * 5) * .06 * Math.exp(-(t - L.t0) * 1.5);
    const w = 470, h = w * L.img.height / L.img.width, px = 60, py = 150 - (1 - k) * 260;
    x.save(); x.translate(px + w / 2, py - 60); x.rotate(sw - .02);
    x.strokeStyle = '#6b5a4a'; x.lineWidth = 3; for (const s of [-.32, .32]) { x.beginPath(); x.moveTo(s * w, -400); x.lineTo(s * w, 70); x.stroke(); }
    x.shadowColor = 'rgba(20,20,30,.3)'; x.shadowBlur = 14; x.shadowOffsetY = 6; x.drawImage(L.img, -w / 2, 60, w, h); x.restore();
  }
}

// ---------- events for the mixer ----------
EV.push({ t: .55, type: 'slam' }, { t: OPEN[0], type: 'creak' });
TURNS.forEach(([a, b]) => EV.push({ t: a + .45, type: 'swish' }));
[step[1], step[2], step[3]].forEach(t0 => EV.push({ t: t0 - .25, type: 'tab' }));
EV.push({ t: fact[0] + .35, type: 'thunder' }, { t: cap('15', 3) + .3, type: 'clink' }, { t: cap('03', 3) + .2, type: 'sparkle' }, { t: cap('15', 1), type: 'sparkle' });
EV.sort((a, b) => a.t - b.t);

// ---------- render ----------
const tmp = new THREE.Vector3();
window.render = function (t) {
  // book: lands closed, then swings open on "WHAT"
  const land = 1 - eo(seg(t, 0, .5)), bounce = Math.sin(seg(t, .5, .8) * Math.PI) * .006;
  book.root.position.y = land * .12 + bounce;
  book.setOpen(Math.PI / 2 * back(seg(t, OPEN[0], OPEN[1]), 1.2));
  let spread = 0; for (let i = 0; i < TURNS.length; i++) if (t >= TURNS[i][0] + .45) spread = i + 1;
  let turning = -1; for (let i = 0; i < TURNS.length; i++) if (t >= TURNS[i][0] + .45 && t < TURNS[i][1] - .3) turning = i;
  book.groundMat.map = SPREAD[spread].ground; book.groundMat.needsUpdate = true;
  book.backMat.map = SPREAD[turning >= 0 ? turning : spread].sky; book.backMat.needsUpdate = true;
  if (turning >= 0) {
    const a = TURNS[turning][0] + .45, b = TURNS[turning][1] - .3, Lf = book.leafFront.material, Lb = book.leafBack.material;
    Lf.map = Lf.emissiveMap = SPREAD[turning].ground; Lb.map = Lb.emissiveMap = SPREAD[turning + 1].sky; Lf.needsUpdate = Lb.needsUpdate = true;
    book.setLeaf(eio(seg(t, a, b)));
  } else book.setLeaf(0);
  updatePops(t);
  // choreography
  swap(parentQ, t, [0, cap('02', 2) - .1]);
  fire1.m.scale.set(1 + Math.sin(t * 13) * .06, 1 + Math.sin(t * 9 + 1) * .1, 1);
  realSecret[2].m.scale.set(1 + Math.sin(t * 11) * .05, 1 + Math.sin(t * 8) * .08, 1);
  if (sun1.rise) { const k = ss(seg(t, cap('03', 2), cap('03', 2) + 1.4)); sun1.g.position.y = lerp(.02, .22, k); sun1.g.visible = t > cap('03', 2) && t < b1out + .3; sun1.g.rotation.x = 0; sun1.m.rotation.z = t * .2; }
  // blowing a bubble: the glow grows on the pipe, then cools
  { const k = ss(seg(t, S['06'] + .6, cap('06', 2) + 1)); bub2.m.scale.setScalar(.5 + k * .9); }
  // factory: tab slides out on each pull; tin ribbon slides out of the furnace side
  tab3.g.position.x = .13 + [step[1], step[2], step[3]].reduce((s, t0) => s + back(seg(t, t0 - .35, t0 - .05), 2) * .012, 0);
  ribbon3.m.position.x = lerp(.0, -.1, ss(seg(t, step[2] + .4, step[2] + 3.5)));
  furnaceGlow.intensity = (t > step[1] && t < step[2] - .3 ? 1 : 0) * (.06 + Math.sin(t * 7) * .01) + (t > SP(1) - .5 && t < cap('04', 1) ? .025 + Math.sin(t * 13) * .006 : 0);
  furnaceGlow.position.set(0, PG + .05, t < step[0] ? .24 : .2);
  // fact 3: recycle arrows turn
  fx3[0].m.rotation.z = -t * 1.2;
  // lights
  const night = (t > TURNS[0][1] - .5 && t < cap('03', 2) + .8 ? 1 - ss(seg(t, cap('03', 2), cap('03', 2) + 1.2)) : 0) + (t > TURNS[3][1] - .5 && t < TURNS[4][0] + .5 ? .5 : 0);
  const flash = Math.exp(-Math.max(0, t - fact[0] - .35) * 9) * (t > fact[0] + .35 ? 1 : 0);
  key.intensity = 2.4 - night * 1.1 + flash * 4; key.color.set(night > .4 ? '#c9d6ff' : '#fff3e0');
  hemi.intensity = .6 - night * .25; lampSpot.intensity = 1.2 + night * .8;
  scene.environmentIntensity = .45; scene.backgroundIntensity = .32;
  // camera
  const Cm = camAt(t);
  cam.position.copy(Cm.pos); cam.fov = Cm.fov; cam.lookAt(Cm.tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); camQ.copy(cam.quaternion);
  post.dof.focus = Cm.pos.distanceTo(Cm.tgt); post.dof.aper = Cm.aper; post.dof.maxCoc = 12;
  post.vig.uniforms.warm.value = .1; post.bloom.strength = .2 + flash * .8;
  for (const p of PS) p.userData.update(t);
  scene.updateMatrixWorld(true); post.composer.render();
  // overlay
  OX.clearRect(0, 0, W, H);
  drawLabels(OX, t); drawCaption(OX, t);
  if (flash > .02) { OX.fillStyle = `rgba(255,250,220,${flash * .5})`; OX.fillRect(0, 0, W, H); }
  const fade = 1 - seg(t, 0, .25) * (1 - seg(t, DUR - 1, DUR)); if (fade > .001) { OX.fillStyle = `rgba(20,20,30,${fade})`; OX.fillRect(0, 0, W, H); }
};
window.DUR = DUR; window.EV = EV;
window.TEXTS = t => { const c = CAPS.find(c => t >= c.t0 && t < c.t1); return c ? [{ id: c.s, text: c.s, x0: 50, y0: 1300, x1: W - 50, y1: 1520 }] : []; };
window.render(0);
window.READY = true;
