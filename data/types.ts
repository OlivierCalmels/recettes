export interface Mode { nom: string; icone: string; depart: string }
export interface Temps { decoupe: string; min: number; max: number }
export interface Legume {
  id: string;
  nom: string;
  icone?: string;
  saison?: string;
  preparation?: string;
  test?: string;
  cuissons: Record<string, Temps[]>;
  /** Départ du temps propre à ce légume, par mode de cuisson. */
  departs?: Record<string, string>;
  conseils?: string[];
}

export interface TypePlat { nom: string; icone: string; vide: string }
export interface Theme {
  nom: string;
  icone: string;
  /** Affiché aussi sur la carte et la page de chaque recette. */
  etiquette?: boolean;
}
/** Une ligne, ou le titre d'une nouvelle partie. */
export type Ligne = string | { partie: string };
/** Mode d'emploi des champs : en tête de recettes.ts. */
export interface Recette {
  id: string;
  titre: string;
  type: string;
  themes?: string[];
  legumes?: string[];
  personnes?: number;
  portions?: number[];
  preparation?: number;
  cuisson?: number;
  ingredients: Ligne[];
  etapes: Ligne[];
  notes?: string;
  photo?: string;
  photos?: { src: string; legende?: string }[];
}
