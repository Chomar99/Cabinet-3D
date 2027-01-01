import { useEffect, useRef } from 'react';

// Les morceaux dispersés rejoignent le dossier pendant le défilement
const MORCEAUX = [
  { quoi: 'Allergies', ou: 'Dans la mémoire du médecin', x: -118, y: -62, r: -7 },
  { quoi: 'Dernière ordonnance', ou: 'Chez le patient', x: 112, y: -78, r: 6 },
  { quoi: 'Radio', ou: 'Sur un autre poste', x: 126, y: 8, r: -4 },
  { quoi: 'Visites passées', ou: 'Sur une fiche papier', x: -128, y: 22, r: 5 },
  { quoi: 'Prochain contrôle', ou: 'Dans le carnet de rendez-vous', x: -104, y: 92, r: -5 },
  { quoi: 'Appel d’hier soir', ou: 'Sur un bout de papier', x: 108, y: 90, r: 8 },
];
export default function Reunion() {
  const bloc = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = bloc.current!;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const maj = () => {
      raf = 0;
      const r = el.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      el.querySelectorAll<HTMLElement>('[data-i]').forEach(n => {
        const i = +n.dataset.i!, k = Math.min(1, Math.max(0, (p - 0.06 - i * 0.11) / 0.28)), e = k * k * (3 - 2 * k);
        n.style.setProperty('--k', e.toFixed(3));
        n.classList.toggle('la', k > 0.85);
      });
    };
    const defile = () => { raf ||= requestAnimationFrame(maj); };
    el.classList.add('anime'); maj();
    addEventListener('scroll', defile, { passive: true }); addEventListener('resize', defile);
    return () => { removeEventListener('scroll', defile); removeEventListener('resize', defile); cancelAnimationFrame(raf); };
  }, []);
  return (
    <div className="reunion" ref={bloc}>
      <div className="reunion-fixe">
        <h2>L’information existe. Elle est au mauvais endroit.</h2>
        <div className="table">
          {MORCEAUX.map((m, i) => <div key={m.quoi} className="morceau" data-i={i} style={{ '--x': m.x, '--y': m.y, '--r': m.r + 'deg' } as React.CSSProperties}><b>{m.quoi}</b><span>{m.ou}</span></div>)}
          <div className="central">
            <p>Un seul dossier</p>
            <ul>{MORCEAUX.map((m, i) => <li key={m.quoi} data-i={i}>{m.quoi}</li>)}</ul>
          </div>
        </div>
      </div>
    </div>
  );
}
