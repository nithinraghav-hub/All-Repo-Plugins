#!/usr/bin/env node
/* Render a puppet episode. node render.js EPISODE_JS --work WORK [--at 1,2.5,9 | --out OUT.mp4]
   --redo 9-10.5,28-34 (with --out) redraws only those seconds and reuses the other frames.
   --at draws a contact sheet of single frames (fast check). --out renders every frame and adds WORK/mix.wav. */
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), { execFileSync } = require('child_process');
const arg = k => { const i = process.argv.indexOf('--' + k); return i < 0 ? null : process.argv[i + 1]; };
const ep = process.argv[2], work = arg('work'), FPS = 30, tl = JSON.parse(fs.readFileSync(work + '/timeline.json'));
const b64 = (f, m) => `data:${m};base64,` + fs.readFileSync(f).toString('base64'), F = path.join(__dirname, '../fonts/');
async function open() {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => { console.error('page error', e.message); process.exit(1); });
  await p.setContent(`<style>@font-face{font-family:Nunito;src:url(${b64(F + 'Nunito.ttf', 'font/ttf')});font-weight:200 1000}@font-face{font-family:Alfa;src:url(${b64(F + 'AlfaSlabOne.ttf', 'font/ttf')})}</style><canvas id=c width=1080 height=1920></canvas><img id=i src="${b64(path.join(__dirname, 'grain.png'), 'image/png')}">`);
  await p.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'rig.js'), 'utf8') + '\n' + fs.readFileSync(ep, 'utf8') });
  await p.evaluate(async tl => { await Promise.all([document.fonts.load('900 60px Nunito'), document.fonts.load('60px Alfa'), i.decode()]); setup(c, i, tl); }, tl);
  return [b, p];
}
const shot = async (p, t, f) => fs.writeFileSync(f, Buffer.from(await p.evaluate(t => { g.setTransform(1, 0, 0, 1, 0, 0); frame(t); return c.toDataURL('image/jpeg', .94).split(',')[1]; }, t), 'base64'));
(async () => {
  const dir = path.join(work, 'frames'); fs.mkdirSync(dir, { recursive: true });
  if (arg('at')) {
    const [b, p] = await open(), ts = arg('at').split(',').map(Number); const fs_ = [];
    for (const [i, t] of ts.entries()) { const f = `${work}/at_${String(i).padStart(2, '0')}.jpg`; await shot(p, t, f); fs_.push(f); } await b.close();
    const cols = Math.min(7, ts.length); execFileSync('ffmpeg', ['-v', 'error', '-y', ...fs_.flatMap(f => ['-i', f]), '-filter_complex', fs_.map((_, i) => `[${i}]scale=300:-1[a${i}]`).join(';') + ';' + (fs_.length > 1 ? fs_.map((_, i) => `[a${i}]`).join('') + `xstack=inputs=${fs_.length}:layout=${ts.map((_, i) => `${(i % cols) * 304}_${Math.floor(i / cols) * 538}`).join('|')}:fill=white` : '[a0]copy'), '-frames:v', '1', work + '/sheet.jpg']);
    return console.log(work + '/sheet.jpg');
  }
  const n = Math.round(tl.total * FPS), J = 4; let done = 0;
  const redo = arg('redo')?.split(',').map(r => r.split('-').map(Number)), list = [...Array(n).keys()].filter(k => !redo || redo.some(([a, b]) => k / FPS >= a && k / FPS <= b));
  await Promise.all([...Array(J).keys()].map(async j => { const [b, p] = await open(); for (let q = j; q < list.length; q += J) { const k = list[q]; await shot(p, k / FPS, `${dir}/${String(k).padStart(5, '0')}.jpg`); if (++done % 300 === 0) console.log(done, '/', list.length); } await b.close(); }));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', FPS, '-i', dir + '/%05d.jpg', '-i', work + '/mix.wav', '-frames:v', n, '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-pix_fmt', 'yuv420p', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.3dB,alimiter=limit=0.84:level=0', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', arg('out')]);
  console.log('done', arg('out'));
})();
