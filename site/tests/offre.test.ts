import { expect, test } from 'vitest';
import fs from 'fs';
import { code, etapes, manque, message, METIERS, plan, prix, type Demande } from '../src/offre';
const d: Demande = { systeme: null, email: '', nom: 'Dr Test', ville: '', tel: '20 000 000', metier: 'dentiste', mode: 'desktop', postes: 2, mobile: true };
test('même prix pour toutes les spécialités, local et cloud', () => {
  for (const m of METIERS) { expect(prix(m.id, 'desktop')).toEqual({ installation: 400, mois: 90, an1: 1480 }); expect(prix(m.id, 'web')).toEqual({ installation: 0, mois: 90, an1: 1080 }); }
  expect(prix('autre', 'desktop')).toBeNull();
});
test('une coupure internet arrête le web, pas les PC connectés', () => {
  expect(plan('desktop', 'coupure').secretaire.ok).toBe(true);
  expect(plan('web', 'coupure').secretaire.ok).toBe(false);
  expect(plan('web', 'coupure').telephone.ok).toBe(true);
});
test('demande incomplète refusée', () => {
  expect(manque(d)).toBeNull();
  expect(manque({ ...d, nom: ' ' })?.champ).toBe('nom');
  expect(manque({ ...d, tel: '20' })?.champ).toBe('tel');
  expect(manque({ ...d, mode: 'web' })?.champ).toBe('email');
  expect(manque({ ...d, mode: 'web', email: 'dr@test.tn' })).toBeNull();
  expect(manque({ ...d, email: 'faux' })?.champ).toBe('email');
});
test('message complet, sans ligne vide', () => {
  const m = message(d);
  expect(m).toContain('Spécialité : Dentiste');
  expect(m).toContain('400 DT, puis 90 DT par mois');
  expect(m).not.toContain('Ville');
  expect(message({ ...d, mode: 'web' })).toContain('90 DT par mois, sans frais');
  expect(message({ ...d, metier: 'autre' })).toContain('sur devis');
});
test('chaque métier du site existe dans le générateur, avec sa vignette', () => {
  const lire = (f: string) => fs.readFileSync(new URL('../../src/mvp/' + f, import.meta.url), 'utf8');
  const generateur = [...lire('site.html').matchAll(/\['(\w+)','[^']+'\]/g)].map(m => m[1]), images = JSON.parse(lire('images.json'));
  expect(METIERS).toHaveLength(15);
  for (const m of METIERS) { expect(generateur).toContain(m.id); expect(images[m.id]).toMatch(/^data:image\/webp/); }
});
test('le code de commande garde tout le système, accents compris', () => {
  expect(code(d)).toBeNull();
  const systeme = { metier: 'orl', nom: 'Cabinet Dr Zoé 👂', ville: 'Sfax', tel: '', couleur: '#1d4f8c', ambiance: 'nuit', actes: [['Contrôle d’oreille', 75]] as [string, number][] }, c = code({ ...d, systeme })!;
  expect(c).toMatch(/^C3D1\.[\w-]+$/);
  expect(JSON.parse(Buffer.from(c.slice(5), 'base64url').toString('utf8'))).toEqual(systeme);
  expect(message({ ...d, systeme })).toContain(c);
});
test('le paiement vient toujours après le devis et avant la livraison', () => {
  for (const m of ['desktop', 'web'] as const) expect(etapes(m).map(e => e[0]).indexOf('Vous payez')).toBe(1);
});
