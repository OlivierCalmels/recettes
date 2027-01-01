import { useEffect, useRef, useState } from 'react';
import type { Recette } from '../data/types';
import { quitterQr } from './navigation';
import { adresseRecette } from './outils';

declare global {
  interface Window {
    qrcode?: (type: number, correction: string) => {
      addData(t: string): void; make(): void; createSvgTag(o: object): string;
    };
  }
}

export const lienRecette = (r: Recette, suite: string) => `${location.href.split('#')[0]}${adresseRecette(r.id)}${suite}`;

function qrSvg(texte: string) {
  const q = window.qrcode?.(0, 'M');
  if (!q) return '';
  q.addData(texte);
  q.make();
  return q.createSvgTag({ cellSize: 4, margin: 16, scalable: true });
}

export function BoutonCopier({ texte, copie, url, className }: { texte: string; copie: string; url: string; className?: string }) {
  const [etat, setEtat] = useState(texte);
  async function copier() {
    try { await navigator.clipboard.writeText(url); setEtat(copie); } catch { setEtat('Copie impossible'); }
    setTimeout(() => setEtat(texte), 2000);
  }
  return <button type="button" className={className} onClick={copier}>{etat}</button>;
}

export function Partage({ recette, suite }: { recette: Recette; suite: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  const url = lienRecette(recette, suite);
  return (
    <dialog ref={ref} className="partage" onClose={quitterQr}>
      <h2>{recette.titre}</h2>
      <p className="muted">Scanne ce QR code avec l'appareil photo d'un téléphone pour ouvrir la recette.</p>
      <div className="qr" dangerouslySetInnerHTML={{ __html: qrSvg(url) }} />
      <p className="lien">{url}</p>
      <div className="actions">
        <BoutonCopier texte="Copier le lien" copie="Lien copié ✓" url={url} />
        {'share' in navigator && (
          <button type="button" onClick={() => { navigator.share({ title: recette.titre, url }).catch(() => {}); }}>Partager…</button>
        )}
        <button type="button" className="principal" onClick={() => ref.current?.close()}>Fermer</button>
      </div>
    </dialog>
  );
}
