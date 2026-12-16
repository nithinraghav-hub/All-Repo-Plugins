// Pop-up book: spine at the far end (z=0); the cover flips back to 90° and stands up as the stage backdrop
import * as THREE from 'three';
import { cv, paperFill, GRAIN } from './paper.js';
import { mulberry, clamp } from './lib.js';

export const BW = 0.30, BD = 0.40;   // portrait book for a 9:16 frame       // page width (x) × depth (z)
export const BT = 0.0035, HB = 0.014;    // cover-board thickness, thickness of half the page block
export const PG = BT + HB;               // height of the lower half's page surface

export function texOf(c, o = {}) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = o.linear ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  return t;
}

// page edges (thin horizontal lines)
function edgeCanvas() {
  const c = cv(512, 64), x = c.getContext('2d'); x.fillStyle = '#efe6d2'; x.fillRect(0, 0, 512, 64);
  const R = mulberry(9);
  for (let i = 0; i < 64; i += 1.3) { x.fillStyle = `rgba(150,130,100,${.08 + R() * .18})`; x.fillRect(0, i, 512, .6); }
  return c;
}

// cloth cover (ink navy) + mustard-foil title; also the roughness(g)/metalness(b) map
export function coverCanvases() {
  const w = 1536, h = Math.round(1536 * BD / BW), c = cv(w, h), x = c.getContext('2d'), m = cv(w, h), y = m.getContext('2d');
  x.fillStyle = '#26324f'; x.fillRect(0, 0, w, h);
  const R = mulberry(3);
  for (let i = 0; i < h; i += 3) { x.fillStyle = `rgba(0,0,0,${.05 + R() * .07})`; x.fillRect(0, i, w, 1.2); }
  for (let i = 0; i < w; i += 3) { x.fillStyle = `rgba(255,255,255,${.02 + R() * .04})`; x.fillRect(i, 0, 1.2, h); }
  y.fillStyle = 'rgb(0,235,0)'; y.fillRect(0, 0, w, h);
  const GOLD = '#f2b33d';
  const both = fn => { x.save(); fn(x, GOLD); x.restore(); y.save(); fn(y, 'rgb(0,90,255)'); y.restore(); };
  both((k, col) => { k.strokeStyle = col; k.lineWidth = 10; k.strokeRect(70, 70, w - 140, h - 140); k.lineWidth = 4; k.strokeRect(98, 98, w - 196, h - 196); });
  both((k, col) => { k.fillStyle = col; k.textAlign = 'center'; k.textBaseline = 'alphabetic';
    k.font = '150px "Alfa Slab One"'; k.fillText('Wait,', w / 2, h * .2);
    k.font = '128px "Alfa Slab One"'; k.fillText('they asked', w / 2, h * .3); k.fillText('you', w / 2, h * .39);
    k.font = '250px "Alfa Slab One"'; k.fillText('WHAT?!', w / 2, h * .55);
    k.font = '800 60px Nunito'; k.fillText('BIG KID QUESTIONS', w / 2, h * .9); });
  // tomato medallion with a glass icon
  const cx = w / 2, cy = h * .72, r = 170;
  x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fillStyle = '#e5533d'; x.fill();
  both((k, col) => { k.beginPath(); k.arc(cx, cy, r + 18, 0, Math.PI * 2); k.lineWidth = 12; k.strokeStyle = col; k.stroke(); });
  x.fillStyle = '#f6ebd9'; x.beginPath(); x.moveTo(cx - 70, cy - 95); x.lineTo(cx + 70, cy - 95); x.lineTo(cx + 52, cy + 95); x.lineTo(cx - 52, cy + 95); x.closePath(); x.fill();
  x.fillStyle = '#e5533d'; x.font = '150px "Alfa Slab One"'; x.textAlign = 'center'; x.fillText('?', cx, cy + 60);
  y.save(); y.beginPath(); y.arc(cx, cy, r, 0, Math.PI * 2); y.fillStyle = 'rgb(0,200,0)'; y.fill(); y.restore();
  return { c, m };
}

export function makeBook(cover) {
  const root = new THREE.Group();
  const cloth = new THREE.MeshStandardMaterial({ color: '#26324f', roughness: .85 });
  const edge = texOf(edgeCanvas()); edge.wrapS = edge.wrapT = THREE.RepeatWrapping;
  const edgeMat = new THREE.MeshStandardMaterial({ map: edge, roughness: .95 });
  const pageTop = new THREE.MeshStandardMaterial({ color: '#f3ead6', roughness: .95 });

  // lower half: cover board + page block
  const lb = new THREE.Mesh(new THREE.BoxGeometry(BW + .012, BT, BD + .006), cloth); lb.position.set(0, BT / 2, BD / 2 + .002);
  const lp = new THREE.Mesh(new THREE.BoxGeometry(BW, HB, BD - .002), [edgeMat, edgeMat, pageTop, pageTop, edgeMat, edgeMat]); lp.position.set(0, BT + HB / 2, BD / 2);
  for (const m of [lb, lp]) { m.castShadow = m.receiveShadow = true; root.add(m); }
  // spine
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(PG, PG, BW + .012, 24, 1, false, Math.PI, Math.PI), cloth);
  spine.rotation.z = Math.PI / 2; spine.position.set(0, PG, -.001); spine.castShadow = true; root.add(spine);

  const hinge = new THREE.Group(); hinge.position.set(0, PG, 0); root.add(hinge);
  const upper = new THREE.Group(); hinge.add(upper);
  const open = new THREE.Group(); open.rotation.x = Math.PI / 2; upper.add(open);
  // open-state coordinates (open frame = world orientation when standing up): backdrop page at z=0 facing +z, page block at z<0
  const up = new THREE.Mesh(new THREE.BoxGeometry(BW, BD - .002, HB), [edgeMat, edgeMat, edgeMat, edgeMat, pageTop, pageTop]); up.position.set(0, BD / 2, -HB / 2);
  const ub = new THREE.Mesh(new THREE.BoxGeometry(BW + .012, BD + .006, BT), cloth); ub.position.set(0, BD / 2 + .002, -HB - BT / 2);
  const coverTex = texOf(cover.c), mr = texOf(cover.m, { linear: true });
  const coverMat = new THREE.MeshStandardMaterial({ map: coverTex, roughnessMap: mr, metalnessMap: mr, roughness: 1, metalness: 1 });
  const cp = new THREE.Mesh(new THREE.PlaneGeometry(BW + .008, BD + .002), coverMat); cp.rotation.x = Math.PI; cp.position.set(0, BD / 2 + .002, -HB - BT - .0003);
  for (const m of [up, ub, cp]) { m.castShadow = m.receiveShadow = true; open.add(m); }

  // ground page (stage frame) and backdrop page (open frame), with the gutter curve
  const groundGeo = new THREE.PlaneGeometry(BW - .006, BD - .004, 1, 30); groundGeo.rotateX(-Math.PI / 2); groundGeo.translate(0, 0, BD / 2);
  gutter(groundGeo, 'z');
  const groundMat = new THREE.MeshStandardMaterial({ roughness: .92, color: '#ffffff' });
  const ground = new THREE.Mesh(groundGeo, groundMat); ground.position.y = .0003; ground.receiveShadow = true;
  const stage = new THREE.Group(); hinge.add(stage); stage.add(ground);
  const backGeo = new THREE.PlaneGeometry(BW - .006, BD - .004, 1, 30); backGeo.translate(0, BD / 2, 0); gutter(backGeo, 'y');
  const backMat = new THREE.MeshStandardMaterial({ roughness: .92, color: '#ffffff' });
  const back = new THREE.Mesh(backGeo, backMat); back.position.z = .0003; back.receiveShadow = true; open.add(back);
  const sky = new THREE.Group(); open.add(sky);

  // page turn: one curved sheet, front = old ground, back = new sky
  const NS = 40, mkLeafGeo = () => { const g = new THREE.PlaneGeometry(BW - .008, 1, 1, NS); return g; };
  const lf = mkLeafGeo(), lb2 = mkLeafGeo();
  const leafFront = new THREE.Mesh(lf, new THREE.MeshStandardMaterial({ roughness: .92, side: THREE.FrontSide }));
  const leafBack = new THREE.Mesh(lb2, new THREE.MeshStandardMaterial({ roughness: .92, side: THREE.BackSide }));
  // UV: front has v=1 at the gutter; back has v=1 at the free edge (on top once standing)
  const uvF = lf.attributes.uv, uvB = lb2.attributes.uv;
  for (let i = 0; i < uvF.count; i++) { const v = uvF.getY(i); /* v:1 top row → s=0 */ uvB.setY(i, 1 - v); }
  uvB.needsUpdate = true;
  for (const m of [leafFront, leafBack]) { m.material.emissive = new THREE.Color(.42, .4, .38); m.castShadow = true; m.receiveShadow = true; m.visible = false; stage.add(m); }
  function setLeaf(u, bendAmt = .55) {
    const vis = u > 0 && u < 1; leafFront.visible = leafBack.visible = vis; if (!vis) return;
    const th = Math.PI / 2 * u, L = bendAmt * Math.sin(Math.PI * u);
    for (const g of [lf, lb2]) {
      const p = g.attributes.position, n = NS + 1;
      // PlaneGeometry vertex order: rows iy=0..NS (y from +0.5 to -0.5), 2 per row
      let zz = 0, yy = 0;
      const col = [];
      for (let iy = 0; iy <= NS; iy++) {
        const s = iy / NS;
        if (iy > 0) { const phi = th * (1 - L * (s - .5 / NS)) + (1 - u) * 0; zz += Math.cos(phi) * BD / NS; yy += Math.sin(phi) * BD / NS; }
        col.push([yy, zz]);
      }
      for (let iy = 0; iy <= NS; iy++) for (let ix = 0; ix < 2; ix++) { const k = iy * 2 + ix; p.setY(k, col[iy][0] + .0009); p.setZ(k, col[iy][1]); }
      p.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
    }
  }

  function setOpen(th) { upper.rotation.x = -th; }
  return { root, hinge, upper, open, stage, sky, ground, back, groundMat, backMat, leafFront, leafBack, setLeaf, setOpen, coverMat };
}

function gutter(g, axis) {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const d = axis === 'z' ? p.getZ(i) : p.getY(i), dip = -.0045 * Math.exp(-d / .012);
    if (axis === 'z') p.setY(i, p.getY(i) + dip); else p.setZ(i, p.getZ(i) + dip);
  }
  g.computeVertexNormals();
}
