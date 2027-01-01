import { useEffect, useRef, useState } from 'react';

// Le générateur existant, ouvert par-dessus le site. Il est servi par le même domaine, on peut donc y choisir le métier.
export default function Demo({ metier, fermer, reserver }: { metier: string; fermer(): void; reserver(c: { nom?: string; metier?: string }): void }) {
  const boite = useRef<HTMLDialogElement>(null), cadre = useRef<HTMLIFrameElement>(null), [pret, setPret] = useState(false);
  useEffect(() => { const b = boite.current!; b.showModal(); document.documentElement.classList.add('fige'); return () => { document.documentElement.classList.remove('fige'); b.close(); }; }, []);
  const page = () => { try { return cadre.current?.contentDocument ?? null; } catch { return null; } };
  const charge = () => { page()?.querySelector<HTMLElement>(`#met [data-v="${metier}"][aria-pressed="false"]`)?.click(); setPret(true); };
  const suite = () => {
    const doc = page(), champ = doc?.querySelector<HTMLInputElement>('#nom');
    // Le nom d'exemple du générateur n'est pas celui du visiteur
    reserver({ nom: champ && champ.value !== champ.defaultValue && champ.value !== 'Cabinet Dr Amal Ferchichi' ? champ.value : undefined, metier: doc?.querySelector<HTMLElement>('#met [aria-pressed="true"]')?.dataset.v });
  };
  return (
    <dialog className="demo" ref={boite} aria-label="Essayer Cabinet 3D" onCancel={e => { e.preventDefault(); fermer(); }}>
      <div className="demo-barre"><button className="bouton contour petit" onClick={fermer}>Retour au site</button><button className="bouton clair petit" onClick={suite}>Réserver ce système</button></div>
      {!pret && <p className="demo-attente">Préparation de votre système…</p>}
      <iframe ref={cadre} src="./generateur.html" title="Générateur de système de cabinet" onLoad={charge} />
    </dialog>
  );
}
