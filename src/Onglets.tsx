import { useLayoutEffect, useRef } from 'react';
import { analyser, fermerOnglet, useNavigation } from './navigation';
import { recetteDe } from './outils';

/** Dès qu'une recette est en onglet, cette barre remplace l'en-tête. */
export function Onglets() {
  const { onglets, courant, listeRecettes } = useNavigation();
  const liste = useRef<HTMLDivElement>(null);
  const { type, id } = analyser(courant);
  const actif = type === 'recette' ? id : '';

  useLayoutEffect(() => {
    document.body.classList.toggle('multi', onglets.length > 0);
  }, [onglets.length]);
  // Garde l'onglet actif visible dans la barre.
  useLayoutEffect(() => {
    const el = liste.current?.querySelector('.actif');
    if (!liste.current || !el) return;
    const l = liste.current.getBoundingClientRect(), e = el.getBoundingClientRect();
    if (e.left < l.left) liste.current.scrollLeft += e.left - l.left;
    else if (e.right > l.right) liste.current.scrollLeft += e.right - l.right;
  }, [actif, onglets.length]);

  if (!onglets.length) return null;
  return (
    <nav className="onglets" aria-label="Recettes ouvertes">
      <div className="onglets-liste" ref={liste}>
        {onglets.map((o) => {
          const titre = recetteDe(o.id)!.titre;
          return (
            <div key={o.id} className={`onglet${o.id === actif ? ' actif' : ''}`}>
              <a href={o.h} title={titre} aria-current={o.id === actif ? 'page' : undefined}><span>{titre}</span></a>
              <button
                type="button"
                aria-label={`Fermer ${titre}`}
                onClick={() => {
                  fermerOnglet(o.id);
                  liste.current?.querySelector<HTMLElement>('.actif a')?.focus({ preventScroll: true });
                }}
              >
                ×
              </button>
            </div>
          );
        })}
      </div>
      <a className="onglet-plus" href={listeRecettes} aria-label="Ouvrir une autre recette" title="Ouvrir une autre recette">＋</a>
    </nav>
  );
}
