import { useState } from 'react';
import { nomMetier, plan, prix, type Demande, type Etat, type Mode, type Moment } from './offre';

const Pc = () => <svg viewBox="0 0 96 76" aria-hidden="true"><path d="M40 56h16l3 13H37z" fill="#9db3ae" /><rect x="26" y="68" width="44" height="5" rx="2.500" fill="#7d958f" /><rect x="4" y="3" width="88" height="55" rx="6" fill="#16302d" /><rect x="8" y="7" width="80" height="47" rx="3" className="verre" /><rect x="8" y="7" width="80" height="8" rx="3" className="bande" /><rect x="13" y="20" width="17" height="4" rx="2" className="trait" /><rect x="13" y="28" width="17" height="4" rx="2" className="trait" /><rect x="13" y="36" width="17" height="4" rx="2" className="trait" /><circle cx="48" cy="33" r="11" className="trait" /><rect x="65" y="20" width="18" height="6" rx="2" className="alerte" /><rect x="65" y="30" width="18" height="4" rx="2" className="trait" /><rect x="65" y="38" width="12" height="4" rx="2" className="trait" /></svg>;
const Disque = () => <svg viewBox="0 0 96 76" aria-hidden="true"><rect x="22" y="12" width="52" height="24" rx="5" fill="#16302d" /><rect x="22" y="42" width="52" height="24" rx="5" fill="#2b4a46" /><circle cx="64" cy="24" r="3.500" className="led" /><circle cx="64" cy="54" r="3.500" fill="#7d958f" /><path d="M30 24h20M30 54h20" stroke="#7d958f" strokeWidth="3" strokeLinecap="round" /></svg>;
const Serveur = () => <svg viewBox="0 0 96 76" aria-hidden="true"><path d="M26 66h46a18 18 0 0 0 3-35.700A26 26 0 0 0 25.500 27 20 20 0 0 0 26 66z" fill="#16302d" /><rect x="33" y="36" width="30" height="8" rx="2.500" className="verre" /><rect x="33" y="48" width="30" height="8" rx="2.500" className="verre" /><circle cx="57" cy="40" r="2" className="led" /><circle cx="57" cy="52" r="2" className="led" /></svg>;
const Tel = () => <svg viewBox="0 0 96 76" aria-hidden="true"><rect x="30" y="2" width="36" height="72" rx="7" fill="#16302d" /><rect x="33.500" y="6" width="29" height="64" rx="4" className="verre" /><rect x="37" y="12" width="22" height="7" rx="2" className="alerte" /><circle cx="48" cy="34" r="8" className="trait" /><rect x="37" y="48" width="22" height="4" rx="2" className="trait" /><rect x="37" y="56" width="14" height="4" rx="2" className="trait" /></svg>;

type Point = [x: number, y: number];
const POSTES: Point[][] = [[], [[27, 69]], [[15, 69], [40, 69]], [[11, 69], [27.5, 69], [44, 69]]], DISQUE: Point = [15, 19], NUAGE: Point = [80, 19], TEL: Point = [80, 69];

function Noeud({ p, nom, etat, serre, children }: { p: Point; nom: string; etat: Etat; serre?: boolean; children: React.ReactNode }) {
  return <div className={'noeud' + (etat.ok ? '' : ' arret') + (p[0] > 57 ? ' dehors' : '') + (serre ? ' serre' : '')} style={{ left: p[0] + '%', top: p[1] + '%' }}>{children}<b>{nom}</b><span>{etat.texte}</span></div>;
}
function Lien({ a, b, actif, retard = 0 }: { a: Point; b: Point; actif: boolean; retard?: number }) {
  return <>
    <svg className={'fil' + (actif ? '' : ' coupe')} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} vectorEffect="non-scaling-stroke" /></svg>
    {actif && <i className="paquet" style={{ '--ax': a[0] + '%', '--ay': a[1] + '%', '--bx': b[0] + '%', '--by': b[1] + '%', animationDelay: retard + 's' } as React.CSSProperties} />}
  </>;
}
const MOMENTS: [Moment, string][] = [['jour', 'Journée normale'], ['coupure', 'Internet coupé'], ['soir', 'Le soir, cabinet fermé']];
const COMPARER: [string, string, string][] = [
  ['Où sont les dossiers', 'Sur le PC du médecin, au cabinet', 'Sur un serveur, avec un espace séparé par cabinet'],
  ['Sans internet', 'Tout continue', 'Les PC attendent le retour du réseau'],
  ['Installation', 'Sur place, avec formation', 'Aucune : une adresse et un mot de passe'],
  ['Sauvegarde', 'Chaque jour, sur deux disques en alternance', 'Faite par le service, sans geste du cabinet'],
  ['Mises à jour', 'Proposées hors des consultations', 'Automatiques'],
  ['Convient surtout à', 'Un cabinet fixe qui veut garder ses dossiers chez lui', 'Un médecin qui travaille à plusieurs endroits'],
];

export default function Solutions({ d, set }: { d: Demande; set(c: Partial<Demande>): void }) {
  const [moment, setMoment] = useState<Moment>('jour');
  const bureau = d.mode === 'desktop', C: Point = [bureau ? 43 : 27, 19], p = plan(d.mode, moment), secs = POSTES[d.postes - 1], tarif = prix(d.metier, d.mode), ferme = moment === 'soir';
  const mode = (m: Mode, titre: string, texte: string) => <button className="choix" aria-pressed={d.mode === m} onClick={() => set({ mode: m })}><b>{titre}</b><span>{texte}</span></button>;
  return (
    <section className="bande-blanche" id="solutions">
      <div className="large">
        <h2>Deux solutions. Choisissez où vivent vos dossiers.</h2>
        <div className="solutions">
          <div className="reglages">
            <div className="duo" role="group" aria-label="Solution">
              {mode('desktop', 'PC connectés', 'Un logiciel installé au cabinet. Les postes se parlent sans internet.')}
              {mode('web', 'Web', 'Le même système dans le navigateur, hébergé en ligne.')}
            </div>
            <div className="ligne"><span id="l-postes">Nombre de postes</span><div className="compteur" role="group" aria-labelledby="l-postes"><button aria-label="Un poste de moins" disabled={d.postes === 1} onClick={() => set({ postes: d.postes - 1 })}>−</button><output>{d.postes}</output><button aria-label="Un poste de plus" disabled={d.postes === 4} onClick={() => set({ postes: d.postes + 1 })}>+</button></div></div>
            <label className="ligne" htmlFor="mobile"><span>Accès sur mobile pour le médecin</span><input id="mobile" className="inter" type="checkbox" role="switch" checked={d.mobile} onChange={e => set({ mobile: e.target.checked })} /></label>
            <div className="tarif">{tarif ? <><b>{tarif.installation} DT, puis {tarif.mois} DT par mois</b><span>Prix indicatif pour {nomMetier(d.metier).toLowerCase()}{d.postes > 2 || d.mobile ? ', hors postes en plus et mobile' : ''}.</span></> : <><b>Sur devis</b><span>{nomMetier(d.metier)}, {bureau ? 'PC connectés' : 'version web'} : prix fixé avec vous.</span></>}</div>
            <a className="bouton plein" href="#commander">Commander cette solution</a>
          </div>
          <div className="schema">
            <div className="moments" role="group" aria-label="Moment à tester">{MOMENTS.map(([k, n]) => <button key={k} aria-pressed={k === moment} onClick={() => setMoment(k)}>{n}</button>)}</div>
            <div className={'carte ' + moment}>
              <div className="piece"><span>Votre cabinet</span></div>
              {bureau ? <>
                {secs.map((s, i) => <Lien key={i + 'd' + secs.length} a={C} b={s} actif={!ferme} retard={-i * 0.7} />)}
                <Lien a={C} b={DISQUE} actif={!ferme} retard={-0.4} />
                {d.mobile && <Lien a={C} b={TEL} actif={moment !== 'soir'} retard={-1.1} />}
              </> : <>
                <Lien a={C} b={NUAGE} actif={moment === 'jour'} />
                {secs.map((s, i) => <Lien key={i + 'w' + secs.length} a={s} b={NUAGE} actif={moment === 'jour'} retard={-0.5 - i * 0.6} />)}
                {d.mobile && <Lien a={NUAGE} b={TEL} actif retard={-0.9} />}
              </>}
              <Noeud p={C} nom="Médecin" etat={p.medecin}><Pc /></Noeud>
              {secs.map((s, i) => <Noeud key={i} serre={secs.length === 3} p={s} nom={i || secs.length === 3 ? `Poste ${i + 2}` : 'Secrétaire'} etat={p.secretaire}><Pc /></Noeud>)}
              {bureau ? <Noeud p={DISQUE} nom="Sauvegarde" etat={p.centre}><Disque /></Noeud> : <Noeud p={NUAGE} nom="Serveur" etat={p.centre}><Serveur /></Noeud>}
              {d.mobile && <Noeud p={TEL} nom="Mobile" etat={p.telephone}><Tel /></Noeud>}
            </div>
            <p className="verdict" aria-live="polite">{!d.mobile && ferme ? 'Le cabinet est fermé. Sans accès mobile, le médecin ne peut pas ouvrir un dossier depuis son téléphone.' : p.verdict}</p>
          </div>
        </div>
        <table className="stack"><thead><tr><th></th><th>PC connectés</th><th>Web</th></tr></thead><tbody>{COMPARER.map(l => <tr key={l[0]}><th scope="row">{l[0]}</th><td data-l="PC connectés" className={bureau ? 'on' : ''}>{l[1]}</td><td data-l="Web" className={bureau ? '' : 'on'}>{l[2]}</td></tr>)}</tbody></table>
        <p className="note">Le mobile s’ajoute aux deux solutions, sur Android d’abord. Pour le web, l’hébergement est prévu en Tunisie et n’ouvrira qu’après les démarches sur les données de santé.</p>
      </div>
    </section>
  );
}
