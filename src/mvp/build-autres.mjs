// Ajoute les 10 autres spécialités au générateur, sans les dossiers voisins (Dentiste-Demo, Ophtalmo-Demo).
// Le moteur des 5 premiers métiers est repris tel quel de ../../generateur.html. Le second moteur est refait ici.
// Depuis site/ : npm run generateur            (ajouter "images" pour refaire les vignettes)
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath, pathToFileURL } from 'url'; import os from 'os';
const dir = path.dirname(fileURLToPath(import.meta.url)), sortie = path.join(dir, '..', '..', 'generateur.html'), site = createRequire(path.join(dir, '..', '..', 'site', 'package.json')), { build } = site('esbuild');
const lire = f => fs.readFileSync(path.join(dir, f), 'utf8'), UTILES = ['corps', 'cerveau', 'poumonD', 'poumonG', 'foie', 'estomac', 'reinD', 'reinG', 'intestin', 'vessie', 'c_vg', 'c_vd', 'c_od', 'c_og', 'c_ap', 'c_vc'];
const r = await build({ entryPoints: [path.join(dir, 'cabinet.js')], bundle: true, minify: true, format: 'iife', write: false, legalComments: 'none', target: 'es2021', nodePaths: [path.join(dir, '..', '..', 'site', 'node_modules')], plugins: [{ name: 'autres', setup(b) {
  b.onResolve({ filter: /fluide\.js$/ }, () => ({ path: path.join(dir, 'fluide.js') })); b.onResolve({ filter: /^\.\/metiers\.js$/ }, () => ({ path: path.join(dir, 'metiers-autres.js') }));
  b.onLoad({ filter: /[\\/]modeles\.gen\.js$/ }, () => { const o = JSON.parse(lire('modeles.gen.js').replace(/^export default /, '')); return { contents: 'export default ' + JSON.stringify(Object.fromEntries(UTILES.map(k => [k, o[k]]))) }; });
} }] });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--'), moteur = lire('cabinet.html').replace('/*CSS*/', () => lire('cabinet.css')).replace('/*JS*/', () => js);
const images = JSON.parse(lire('images.json')), ids = [...lire('metiers-autres.js').matchAll(/^  (\w+): (?:atlas\()?\{$/gm)].map(x => x[1]);
if (process.argv[2] === 'images' || ids.some(i => !images[i])) {
  const { chromium } = createRequire(import.meta.url)('playwright'), b = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
  await Promise.all(ids.map(async id => { const f = path.join(os.tmpdir(), 'cab3d-' + id + '.html'); fs.writeFileSync(f, moteur.replace('/*CONFIG*/null', JSON.stringify({ metier: id, apercu: true }))); const p = await b.newPage({ viewport: { width: 1100, height: 620 } }); p.on('pageerror', e => console.log(id, e.message)); await p.goto(pathToFileURL(f).href); await p.waitForFunction(() => window.__d3);
    images[id] = await p.evaluate(() => { const d = window.__d3; d.setState([]); d.couleur('#0b6b63'); d.frame(); const c = document.querySelector('#d3 canvas'), o = document.createElement('canvas'), x = o.getContext('2d'); o.width = c.width; o.height = c.height; d.frame(); x.drawImage(c, 0, 0); const q = x.getImageData(0, 0, o.width, o.height).data; let a = 1e9, b = 1e9, e = 0, f = 0; for (let y = 0; y < o.height; y++) for (let k = 0; k < o.width; k++) if (q[(y * o.width + k) * 4 + 3] > 50) { a = Math.min(a, k); e = Math.max(e, k); b = Math.min(b, y); f = Math.max(f, y); } const s = Math.min(1, 420 / Math.max(e - a, f - b)), z = document.createElement('canvas'); z.width = (e - a) * s; z.height = (f - b) * s; const y = z.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(o, a, b, e - a, f - b, 0, 0, z.width, z.height); return z.toDataURL('image/webp', .86); }); await p.close(); fs.unlinkSync(f); }));
  await b.close(); fs.writeFileSync(path.join(dir, 'images.json'), JSON.stringify(images)); console.log(ids.length + ' vignettes');
}
const actuel = fs.readFileSync(sortie, 'utf8'), d = '<script type="text/plain" id="moteur">', i = actuel.indexOf(d); if (i < 0) throw Error('moteur des 5 premiers métiers introuvable dans generateur.html');
const premier = actuel.slice(i + d.length, actuel.indexOf('</script>', i));
fs.writeFileSync(sortie, lire('site.html').replace('/*IMG*/null', () => JSON.stringify(images)).replace('/*MOTEUR*/', () => premier).replace('/*MOTEUR2*/', () => moteur.replace(/<(?=[/!a-z])/gi, '<@')));
console.log('generateur.html', Math.round(fs.statSync(sortie).size / 1024) + ' Ko, second moteur ' + Math.round(moteur.length / 1024) + ' Ko');
