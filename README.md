# Mes recettes

Site statique (HTML, CSS, JavaScript, sans dépendance) pour GitHub Pages :
temps de cuisson par légume selon le mode (cocotte-minute, vapeur, eau bouillante)
et recettes personnelles.

## Structure

- `index.html` : la page unique du site
- `data/legumes.js` : les légumes et leurs temps de cuisson
- `data/recettes.js` : les recettes
- `assets/` : style et logique (recherche, pages, minuteur, QR code de partage)
- `parametres.js`, `sw.js`, `impression.css`, `qrcode.js` (Kazuhiko Arase, licence MIT) : modèles communs du dépôt privé `agents-skills`, à corriger là-bas d'abord
- `404.html`, `apercu.jpg` : page introuvable et image de partage

## Ajouter un légume ou une recette

Ajouter une entrée dans `data/legumes.js` ou `data/recettes.js` en suivant
le modèle déjà présent. Une recette apparaît automatiquement sur la page des
légumes listés dans son champ `legumes`.

Chaque recette a un `type` (entrée, plat, dessert) et des `themes` : les listes `TYPES` et `THEMES`
sont en haut de `data/recettes.js`. Le thème « 30 min max » se calcule tout seul.

Une nouvelle photo se met dans `images/` **et** dans la liste `FICHIERS`, en haut de `sw.js` :
sans cela, elle manquerait hors ligne.

## Onglets

Le bouton « ＋ » d'une recette (dans la liste, ou « Ouvrir une autre recette » dans la recette)
l'ouvre dans un onglet. Dès qu'il y a un onglet, la barre d'onglets remplace l'en-tête, tout en haut,
et chaque recette ouverte s'y ajoute. Onglets et position de lecture sont gardés sur l'appareil.

## Paramètres et hors ligne

Le bouton en haut à droite donne la date de mise à jour, le mode hors ligne, la place utilisée,
le partage, la réparation et le signalement d'un problème. La dernière page ouverte et le
minuteur en cours sont gardés sur l'appareil.

## Publier sur GitHub Pages

1. Pousser ces fichiers à la racine du dépôt (branche `main`).
2. Dans le dépôt : Settings → Pages → Source « Deploy from a branch », branche `main`, dossier `/ (root)`.
3. Le site est en ligne quelques minutes plus tard sur `https://<pseudo>.github.io/<dépôt>/`.

Le site fonctionne aussi en ouvrant simplement `index.html` dans un navigateur.

## Adresses partageables

Tout l'état de la vue est dans l'adresse, donc le bouton retour et les liens partagés
redonnent exactement la même vue :

- `#/cuissons` : temps de cuisson par légume
- `#/recettes?type=plat&theme=four&q=tarte` : recettes filtrées par type, thème et recherche
- `#/legume/carotte/vapeur` : un légume avec le mode de cuisson choisi
- `#/recette/houmous-maison/qr` : une recette avec la fenêtre QR code ouverte
- `#/recette/<id>?pers=4` : une recette à `portions` avec le nombre de personnes choisi
