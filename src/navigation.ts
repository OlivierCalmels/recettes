// Navigation et onglets. Tout l'état de la vue est dans l'adresse :
//   #/cuissons?q=chou                         temps de cuisson, avec recherche
//   #/recettes?type=plat&theme=four&q=tarte   recettes filtrées
//   #/legume/carotte/vapeur                   légume + mode de cuisson
//   #/recette/houmous-maison/qr               recette avec la fenêtre QR code ouverte
//   #/recette/<id>?pers=4                     recette à portions, nombre de personnes choisi
import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { LEGUMES } from '../data/legumes';
import { adresseRecette, ecrire, lire, recetteDe } from './outils';

/** Recette ouverte en onglet : h = adresse (nombre de personnes compris), y = position de lecture. */
export interface Onglet { id: string; h: string; y: number }
export interface Etat {
  courant: string;
  /** Dernière liste vue, filtres compris : le lien « ← Recettes » y ramène. */
  listeRecettes: string;
  onglets: Onglet[];
  /** Change à chaque navigation, pas pendant la frappe dans une recherche. */
  visite: number;
}

const sansQr = (h: string) => h.replace(/\/qr(?=$|\?)/, '');
const chemin = (h: string) => h.split('?')[0];
const page = (h: string) => chemin(h).split('/').slice(0, 3).join('/');
const decoder = (s = '') => { try { return decodeURIComponent(s); } catch { return s; } };

export function analyser(h: string) {
  const [, type = '', id, extra = ''] = chemin(h).split('/');
  return { type, id: decoder(id), extra, params: new URLSearchParams(h.split('?')[1] ?? '') };
}

const gardes = lire<Onglet[]>('onglets');
let etat: Etat = {
  courant: '#/',
  listeRecettes: '#/recettes',
  onglets: Array.isArray(gardes) ? gardes.filter((o) => o && recetteDe(o.id) && /^#\/recette\//.test(o.h)) : [],
  visite: 0,
};
let qrOuvertIci = false; // QR ouvert par le bouton (et non par un lien partagé)

const abonnes = new Set<() => void>();
const abonner = (f: () => void) => { abonnes.add(f); return () => { abonnes.delete(f); }; };
export const useNavigation = () => useSyncExternalStore(abonner, () => etat);

// L'affichage suit tout de suite : la position de lecture se règle juste après.
function changer(suite: Partial<Etat>) {
  etat = { ...etat, ...suite };
  flushSync(() => abonnes.forEach((f) => f()));
}

// ---------- Onglets ----------
const ongletDe = (id: string) => etat.onglets.find((o) => o.id === id);
function idCourant() {
  const { type, id } = analyser(etat.courant);
  return type === 'recette' ? id : '';
}
function avecOnglet(id: string, h: string, y = 0) {
  return ongletDe(id) ? etat.onglets.map((o) => (o.id === id ? { ...o, h } : o)) : [...etat.onglets, { id, h, y }];
}
function poserOnglets(onglets: Onglet[]) {
  ecrire('onglets', onglets);
  changer({ onglets });
}
export const ouvrirOnglet = (id: string, h = adresseRecette(id), y = 0) => poserOnglets(avecOnglet(id, h, y));
export function fermerOnglet(id: string) {
  const i = etat.onglets.findIndex((o) => o.id === id);
  if (i < 0) return;
  const reste = etat.onglets.filter((o) => o.id !== id);
  if (id !== idCourant()) return poserOnglets(reste);
  etat = { ...etat, onglets: reste };
  ecrire('onglets', reste);
  aller((reste[i] ?? reste[i - 1] ?? { h: etat.listeRecettes }).h, true);
}
// Retient où en est la lecture, pour y revenir en changeant d'onglet.
function noterPosition() {
  const id = idCourant();
  if (!ongletDe(id)) return;
  const onglets = etat.onglets.map((o) => (o.id === id ? { ...o, y: Math.round(scrollY) } : o));
  etat = { ...etat, onglets };
  ecrire('onglets', onglets);
}

// ---------- Pages ----------
const retenirVue = () => ecrire('vue', { h: etat.courant, y: Math.round(scrollY) });

function afficher(h: string) {
  let courant = h || '#/';
  // Ancienne adresse de recherche sur l'accueil : elle ouvre la même recherche dans les recettes.
  if (/^#\/\?q=/.test(courant)) {
    courant = courant.replace('#/', '#/recettes');
    history.replaceState(null, '', courant);
  }
  const { type, id } = analyser(courant);
  let { onglets, listeRecettes } = etat;
  if (type === 'recettes') listeRecettes = courant;
  // Dès qu'un onglet est ouvert, toute recette consultée y prend place.
  if (type === 'recette' && onglets.length && recetteDe(id)) {
    onglets = avecOnglet(id, sansQr(courant));
    ecrire('onglets', onglets);
  }
  changer({ courant, listeRecettes, onglets, visite: etat.visite + 1 });
  retenirVue();
}

// À poser après le changement d'adresse, pour que l'historique garde les bons noms.
function titrer() {
  const { type, id } = analyser(etat.courant);
  const nom = type === 'recette' ? recetteDe(id)?.titre ?? 'Page introuvable'
    : type === 'legume' ? LEGUMES.find((l) => l.id === id)?.nom ?? 'Page introuvable'
    : type === 'cuissons' ? 'Temps de cuisson' : '';
  document.title = nom ? `${nom} · Mes recettes` : 'Mes recettes';
}

export function aller(h: string, remplacer = false) {
  const memePage = page(h) === page(etat.courant);
  noterPosition();
  // Recette déjà en onglet : on la retrouve comme on l'avait laissée (personnes, position).
  if (!memePage && /^#\/recette\/[^/?]+$/.test(h)) h = ongletDe(analyser(h).id)?.h ?? h;
  afficher(h);
  if (remplacer) history.replaceState(null, '', h);
  else history.pushState(null, '', h);
  titrer();
  if (!memePage) scrollTo(0, ongletDe(idCourant())?.y ?? 0);
}

/** Met à jour l'adresse sans compter de nouvelle visite (frappe dans une recherche). */
export function remplacerUrl(h: string) {
  history.replaceState(null, '', h);
  changer({ courant: h, listeRecettes: analyser(h).type === 'recettes' ? h : etat.listeRecettes });
  retenirVue();
}

export function ouvrirQr(id: string, suite: string) {
  qrOuvertIci = true;
  aller(`${adresseRecette(id)}/qr${suite}`);
}
/** Fermeture par le bouton ou Échap : on revient à la recette dans l'historique. */
export function quitterQr() {
  if (analyser(etat.courant).extra !== 'qr') return;
  if (qrOuvertIci) { qrOuvertIci = false; history.back(); }
  else aller(sansQr(etat.courant), true);
}

/** Branche la navigation, puis affiche la page : `monter` fait le premier rendu. */
export function demarrer(monter: () => void) {
  // Sans vue dans l'adresse (icône de l'écran d'accueil), on rouvre la dernière, là où elle en était.
  const derniere = lire<{ h?: string; y?: number }>('vue');
  let depart = location.hash;
  if (!depart) {
    depart = derniere?.h && /^#\//.test(derniere.h) ? sansQr(derniere.h) : '#/';
    history.replaceState(null, '', depart);
  }
  const quitter = () => { retenirVue(); noterPosition(); };
  addEventListener('pagehide', quitter);
  document.addEventListener('visibilitychange', () => { if (document.hidden) quitter(); });
  addEventListener('popstate', () => {
    qrOuvertIci = false;
    noterPosition();
    afficher(location.hash);
    titrer();
  });
  // Tous les liens internes (#/…) passent par ici.
  document.addEventListener('click', (ev) => {
    const a = (ev.target as Element).closest?.('a[href^="#/"]');
    if (!a) return;
    ev.preventDefault();
    // D'un onglet à l'autre, on remplace l'adresse : le bouton retour ramène à la liste, pas à chaque aller-retour.
    aller(a.getAttribute('href')!, !!a.closest('.iris-site-tab-strip__tab') && !!idCourant());
  });
  afficher(depart);
  flushSync(monter);
  titrer();
  if (derniere?.h === etat.courant && derniere.y) scrollTo(0, derniere.y);
}
