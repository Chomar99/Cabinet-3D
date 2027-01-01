import { expect, test } from 'vitest';
import { manque, message, plan, prix, type Demande } from '../src/offre';
const d: Demande = { nom: 'Dr Test', ville: '', tel: '20 000 000', metier: 'dentiste', mode: 'desktop', postes: 2, mobile: true };
test('prix du cahier des charges', () => {
  expect(prix('dentiste', 'desktop')).toEqual({ installation: 400, mois: 90, an1: 1480 });
  expect(prix('ophtalmo', 'desktop')?.an1).toBe(1940);
  expect(prix('cardio', 'desktop')).toBeNull();
  expect(prix('dentiste', 'web')).toBeNull();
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
});
test('message complet, sans ligne vide', () => {
  const m = message(d);
  expect(m).toContain('Spécialité : Dentiste');
  expect(m).toContain('400 DT puis 90 DT');
  expect(m).not.toContain('Ville');
  expect(message({ ...d, mode: 'web' })).toContain('sur devis');
});
