// Depuis le dossier racine : node Cabinet-3D/src/mvp/build.mjs [images]  -> Cabinet-3D/generateur.html (un seul fichier, hors ligne)
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url'; import os from 'os'; import { dir, bundle, chrome } from './lib.mjs';
const lire = f => fs.readFileSync(path.join(dir, f), 'utf8'), js = (await bundle(path.join(dir, 'cabinet.js'))).replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
const moteur = lire('cabinet.html').replace('/*CSS*/', () => lire('cabinet.css')).replace('/*JS*/', () => js), fi = path.join(dir, 'images.json');
if (process.argv[2] === 'images' || !fs.existsSync(fi)) {
  const b = await chrome(), t = path.join(os.tmpdir(), 'cab3d-'), img = {};
  for (const m of ['dentiste', 'ophtalmo', 'dermato', 'cardio', 'generaliste']) {
    const f = t + m + '.html'; fs.writeFileSync(f, moteur.replace('/*CONFIG*/null', JSON.stringify({ metier: m, apercu: true }))); const p = await b.newPage(); p.on('pageerror', e => console.log(m, e.message)); await p.setViewport({ width: 1100, height: 560 }); await p.goto(pathToFileURL(f).href, { waitUntil: 'domcontentloaded', timeout: 12000 }); await new Promise(r => setTimeout(r, 700));
    img[m] = await p.evaluate(m => { const d = window.__d3; d.setState ? d.setState(...(m === 'ophtalmo' ? [{}, 'OD', {}] : [[]])) : d.setTeeth({}, {}); d.view(m === 'ophtalmo' ? 'ext' : m === 'generaliste' ? 'interieur' : 'face'); for (let i = 0; i < 90; i++) { const t = performance.now(); while (performance.now() - t < 14); d.frame(); }
      const c = document.querySelector('#d3 canvas'), o = document.createElement('canvas'), x = o.getContext('2d'); o.width = c.width; o.height = c.height; x.drawImage(c, 0, 0); const q = x.getImageData(0, 0, o.width, o.height).data; let a = 1e9, b = 1e9, e = 0, f = 0; for (let y = 0; y < o.height; y++) for (let k = 0; k < o.width; k++) if (q[(y * o.width + k) * 4 + 3] > 20) { a = Math.min(a, k); e = Math.max(e, k); b = Math.min(b, y); f = Math.max(f, y); }
      const s = Math.min(1, 420 / Math.max(e - a, f - b)), z = document.createElement('canvas'); z.width = (e - a) * s; z.height = (f - b) * s; const y = z.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(o, a, b, e - a, f - b, 0, 0, z.width, z.height); return z.toDataURL('image/webp', .86); }, m); fs.unlinkSync(f); await p.close(); console.log(m, 'image');
  } await b.close(); fs.writeFileSync(fi, JSON.stringify(img));
}
const out = path.join(dir, '..', '..', 'generateur.html'); fs.writeFileSync(out, lire('site.html').replace('/*IMG*/null', () => lire('images.json')).replace('/*MOTEUR*/', () => moteur.replace(/<(?=[/!a-z])/gi, '<@'))); console.log('generateur.html', Math.round(fs.statSync(out).size / 1024) + ' Ko');
