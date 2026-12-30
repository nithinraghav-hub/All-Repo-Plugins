// Cover for episode 008. Append to the .anim.js (rename the film's frame()) and draw with render.js --at 0.
function bigText(s, y, size, r) { at(540, y, r, 1, () => { g.font = `900 ${size}px Nunito`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(s).width + 90, h = size * 1.12; fill(torn(w, h, 12, 8), C.paper, { blur: 26 }); g.fillStyle = C.navy; g.fillText(s, 0, size * .04); }); }
function frame() {
  burst(C.mustard, '#F9C355', 0, 480, 760);
  const m = mas(735, .98, { ...BLANK, eyes: { lidL: .42, lidR: .42, lookX: -.7, lookY: .2 }, tilt: .05, R: { type: 'fist', x: 830, y: 1090, r: -.5, bend: -80, s: 1.5 } }, 1290);
  m(); line(P('M520 1290Q330 1380 330 1110'), C.tomato, 160, { rim: 12 }); foot(320, 790, -.08, 1.4, { spread: .3 }); feather(830, 1090, -.92, 1.4, -.4); m.arms();
  bigText('WHY DOESN\'T', 1340, 130, -.025); bigText('IT TICKLE?', 1510, 182, .015);
}
