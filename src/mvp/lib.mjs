// Outils partagés : esbuild et three viennent des dossiers voisins, aucune installation
import { createRequire } from 'module'; import path from 'path'; import { fileURLToPath } from 'url';
export const dir = path.dirname(fileURLToPath(import.meta.url)), racine = path.join(dir, '..', '..', '..');
const three = path.join(racine, 'IMG7414-3D', 'node_modules', 'three'), esbuild = createRequire(path.join(racine, 'EnglishQuest', 'x.js'))('esbuild');
export const bundle = async f => (await esbuild.build({ entryPoints: [f], bundle: true, minify: true, format: 'iife', write: false, legalComments: 'none', target: 'es2021', logLevel: 'warning', plugins: [{ name: 'three', setup(x) { x.onResolve({ filter: /^three(\/|$)/ }, a => ({ path: a.path === 'three' ? path.join(three, 'build', 'three.module.js') : path.join(three, a.path.slice(6)) })); } }] })).outputFiles[0].text;
export const chrome = async () => createRequire(path.join(racine, 'IMG7414-3D', 'x.js'))('puppeteer-core').launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--enable-unsafe-swiftshader', '--use-angle=d3d11'] });
