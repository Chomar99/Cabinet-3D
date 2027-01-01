import { useRef, useState } from 'react';
import { CONTACT } from './config';
import { manque, message, METIERS, prix, type Demande, type Mode } from './offre';

export default function Reserver({ d, set }: { d: Demande; set(c: Partial<Demande>): void }) {
  const [erreur, setErreur] = useState<ReturnType<typeof manque>>(null), [copie, setCopie] = useState(''), form = useRef<HTMLFormElement>(null);
  const tarif = prix(d.metier, d.mode), texte = message(d), sansCanal = !CONTACT.whatsapp && !CONTACT.email;
  const valide = () => { const m = manque(d); setErreur(m); if (m) form.current?.querySelector<HTMLInputElement>('#r-' + m.champ)?.focus(); return !m; };
  const copier = async () => { if (!valide()) return; try { await navigator.clipboard.writeText(texte); setCopie('Demande copiée.'); } catch { setCopie('La copie est bloquée ici. Sélectionnez le texte ci-contre.'); } };
  const lien = (url: string, nom: string, style: string) => <a className={'bouton ' + style} href={url} target="_blank" rel="noopener" onClick={e => { if (!valide()) e.preventDefault(); }}>{nom}</a>;
  const champ = (k: 'nom' | 'ville' | 'tel', nom: string, plus: React.InputHTMLAttributes<HTMLInputElement>) => <label htmlFor={'r-' + k}>{nom}<input id={'r-' + k} value={d[k]} maxLength={80} aria-invalid={erreur?.champ === k} aria-describedby={erreur?.champ === k ? 'r-erreur' : undefined} onChange={e => { set({ [k]: e.target.value }); setErreur(null); setCopie(''); }} {...plus} />{erreur?.champ === k && <em id="r-erreur">{erreur.texte}</em>}</label>;
  return (
    <section className="reserver" id="reserver">
      <div className="large deux-col">
        <form ref={form} onSubmit={e => e.preventDefault()}>
          <h2>Réservez votre installation</h2>
          <p>Nous commençons par quelques cabinets pilotes, accompagnés un par un. Aucun paiement en ligne.</p>
          <div className="champs">
            {champ('nom', 'Votre nom ou celui du cabinet', { autoComplete: 'name' })}
            {champ('tel', 'Téléphone', { type: 'tel', autoComplete: 'tel' })}
            {champ('ville', 'Ville', { autoComplete: 'address-level2' })}
            <label htmlFor="r-metier">Spécialité<select id="r-metier" value={d.metier} onChange={e => set({ metier: e.target.value })}>{METIERS.map(m => <option key={m.id} value={m.id}>{m.nom}</option>)}<option value="autre">Autre spécialité</option></select></label>
            <label htmlFor="r-mode">Solution<select id="r-mode" value={d.mode} onChange={e => set({ mode: e.target.value as Mode })}><option value="desktop">PC connectés</option><option value="web">Web</option></select></label>
            <label htmlFor="r-postes">Postes<select id="r-postes" value={d.postes} onChange={e => set({ postes: +e.target.value })}>{[1, 2, 3, 4].map(n => <option key={n}>{n}</option>)}</select></label>
          </div>
          <div className="actions">
            {CONTACT.whatsapp && lien(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(texte)}`, 'Envoyer par WhatsApp', 'clair')}
            {CONTACT.email && lien(`mailto:${CONTACT.email}?subject=${encodeURIComponent('Réservation Cabinet 3D')}&body=${encodeURIComponent(texte)}`, 'Envoyer par e-mail', CONTACT.whatsapp ? 'contour' : 'clair')}
            <button type="button" className={'bouton ' + (sansCanal ? 'clair' : 'contour')} onClick={copier}>Copier ma demande</button>
          </div>
          <p className="retour" role="status">{copie || (sansCanal ? 'L’envoi direct n’est pas encore ouvert : copiez votre demande pour nous la transmettre.' : '')}</p>
          <p className="petit-texte">Ce site n’enregistre rien sur un serveur : votre demande part seulement si vous l’envoyez. N’y écrivez aucune information sur un patient.</p>
        </form>
        <aside className="recap" aria-label="Récapitulatif">
          <div className="recap-prix">{tarif ? <><b>{tarif.installation} DT</b><span>installation et formation, une fois</span><b>{tarif.mois} DT</b><span>par mois, aide et mises à jour comprises</span><p>Soit {tarif.an1.toLocaleString('fr-FR')} DT la première année. Prix indicatif, confirmé par devis.</p></> : <><b>Sur devis</b><p>{d.mode === 'web' ? 'Le prix de la version web sera fixé avec les premiers cabinets.' : 'Le prix de cette spécialité sera fixé avec les premiers cabinets. Il est de 400 DT puis 90 DT par mois pour un dentiste.'}</p></>}</div>
          <h3>Votre demande</h3>
          <pre>{texte}</pre>
        </aside>
      </div>
    </section>
  );
}
