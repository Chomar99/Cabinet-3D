// Copie dans public/ ce que le site reprend du reste du dépôt : le générateur et les modèles 3D.
// Les documents internes (bmc, cahier des charges, suivi, technique) ne sont volontairement pas copiés.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const ici = path.dirname(fileURLToPath(import.meta.url)), depot = path.join(ici, '..', '..'), pub = path.join(ici, '..', 'public');
fs.mkdirSync(path.join(pub, 'modeles'), { recursive: true });
// Le second moteur (10 métiers) devient un fichier à part : il n'est téléchargé que si on choisit un de ces métiers
const page = fs.readFileSync(path.join(depot, 'generateur.html'), 'utf8'), balise = '<script type="text/plain" id="moteur2">', i = page.indexOf(balise), j = page.indexOf('</script>', i);
if (i < 0) throw Error('second moteur introuvable : lancer npm run generateur');
fs.writeFileSync(path.join(pub, 'moteur-autres.txt'), page.slice(i + balise.length, j));
fs.writeFileSync(path.join(pub, 'generateur.html'), page.slice(0, i) + balise.replace('>', ' data-fichier="moteur-autres.txt">') + page.slice(j));
const texte = fs.readFileSync(path.join(depot, 'src/mvp/modeles.gen.js'), 'utf8');
const tout = JSON.parse(texte.slice(texte.indexOf('{'), texte.lastIndexOf('}') + 1));
const garder = ['corps', 'cerveau', 'poumonD', 'poumonG', 'foie', 'estomac', 'reinD', 'reinG', 'intestin', 'vessie', 'c_vg', 'c_vd', 'c_od', 'c_og', 'c_ap', 'c_vc'];
fs.writeFileSync(path.join(pub, 'modeles', 'patient.json'), JSON.stringify(Object.fromEntries(garder.map(k => [k, tout[k]]))));
const images = JSON.parse(fs.readFileSync(path.join(depot, 'src/mvp/images.json'), 'utf8'));
for (const [k, v] of Object.entries(images)) fs.writeFileSync(path.join(pub, 'modeles', k + '.webp'), Buffer.from(v.split(',')[1], 'base64'));
console.log('public/ prêt');
