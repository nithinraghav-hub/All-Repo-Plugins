// Cover for episode 006. Append to the .anim.js and draw with render.js --at 0 (this frame() replaces the film's).
function bigText(s, y, size, r) {
  at(540, y, r, 1, () => {
    g.font = `900 ${size}px Nunito`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(s).width + 90, h = size * 1.12;
    fill(poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]), C.paper, { blur: 26 }); g.fillStyle = C.navy; g.fillText(s, 0, size * .04);
  });
}
function frame() {
  const m = mas(735, .84, { lean: -.12, tail: -.1, eyes: { lookX: -.95, lookY: -.05, wide: 1 }, brow: 1, mouth: 'big', L: { type: 'open', x: 470, y: 800, r: -1, s: 1.25, bend: 50 }, R: { type: 'open', x: 1000, y: 640, r: .4, s: 1.25, bend: -60 } });
  cam(1, 540, 960, () => room(0, { m, mx: 735, top: 720, items: false, clock: false, on: () => butterDish(112, 720, 1.05), front: () => { for (const [x, y, w] of [[250, 470, 90], [330, 420, 110], [420, 400, 80]]) line(P(`M${x} ${y}l-20 -${w}`), C.paper, 14); toast(390, 610, .5, 1.75); } }));
  bigText('BUTTER SIDE', 1392, 138, -.025); bigText('DOWN?!', 1572, 200, .015);
}
