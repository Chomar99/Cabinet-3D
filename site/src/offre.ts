// Règles de l'offre : sans affichage, donc testables.
export type Mode = 'desktop' | 'web';
export type Moment = 'jour' | 'coupure' | 'soir';
export type Metier = { id: string; nom: string; modele: string; zones: string; ecrans: string; pret: boolean };

// pret : essayable tout de suite dans le générateur
export const METIERS: Metier[] = [
  { id: 'dentiste', nom: 'Dentiste', modele: 'Bouche', zones: '32 dents, racines, gencives', ecrans: 'Schéma dentaire, plan de soins par dent, devis', pret: true },
  { id: 'ophtalmo', nom: 'Ophtalmologue', modele: 'Œil', zones: 'Cornée, cristallin, rétine, macula, nerf', ecrans: 'Vue, tension de l’œil, lunettes', pret: true },
  { id: 'dermato', nom: 'Dermatologue', modele: 'Peau', zones: 'Visage, bras, mains, dos, jambes', ecrans: 'Lésions datées et suivies au même endroit', pret: true },
  { id: 'cardio', nom: 'Cardiologue', modele: 'Cœur', zones: 'Cavités, valves, coronaires, aorte', ecrans: 'Tension, ECG, facteurs de risque', pret: true },
  { id: 'generaliste', nom: 'Médecin généraliste', modele: 'Corps et organes', zones: 'Tête, poumons, cœur, ventre, membres', ecrans: 'Tension, poids, maladies chroniques', pret: true },
  { id: 'gyneco', nom: 'Gynécologue', modele: '', zones: '', ecrans: '', pret: false },
  { id: 'pediatre', nom: 'Pédiatre', modele: '', zones: '', ecrans: '', pret: false },
  { id: 'orl', nom: 'ORL', modele: '', zones: '', ecrans: '', pret: false },
  { id: 'urologue', nom: 'Urologue', modele: '', zones: '', ecrans: '', pret: false },
  { id: 'orthopediste', nom: 'Orthopédiste', modele: '', zones: '', ecrans: '', pret: false },
];
export const nomMetier = (id: string) => METIERS.find(m => m.id === id)?.nom ?? '';

/** Prix en DT, du cahier des charges. null : pas encore fixé, donc sur devis. */
export type Prix = { installation: number; mois: number; an1: number };
export function prix(metier: string, mode: Mode): Prix | null {
  if (mode === 'web') return null;
  const p = ({ dentiste: [400, 90], ophtalmo: [500, 120] } as Record<string, [number, number]>)[metier];
  return p ? { installation: p[0], mois: p[1], an1: p[0] + 12 * p[1] } : null;
}

export type Etat = { ok: boolean; texte: string };
export type Plan = { medecin: Etat; secretaire: Etat; centre: Etat; telephone: Etat; verdict: string };

/** Ce qui marche encore, selon la solution et le moment de la journée. */
export function plan(mode: Mode, moment: Moment): Plan {
  const on = (texte: string): Etat => ({ ok: true, texte }), off = (texte: string): Etat => ({ ok: false, texte });
  if (mode === 'desktop') {
    if (moment === 'soir') return { medecin: off('Éteint'), secretaire: off('Éteint'), centre: off('Éteint, dossiers à l’abri'), telephone: on('Copie chiffrée du jour'), verdict: 'Le cabinet est fermé. Le médecin retrouve le dossier sur son téléphone, même sans internet. Ce qui a été saisi après son départ n’y est pas.' };
    const c = moment === 'coupure';
    return { medecin: on(c ? 'Travaille normalement' : 'Dossier complet'), secretaire: on(c ? 'Travaille normalement' : 'Agenda et caisse'), centre: on('Copie chaque jour'), telephone: on('Se met à jour par Wi-Fi'), verdict: c ? 'Internet est coupé, rien ne s’arrête. Les PC se parlent par le réseau du cabinet.' : 'Les dossiers restent sur le PC du médecin. Ce PC doit rester allumé pendant les heures de travail.' };
  }
  if (moment === 'soir') return { medecin: off('Éteint'), secretaire: off('Éteint'), centre: on('Toujours en ligne'), telephone: on('Dossier à jour'), verdict: 'Le cabinet est fermé, mais le dossier reste accessible et à jour depuis n’importe quel appareil autorisé et connecté.' };
  if (moment === 'coupure') return { medecin: off('En attente'), secretaire: off('En attente'), centre: on('Dossiers intacts'), telephone: on('Continue en 4G'), verdict: 'Internet est coupé : les PC du cabinet attendent son retour. Le téléphone continue avec son propre réseau.' };
  return { medecin: on('Dossier complet'), secretaire: on('Agenda et caisse'), centre: on('Sauvegardes incluses'), telephone: on('Dossier à jour'), verdict: 'Rien à installer : chaque poste ouvre le dossier dans le navigateur. Une connexion stable est nécessaire.' };
}

export type Demande = { nom: string; ville: string; tel: string; metier: string; mode: Mode; postes: number; mobile: boolean };
export const nomMode = (m: Mode) => (m === 'desktop' ? 'PC connectés (desktop)' : 'Web (cloud)');

/** Ce qui manque pour envoyer, ou null. */
export function manque(d: Demande): { champ: 'nom' | 'tel'; texte: string } | null {
  if (!d.nom.trim()) return { champ: 'nom', texte: 'Écrivez votre nom ou celui du cabinet.' };
  if (d.tel.replace(/\D/g, '').length < 8) return { champ: 'tel', texte: 'Écrivez un numéro d’au moins 8 chiffres, pour que l’on vous rappelle.' };
  return null;
}

export function message(d: Demande): string {
  const p = prix(d.metier, d.mode);
  return ['Bonjour, je souhaite réserver Cabinet 3D.', `Cabinet : ${d.nom.trim()}`, d.ville.trim() && `Ville : ${d.ville.trim()}`, `Téléphone : ${d.tel.trim()}`, `Spécialité : ${nomMetier(d.metier)}`, `Solution : ${nomMode(d.mode)}`, `Postes : ${d.postes}`, `Accès mobile : ${d.mobile ? 'oui' : 'non'}`, p ? `Prix indicatif : ${p.installation} DT puis ${p.mois} DT par mois` : 'Prix : sur devis'].filter(Boolean).join('\n');
}
