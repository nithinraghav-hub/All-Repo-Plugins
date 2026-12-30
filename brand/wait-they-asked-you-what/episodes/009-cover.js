// Cover for episode 009. Append to the .anim.js (rename the film's frame()) and draw with render.js --at 0.
function bigText(s, y, size, r) { at(540, y, r, 1, () => { g.font = `900 ${size}px Nunito`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(s).width + 90, h = size * 1.12; fill(torn(w, h, 12, 8), C.paper, { blur: 26 }); g.fillStyle = C.navy; g.fillText(s, 0, size * .04); }); }
function frame() {
  burst(C.teal, '#7DB4BB', 0, 480, 800);
  both(mas(410, 1.12, { ...HORROR(0), eyes: { lookX: .95, lookY: -.55, wide: 1 }, tilt: -.05, L: { type: 'open', x: 70, y: 870, r: -.8, s: 1.3 }, R: up(410, 1.12, 1330, 1.7, { len: 420, h: { s: 1.7 } }) }, 1330));
  for (const [x, y, r] of [[790, 390, -.7], [880, 330, -.2], [980, 330, .3]]) at(x, y, r, 1, () => line(P('M0 0L0 -76'), C.mustard, 22, { rim: 7 }));
  bigText('WHO RAISED', 1335, 132, -.025); bigText('MY ARM?', 1505, 190, .015);
}
