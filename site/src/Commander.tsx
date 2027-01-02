import { useRef, useState } from 'react';
import { CONTACT } from './config';
import { etapes, manque, message, METIERS, nomMetier, prix, type Demande, type Mode } from './offre';

export default function Commander({ d, set, adapter }: { d: Demande; set(c: Partial<Demande>): void; adapter(): void }) {
  const [erreur, setErreur] = useState<ReturnType<typeof manque>>(null), [copie, setCopie] = useState(''), form = useRef<HTMLFormElement>(null);
  const tarif = prix(d.metier, d.mode), texte = message(d), sansCanal = !CONTACT.whatsapp && !CONTACT.email;
  const valide = () => { const m = manque(d); setErreur(m); if (m) form.current?.querySelector<HTMLInputElement>('#r-' + m.champ)?.focus(); return !m; };
  const copier = async () => { if (!valide()) return; try { await navigator.clipboard.writeText(texte); setCopie('Commande copiée.'); } catch { setCopie('La copie est bloquée ici. Sélectionnez le texte ci-contre.'); } };
  const lien = (url: string, nom: string, style: string) => <a className={'bouton ' + style} href={url} target="_blank" rel="noopener" onClick={e => { if (!valide()) e.preventDefault(); }}>{nom}</a>;
  const sy = d.systeme, lieu = (m: Mode, titre: string, texte: string) => <button type="button" className="choix" aria-pressed={d.mode === m} onClick={() => { set({ mode: m }); setErreur(null); }}><b>{titre}</b><span>{texte}</span></button>;
  const champ = (k: 'nom' | 'ville' | 'tel' | 'email', nom: string, plus: React.InputHTMLAttributes<HTMLInputElement>) => <label htmlFor={'r-' + k}>{nom}<input id={'r-' + k} value={d[k]} maxLength={80} aria-invalid={erreur?.champ === k} aria-describedby={erreur?.champ === k ? 'r-erreur' : undefined} onChange={e => { set({ [k]: e.target.value }); setErreur(null); setCopie(''); }} {...plus} />{erreur?.champ === k && <em id="r-erreur">{erreur.texte}</em>}</label>;
  return (
    <section className="reserver" id="commander">
      <div className="large deux-col">
        <form ref={form} onSubmit={e => e.preventDefault()}>
          <h2>Commandez votre système</h2>
          <p>L’essai est gratuit. Vous payez seulement après avoir accepté le devis.</p>
          <h3>1. Votre système</h3>
          {sy ? <div className="mon-systeme"><img src={`./modeles/${sy.metier}.webp`} alt="" /><div><b>{sy.nom || 'Votre cabinet'}</b><span><i style={{ background: sy.couleur }} />{nomMetier(sy.metier)}, {sy.actes ? `${sy.actes.length} actes avec vos prix` : 'actes d’exemple'}</span></div><button type="button" onClick={adapter}>Modifier</button><button type="button" onClick={() => set({ systeme: null })}>Retirer</button></div>
            : <div className="mon-systeme vide"><p>Pas encore adapté. Choisissez votre couleur, vos actes et vos prix, ou commandez sans attendre.</p><button type="button" onClick={adapter}>Adapter mon système</button></div>}
          <h3>2. Où voulez-vous l’utiliser ?</h3>
          <div className="duo" role="group" aria-label="Version">{lieu('desktop', 'Version locale', 'Installée sur les PC du cabinet. Marche sans internet, les dossiers restent chez vous.')}{lieu('web', 'Version cloud', 'Un compte en ligne, ouvert depuis n’importe quel PC avec internet.')}</div>
          {d.mode === 'web' && <p className="petit-texte">L’ouverture des comptes attend les démarches sur les données de santé. Aucun paiement ne sera demandé avant.</p>}
          <h3>3. Vos coordonnées</h3>
          <div className="champs">
            {champ('nom', 'Votre nom ou celui du cabinet', { autoComplete: 'name' })}
            {champ('tel', 'Téléphone', { type: 'tel', autoComplete: 'tel' })}
            {champ('email', d.mode === 'web' ? 'E-mail du compte' : 'E-mail (facultatif)', { type: 'email', autoComplete: 'email' })}
            {champ('ville', 'Ville', { autoComplete: 'address-level2' })}
            {!sy && <label htmlFor="r-metier">Spécialité<select id="r-metier" value={d.metier} onChange={e => set({ metier: e.target.value })}>{METIERS.map(m => <option key={m.id} value={m.id}>{m.nom}</option>)}<option value="autre">Autre spécialité</option></select></label>}
            <label htmlFor="r-postes">Postes<select id="r-postes" value={d.postes} onChange={e => set({ postes: +e.target.value })}>{[1, 2, 3, 4].map(n => <option key={n}>{n}</option>)}</select></label>
          </div>
          <div className="actions">
            {CONTACT.whatsapp && lien(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(texte)}`, 'Envoyer par WhatsApp', 'clair')}
            {CONTACT.email && lien(`mailto:${CONTACT.email}?subject=${encodeURIComponent('Commande Cabinet 3D')}&body=${encodeURIComponent(texte)}`, 'Envoyer par e-mail', CONTACT.whatsapp ? 'contour' : 'clair')}
            <button type="button" className={'bouton ' + (sansCanal ? 'clair' : 'contour')} onClick={copier}>Copier ma commande</button>
          </div>
          <p className="retour" role="status">{copie || (sansCanal ? 'L’envoi direct n’est pas encore ouvert : copiez votre commande pour nous la transmettre.' : '')}</p>
          <p className="petit-texte">Ce site n’enregistre rien sur un serveur : votre commande part seulement si vous l’envoyez. N’y écrivez aucune information sur un patient.</p>
        </form>
        <aside className="recap" aria-label="Récapitulatif">
          <div className="recap-prix">{tarif ? <>{tarif.installation > 0 && <><b>{tarif.installation} DT</b><span>installation et formation, une fois</span></>}<b>{tarif.mois} DT</b><span>par mois, aide et mises à jour comprises{tarif.installation ? '' : ', sans frais d’installation'}</span><p>Soit {tarif.an1.toLocaleString('fr-FR')} DT la première année. Prix indicatif{d.postes > 2 || d.mobile ? ', hors postes en plus et mobile' : ''}, confirmé par devis.</p></> : <><b>Sur devis</b><p>Votre spécialité n’est pas encore dans la liste. Nous fixons le prix avec vous.</p></>}</div>
          <h3>Après votre commande</h3>
          <ol className="suite">{etapes(d.mode).map(e => <li key={e[0]}><b>{e[0]}</b><span>{e[1]}</span></li>)}</ol>
          <details><summary>Voir le message envoyé</summary><pre>{texte}</pre></details>
        </aside>
      </div>
    </section>
  );
}
