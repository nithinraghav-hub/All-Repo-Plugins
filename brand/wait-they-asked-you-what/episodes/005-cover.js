// Cover for episode 005. Append to 005-why-one-cookie-became-two.anim.js and draw with render.js --at 0 (this frame() replaces the film's).
function bigText(s, y, size, r) {
  at(540, y, r, 1, () => {
    g.font = `900 ${size}px Nunito`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(s).width + 90, h = size * 1.12;
    fill(torn2(0, 0, w, h), C.paper, { rim: 0, blur: 26 }); g.fillStyle = C.navy; g.fillText(s, 0, size * .04);
  });
}
function frame() {
  const m = { x: 500, y: 1240, lean: .05, squash: .5, tail: .12, eyes: { push: .85, lidL: 0, lidR: 0, lookX: .1, lookY: .95, wide: 1 }, brow: 1, mouth: 'big',
    L: { type: 'open', x: 120, y: 1010, r: -.4, bend: 90 }, R: FIST };
  cam(1.17, 520, 998, () => room(0, { m, food: () => { cookie(REAL[0] - 30, REAL[1] + 14, 1.15); cookie(600, 1128, 1.2, { alpha: .93, ghost: true, face: 1, r: .1 }); } }));
  bigText('TWO', 1384, 210, -.03); bigText('COOKIES?', 1572, 186, .015);
}
