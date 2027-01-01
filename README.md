# Mes recettes

Site en React, construit par Vite en HTML, CSS et JavaScript pour GitHub Pages :
temps de cuisson par légume selon le mode (cocotte-minute, vapeur, eau bouillante, four)
et recettes personnelles.

## Structure

- `data/recettes.ts`, `data/legumes.ts` : les recettes, les légumes et leurs temps de cuisson
- `src/` : pages, navigation, style
- `src/iris/` : composants du design system Iris (cartes, filtres, onglets, minuteur, partage…), copiés, à corriger là-bas d'abord
- `public/` : fichiers recopiés tels quels (photos, icônes, page 404, image de partage)
- `public/parametres.js`, `sw.js`, `impression.css`, `qrcode.js` (Kazuhiko Arase, licence MIT) : modèles communs du dépôt privé `agents-skills`, à corriger là-bas d'abord
- `public/iris-celebrations.js` : animations du design system Iris (fin du minuteur, bouton « C'est prêt ! »)

## Travailler sur le site

Node 22 ou plus récent : `npm install`, puis `npm run dev`. `npm run build` vérifie les types et construit `dist/`.

## Ajouter un légume ou une recette

Ajouter une entrée dans `data/legumes.ts` ou `data/recettes.ts` en suivant
le modèle déjà présent. Une recette apparaît automatiquement sur la page des
légumes listés dans son champ `legumes`.

Chaque recette a un `type` (entrée, plat, dessert) et des `themes` : les listes `TYPES` et `THEMES`
sont en haut de `data/recettes.ts`. Le thème « 30 min max » se calcule tout seul.

Une nouvelle photo se met dans `public/images/`. Elle est ajoutée toute seule à la copie hors ligne.

## Onglets

Le bouton « ＋ » d'une recette (dans la liste, ou « Ouvrir une autre recette » dans la recette)
l'ouvre dans un onglet. Dès qu'il y a un onglet, la barre d'onglets remplace l'en-tête, tout en haut,
et chaque recette ouverte s'y ajoute. Onglets et position de lecture sont gardés sur l'appareil.

## Paramètres et hors ligne

Le bouton en haut à droite donne la date de mise à jour, le mode hors ligne, la place utilisée,
le partage, la réparation et le signalement d'un problème. La dernière page ouverte et le
minuteur en cours sont gardés sur l'appareil.

## Publier sur GitHub Pages

Chaque envoi sur `main` lance `.github/workflows/publier.yml`, qui construit le site et le met en ligne.
Si la construction échoue (erreur dans une recette, par exemple), le site en ligne ne change pas.

Réglage à faire une fois : Settings → Pages → Source « GitHub Actions ».

## Adresses partageables

Tout l'état de la vue est dans l'adresse, donc le bouton retour et les liens partagés
redonnent exactement la même vue :

- `#/cuissons` : temps de cuisson par légume
- `#/recettes?type=plat&theme=four&q=tarte` : recettes filtrées par type, thème et recherche
- `#/legume/carotte/vapeur` : un légume avec le mode de cuisson choisi
- `#/recette/houmous-maison/qr` : une recette avec la fenêtre QR code ouverte
- `#/recette/<id>?pers=4` : une recette à `portions` avec le nombre de personnes choisi
