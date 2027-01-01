import { useEffect, useRef, useState } from 'react';
import type { Patient } from './scene';

type Ligne = [date: string, quoi: string, note: string];
const ORGANES: { id: string; nom: string; lignes: Ligne[] }[] = [
  { id: 'coeur', nom: 'Cœur', lignes: [['12 déc. 2026', 'Tension', '15/9, à recontrôler'], ['4 sept. 2026', 'ECG', 'Rythme régulier'], ['18 mars 2026', 'Traitement', 'Dose modifiée']] },
  { id: 'poumons', nom: 'Poumons', lignes: [['2 nov. 2026', 'Visite', 'Toux depuis 3 semaines'], ['2 nov. 2026', 'Radio', 'Image à ouvrir ou comparer'], ['9 fév. 2025', 'Visite', 'Bronchite, guérie']] },
  { id: 'estomac', nom: 'Estomac', lignes: [['21 oct. 2026', 'Visite', 'Brûlures après les repas'], ['21 oct. 2026', 'Ordonnance', 'Traitement de 4 semaines']] },
  { id: 'foie', nom: 'Foie', lignes: [['6 août 2026', 'Analyse', 'Résultat rangé en PDF'], ['6 août 2026', 'Note', 'À refaire dans 6 mois']] },
  { id: 'reins', nom: 'Reins', lignes: [['30 mai 2026', 'Échographie', 'Petit calcul à droite'], ['30 mai 2026', 'Note', 'Contrôle prévu']] },
  { id: 'cerveau', nom: 'Tête', lignes: [['15 janv. 2026', 'Visite', 'Migraines, 2 par mois']] },
];
const NOMS: Record<string, string> = { ...Object.fromEntries(ORGANES.map(o => [o.id, o.nom])), intestin: 'Intestin', vessie: 'Vessie' };

export default function Hero({ essayer }: { essayer(): void }) {
  const [id, setId] = useState('coeur'), [survol, setSurvol] = useState<string | null>(null), [etat, setEtat] = useState<'charge' | 'pret' | 'image'>('charge');
  const hote = useRef<HTMLDivElement>(null), repere = useRef<HTMLDivElement>(null), patient = useRef<Patient | null>(null), choisi = useRef(id);
  choisi.current = id;
  useEffect(() => {
    const arret = new AbortController();
    import('./scene')
      .then(m => m.creerPatient(hote.current!, { repere: repere.current!, onChoix: setId, onSurvol: setSurvol }, arret.signal))
      .then(p => { if (arret.signal.aborted) return p.detruire(); patient.current = p; p.choisir(choisi.current); setEtat('pret'); })
      .catch(() => { if (!arret.signal.aborted) setEtat('image'); });
    return () => { arret.abort(); patient.current?.detruire(); patient.current = null; };
  }, []);
  useEffect(() => patient.current?.choisir(id), [id]);
  const fiche = ORGANES.find(o => o.id === id);
  return (
    <section className="hero" id="haut">
      <div className="hero-texte">
        <h1>L’erreur commence souvent par une information introuvable.</h1>
        <p>Cabinet 3D réunit tout ce que le cabinet sait du patient. Touchez l’organe, son histoire s’ouvre, avec les allergies toujours en premier.</p>
        <div className="actions">
          <button className="bouton clair" onClick={essayer}>Essayer avec ma spécialité</button>
          <a className="bouton contour" href="#solutions">Comparer les solutions</a>
        </div>
      </div>
      <div className={'patient ' + etat}>
        <div className="toile" ref={hote} role="img" aria-label="Corps humain transparent en 3D. Les organes se choisissent aussi avec les boutons." />
        {etat !== 'pret' && <img className="secours" src="./modeles/generaliste.webp" alt="" />}
        <div className="repere" ref={repere} aria-hidden="true" hidden={etat !== 'pret'}><span>{NOMS[id]}</span></div>
        <div className="dossier" aria-live="polite">
          <div className="dossier-tete"><b>Salma G., 35 ans</b><span>Patiente fictive</span></div>
          <p className="allergie">Allergie : pénicilline</p>
          <div key={id} className="lignes">
            <h2>{NOMS[id]}</h2>
            {fiche ? <ul>{fiche.lignes.map(l => <li key={l[0] + l[1]}><time>{l[0]}</time><b>{l[1]}</b><span>{l[2]}</span></li>)}</ul> : <p>Aucun événement noté sur cette zone.</p>}
          </div>
        </div>
        <div className="organes" role="group" aria-label="Choisir un organe">
          {ORGANES.map(o => <button key={o.id} aria-pressed={o.id === id} className={survol === o.id ? 'survol' : ''} onClick={() => setId(o.id)}>{o.nom}</button>)}
        </div>
      </div>
    </section>
  );
}
