import { useEffect, useState } from 'react';
import Commander from './Commander';
import Demo from './Demo';
import Hero from './Hero';
import { METIERS, type Demande } from './offre';
import Reunion from './Reunion';
import Solutions from './Solutions';

const RISQUES: [string, string, string][] = [
  ['Une allergie oubliée', 'Le médecin prescrit sans la voir.', 'Elle s’affiche en haut du dossier, partout. « Non demandé » ne se confond jamais avec « aucune ».'],
  ['La mauvaise dent, le mauvais œil', 'La note dit « en bas à gauche », sans plus.', 'Chaque constat, radio et soin est attaché à une zone précise du modèle 3D.'],
  ['Un suivi perdu', 'Personne ne se souvient du contrôle à six mois.', 'L’histoire de la zone se lit dans l’ordre, avec ce qui reste à surveiller.'],
  ['Un appel sans dossier', 'Le soir, le médecin répond de mémoire.', 'Allergies, traitement en cours et dernière visite sont sur son téléphone.'],
  ['Une correction invisible', 'On ne sait plus qui a changé quoi.', 'Rien ne s’efface en silence : date, auteur et ancienne valeur sont gardés.'],
];
const APPEL: [string, string][] = [['21 h 10', 'Un patient appelle : « Docteur, la dent que vous avez soignée me fait très mal. »'], ['En quelques secondes', 'Le médecin déverrouille l’application et tape deux lettres du nom.'], ['Tout de suite', 'Les allergies d’abord, puis la dernière visite et le traitement en cours.'], ['Ensuite', 'Il touche la dent 36 : radio, soin commencé, ordonnance donnée.']];
const DROITS: [string, string, string][] = [['Rendez-vous et identité', 'Lit et modifie', 'Lit et modifie'], ['Allergies', 'Note ce que dit le patient', 'Confirme'], ['Notes de visite', 'Aucun accès', 'Lit et modifie'], ['Radios et documents', 'Ajoute et range', 'Lit et commente'], ['Ordonnances', 'Réimprime', 'Rédige et valide'], ['Paiements', 'Encaisse, caisse du jour', 'Voit tout']];
const SURETE: [string, string][] = [['Dossiers chiffrés', 'La base, les images et les sauvegardes sont illisibles sans la clé du cabinet.'], ['Un compte par personne', 'Avec verrouillage de l’écran. Les droits sont vérifiés par le serveur, pas seulement cachés.'], ['Vendeur sans accès', 'L’aide se fait avec des données fictives, ou devant vous et avec votre accord.'], ['Données toujours à vous', 'Si l’abonnement s’arrête, vous gardez la lecture et l’export de vos dossiers.']];
const FAQ: [string, string][] = [
  ['Le logiciel est-il déjà disponible ?', 'La démonstration est ouverte à tous, avec des patients fictifs. Le logiciel du cabinet arrive d’abord chez les cabinets pilotes. Aucun vrai patient n’y est enregistré avant la sécurité complète et les démarches sur les données de santé.'],
  ['Quand est-ce que je paie ?', 'Après le devis, jamais avant. L’essai est gratuit. Une fois le devis accepté et payé, votre système est recréé avec vos réglages, puis installé au cabinet ou ouvert en ligne.'],
  ['Cabinet 3D donne-t-il un diagnostic ?', 'Non. Il montre ce qui est connu du patient, au bon moment. Il ne pose pas de diagnostic, ne vérifie pas les ordonnances et ne remplace pas la décision du médecin.'],
  ['Mon PC est ancien, la 3D va-t-elle marcher ?', 'Une liste classique reste toujours à côté de la 3D. Nous vérifions votre PC avant l’installation.'],
  ['Puis-je passer des PC connectés au web plus tard ?', 'Oui, c’est prévu : les deux solutions partagent le même dossier et les mêmes écrans. Le passage se fera avec vous, après une sauvegarde.'],
  ['Le mobile fonctionne-t-il sans internet ?', 'Avec les PC connectés, oui : le téléphone garde une copie chiffrée, mise à jour au cabinet. Avec la version web, il faut une connexion.'],
  ['Et si je perds mon téléphone ?', 'La copie est chiffrée et protégée par un code. Elle se verrouille seule si elle n’est plus mise à jour.'],
];
const CLE = 'cabinet3d-demande', DEPART: Demande = { nom: '', ville: '', tel: '', email: '', systeme: null, metier: 'dentiste', mode: 'desktop', postes: 2, mobile: true };
const lire = (): Demande => { try { return { ...DEPART, ...JSON.parse(sessionStorage.getItem(CLE) ?? '{}') }; } catch { return DEPART; } };

export default function App() {
  const [d, setD] = useState(lire), [demo, setDemo] = useState<string | null>(null);
  const set = (c: Partial<Demande>) => setD(a => ({ ...a, ...c }));
  useEffect(() => { try { sessionStorage.setItem(CLE, JSON.stringify(d)); } catch { /* stockage refusé : le formulaire marche quand même */ } }, [d]);
  const essayer = (metier = d.metier) => { if (metier === 'autre') return setDemo('generaliste'); if (!d.systeme) set({ metier }); setDemo(metier); };
  return <>
    <header className="entete"><a className="marque" href="#haut"><img src="./icone.svg" alt="" width="30" height="30" />Cabinet 3D</a><nav aria-label="Principale"><a href="#risques">Le besoin</a><a href="#solutions">Solutions</a><a href="#specialites">Spécialités</a><a href="#questions">Questions</a></nav><a className="bouton clair petit" href="#commander">Commander</a></header>
    <main>
      <Hero essayer={() => essayer()} />
      <Reunion />
      <section className="risques" id="risques">
        <div className="large">
          <div className="oms">
            <p className="chiffre"><b>4 sur 10</b>Jusqu’à 4 patients sur 10 subissent un préjudice lié aux soins de ville, selon l’OMS.</p>
            <p className="chiffre"><b>80 %</b>Jusqu’à 80 % de ces préjudices pourraient être évités.</p>
            <p className="source">Estimations mondiales, toutes causes confondues. <a href="https://www.who.int/news-room/fact-sheets/detail/patient-safety" target="_blank" rel="noopener">Source : OMS, sécurité des patients</a>. Cabinet 3D agit sur une de ces causes : l’information qui manque au moment de décider.</p>
          </div>
          <h2>Cinq erreurs que le bon dossier aide à éviter</h2>
          <div className="erreurs">{RISQUES.map(r => <article key={r[0]}><h3>{r[0]}</h3><p className="avant">{r[1]}</p><p className="apres">{r[2]}</p></article>)}</div>
        </div>
      </section>
      <Solutions d={d} set={set} />
      <section className="specialites" id="specialites">
        <div className="large">
          <h2>15 spécialités, un modèle 3D à toucher</h2>
          <p className="chapo">Choisissez la vôtre : le système s’ouvre tout de suite, avec votre nom, votre couleur, vos actes et vos prix.</p>
          <div className="metiers">{METIERS.map(m => <button key={m.id} onClick={() => essayer(m.id)}><img src={`./modeles/${m.id}.webp`} alt="" loading="lazy" /><b>{m.nom}</b><span>{m.zones}</span><span>{m.ecrans}</span><em>Essayer</em></button>)}</div>
          <p className="avenir">Le contenu de chaque spécialité sera relu par un médecin avant la vente. Votre spécialité n’est pas là ? Choisissez « Autre spécialité » dans la demande.</p>
        </div>
      </section>
      <section className="appel">
        <div className="large deux-col">
          <div><h2>Un patient appelle le soir. Vous avez son dossier.</h2><ol>{APPEL.map(a => <li key={a[0]}><b>{a[0]}</b><span>{a[1]}</span></li>)}</ol></div>
          <div className="telephone" role="img" aria-label="Écran d’appel sur téléphone : allergie à la pénicilline, dent 36, dernière visite et traitement d’un patient fictif.">
            <div className="tel-ecran"><div className="tel-haut"><span>21:10</span><span>Copie de 18:42</span></div><h3>Salma G.</h3><p>35 ans, patiente fictive</p><p className="allergie">Allergie : pénicilline</p><div className="tel-dent"><img src="./modeles/dentiste.webp" alt="" loading="lazy" /><b>Dent 36</b></div><ul><li><b>Radio</b>Infection à la racine</li><li><b>Soin</b>Séance 1 sur 2</li><li><b>Traitement</b>Paracétamol, si douleur</li></ul><p className="tel-action">À rappeler demain</p></div>
          </div>
        </div>
      </section>
      <section className="bande-blanche">
        <div className="large deux-col">
          <div><h2>Chacun voit ce qu’il doit voir</h2><table className="droits"><thead><tr><th></th><th>Secrétaire</th><th>Médecin</th></tr></thead><tbody>{DROITS.map(l => <tr key={l[0]}><th scope="row">{l[0]}</th><td className={l[1] === 'Aucun accès' ? 'non' : ''}>{l[1]}</td><td>{l[2]}</td></tr>)}</tbody></table></div>
          <div><h2>Les dossiers restent protégés</h2><dl>{SURETE.map(s => <div key={s[0]}><dt>{s[0]}</dt><dd>{s[1]}</dd></div>)}</dl></div>
        </div>
      </section>
      <section className="questions" id="questions"><div className="large"><h2>Questions fréquentes</h2><div>{FAQ.map(q => <details key={q[0]}><summary>{q[0]}</summary><p>{q[1]}</p></details>)}</div></div></section>
      <Commander d={d} set={set} adapter={() => essayer(d.systeme?.metier)} />
    </main>
    <footer><div className="large"><p><b>Cabinet 3D</b><br />Logiciel pour cabinets médicaux, Sousse, Tunisie.</p><p>Aide à retrouver l’information. Ne remplace pas l’avis d’un médecin. Tous les patients montrés sont fictifs.</p></div></footer>
    {demo && <Demo metier={demo} fermer={() => setDemo(null)} systeme={d.systeme} commander={s => { if (s) set({ systeme: s, metier: s.metier, nom: d.nom || s.nom, ville: d.ville || s.ville, tel: d.tel || s.tel }); setDemo(null); setTimeout(() => document.getElementById('commander')?.scrollIntoView(), 50); }} />}
  </>;
}
