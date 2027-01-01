// Cover for episode 010. Append to the .anim.js (rename the film's frame()) and draw with render.js --at 0.
function bigText(s, y, size, r) { at(540, y, r, 1, () => { g.font = `900 ${size}px Nunito`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(s).width + 90, h = size * 1.12; fill(torn(w, h, 12, 8), C.paper, { blur: 26 }); g.fillStyle = C.navy; g.fillText(s, 0, size * .04); }); }
function frame() {
  burst(JUICE, '#D9DC72', 0, 540, 820);
  both(mas(540, 1.25, { ...HORROR(0), eyes: { lookX: .1, lookY: .95, wide: 1 }, L: { type: 'open', x: 100, y: 770, r: -.5, s: 1.3 }, R: { type: 'open', x: 980, y: 770, r: .5, s: 1.3 } }, 1420));
  xray(540, 1120, 300, 185, () => { g.fillStyle = tex(DEEP); g.fillRect(200, 800, 700, 700); fill(ell(540, 1120, 262, 158), MEAT, { shadow: false }); gum(545, 1120, 1.25, { lx: 0, ly: -.6 }); });
  bigText('SWALLOWED', 1380, 128, -.025); bigText('YOUR GUM?', 1535, 146, .015);
}
