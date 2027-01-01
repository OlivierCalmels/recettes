import { RECETTES } from '../data/recettes';
import type { Ligne, Recette, Temps } from '../data/types';

export const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const duree = (t: Temps) => (t.min === t.max ? `${t.min} min` : `${t.min}–${t.max} min`);
export const recetteDe = (id: string) => RECETTES.find((r) => r.id === id);
export const adresseRecette = (id: string) => `#/recette/${encodeURIComponent(id)}`;

// Enregistre sur l'appareil. Clés préfixées : tous les sites de la même adresse partagent ce stockage.
export function lire<T>(cle: string): T | null {
  try { return JSON.parse(localStorage.getItem(`recettes-${cle}`) ?? 'null'); } catch { return null; }
}
export function ecrire(cle: string, valeur: unknown) {
  try { localStorage.setItem(`recettes-${cle}`, JSON.stringify(valeur)); } catch { /* stockage refusé */ }
}

export function aTheme(r: Recette, theme: string) {
  if (theme !== 'rapide') return (r.themes ?? []).includes(theme);
  const total = (r.preparation ?? 0) + (r.cuisson ?? 0);
  return total > 0 && total <= 30;
}

// Dans une recette à `portions`, une quantité entre accolades suit le nombre de personnes.
// {2|gousse|gousses} accorde aussi le mot : « 1 gousse », « 2 gousses ».
export const quantites = (texte: string, facteur: number) =>
  texte.replace(/\{(\d+(?:[.,]\d+)?)(?:\|([^|}]*)\|([^|}]*))?\}/g, (_, n: string, un?: string, plusieurs?: string) => {
    const q = Math.round(parseFloat(n.replace(',', '.')) * facteur * 100) / 100;
    return q.toLocaleString('fr-FR') + (un ? ` ${q < 2 ? un : plusieurs}` : '');
  });

/** Découpe une liste d'ingrédients ou d'étapes : { partie: "Sauce" } ouvre une nouvelle partie. */
export function enParties(entrees: Ligne[]) {
  const parties: { titre?: string; lignes: string[] }[] = [{ lignes: [] }];
  for (const e of entrees) {
    if (typeof e === 'string') parties.at(-1)!.lignes.push(e);
    else parties.push({ titre: e.partie, lignes: [] });
  }
  return parties.filter((p) => p.lignes.length);
}
