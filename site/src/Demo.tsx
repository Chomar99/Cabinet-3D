import { useEffect, useRef, useState } from 'react';
import type { Systeme } from './offre';

// Le générateur existant, ouvert par-dessus le site. Il est servi par le même domaine, on peut donc y choisir le métier.
export default function Demo({ metier, systeme, fermer, commander }: { metier: string; systeme: Systeme | null; fermer(): void; commander(s: Systeme | null): void }) {
  const boite = useRef<HTMLDialogElement>(null), cadre = useRef<HTMLIFrameElement>(null), [pret, setPret] = useState(false);
  useEffect(() => { const b = boite.current!; b.showModal(); document.documentElement.classList.add('fige'); return () => { document.documentElement.classList.remove('fige'); b.close(); }; }, []);
  const page = () => { try { return cadre.current?.contentDocument ?? null; } catch { return null; } };
  useEffect(() => { const f = (e: MessageEvent) => { if (e.source === cadre.current?.contentWindow && e.data?.commande) commander(e.data.commande); }; addEventListener('message', f); return () => removeEventListener('message', f); });
  const charge = () => { if (systeme?.metier === metier) cadre.current?.contentWindow?.postMessage({ reprendre: systeme }, '*'); else page()?.querySelector<HTMLElement>(`#met [data-v="${metier}"][aria-pressed="false"]`)?.click(); setPret(true); };
  const suite = () => { const b = page()?.querySelector<HTMLElement>('#creer'); if (b) b.click(); else commander(null); };
  return (
    <dialog className="demo" ref={boite} aria-label="Essayer Cabinet 3D" onCancel={e => { e.preventDefault(); fermer(); }}>
      <div className="demo-barre"><button className="bouton contour petit" onClick={fermer}>Retour au site</button><button className="bouton clair petit" onClick={suite}>Commander ce système</button></div>
      {!pret && <p className="demo-attente">Préparation de votre système…</p>}
      <iframe ref={cadre} src="./generateur.html" title="Générateur de système de cabinet" onLoad={charge} />
    </dialog>
  );
}
