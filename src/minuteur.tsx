import { useEffect, useState } from 'react';
import { feter } from './iris';
import { ecrire, lire } from './outils';

interface Compte { fin: number; label: string }

const resteAvant = (fin: number) => Math.max(0, Math.round((fin - Date.now()) / 1000));

function sonner() {
  try { navigator.vibrate?.([300, 150, 300, 150, 300]); } catch { /* vibreur absent */ }
  try {
    const ctx = new AudioContext();
    for (const t of [0, 0.5, 1]) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(0.25, ctx.currentTime + t);
      o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.3);
    }
  } catch { /* son refusé */ }
}

export function useMinuteur() {
  // Minuteur lancé avant de fermer la page : il reprend, ou signale qu'il a sonné depuis moins de 30 min.
  const [compte, setCompte] = useState<Compte | null>(() => {
    const garde = lire<Compte>('minuteur');
    return garde && garde.fin > Date.now() - 30 * 60000 ? garde : null;
  });
  return {
    compte,
    lancer(minutes: number, label: string) {
      const c = { fin: Date.now() + minutes * 60000, label };
      ecrire('minuteur', c);
      setCompte(c);
    },
    arreter() {
      ecrire('minuteur', null);
      setCompte(null);
    },
  };
}

export function Minuteur({ compte, arreter }: { compte: Compte; arreter: () => void }) {
  const [reste, setReste] = useState(() => resteAvant(compte.fin));
  useEffect(() => {
    const maj = () => {
      const r = resteAvant(compte.fin);
      setReste(r);
      if (r) return;
      clearInterval(tic);
      sonner();
      feter('C’est cuit !');
    };
    const tic = setInterval(maj, 250);
    maj();
    return () => clearInterval(tic);
  }, [compte]);

  const deux = (n: number) => String(n).padStart(2, '0');
  return (
    <div className={`minuteur${reste ? '' : ' fini'}`}>
      <span>{compte.label}</span>
      <strong>{deux(Math.floor(reste / 60))}:{deux(reste % 60)}</strong>
      <button type="button" onClick={arreter}>Arrêter</button>
    </div>
  );
}
