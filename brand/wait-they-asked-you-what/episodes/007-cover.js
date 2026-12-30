// Cover for episode 007. Append to the .anim.js and draw with render.js --at 0 (this frame() replaces the film's).
function bigText(s, y, size, r) {
  at(540, y, r, 1, () => {
    g.font = `900 ${size}px Nunito`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(s).width + 90, h = size * 1.12;
    fill(torn(w, h, 12, 8), C.paper, { blur: 26 }); g.fillStyle = C.navy; g.fillText(s, 0, size * .04);
  });
}
function frame() {
  const pts = [[HX, 2050], [HX + 12, 1250], [HX, 940], [HX - 70, 790], [HX - 20, 660], [420, 560], [505, 545]];
  const m = mas(775, .66, { lean: .1, tail: .1, eyes: { lookX: -.95, lookY: -.15, wide: 1 }, brow: 1, mouth: 'big', L: { type: 'open', x: 620, y: 860, r: -.6, bend: 50 }, R: { type: 'open', x: 1005, y: 520, r: .4, s: 1.25, bend: -60 } });
  cam(1.02, 545, 900, () => { wall(FLOOR); ground(FLOOR, 1); under(0, { bend: 0, level: 9999, stink: { pts, s: 1.15 } }); m(); above(() => smell(pts, { s: 1.15, lx: 1, mouth: 'big' })); m.arms(); });
  bigText('MY TOILET', 1290, 150, -.025); bigText('STINKS!', 1480, 205, .015);
}
