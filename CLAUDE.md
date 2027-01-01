# Consignes pour Claude

- Après avoir ajouté ou mis à jour une recette, toujours redonner le lien du site GitHub Pages : https://oliviercalmels.github.io/recettes/
  Quand c'est possible, donner aussi le lien direct vers la recette : `https://oliviercalmels.github.io/recettes/#/recette/<id>`
- Les recettes sont dans `data/recettes.ts`, en suivant le modèle en tête du fichier. Les légumes sont dans `data/legumes.ts`.
- Une nouvelle photo se met dans `public/images/`. La liste hors ligne (`FICHIERS` de `sw.js`) se remplit toute seule à la construction.
- Site en React : ne jamais modifier ni valider `dist/`. Un envoi sur `main` construit et publie le site (`.github/workflows/publier.yml`).
- Ce site suit les règles du dépôt `agents-skills`, avec ces différences :
  - `outils/publier.sh` ne convient pas, car il vérifie la racine du dépôt. À la place : `git pull --rebase`, puis
    `npm ci && npm run build && git init -q dist && python3 CHEMIN/agents-skills/outils/verifier.py dist`, puis `git push`.
  - `outils/mettre-a-jour.py` se lance sur `public/`.
- Composants d'interface : `src/iris/` est une copie des paquets `site-*` d'Iris, et `public/iris-celebrations.js` celle de ses animations.
  Ne jamais les modifier ici : corriger dans Iris, puis lancer `node scripts/copy-site.mjs CHEMIN/recettes/src/iris` depuis Iris.
  Pour un nouvel élément réutilisable, l'ajouter d'abord dans Iris.
- Le dépôt est public : n'y copier aucun composant d'Iris en dehors de `site-*` et `celebrations`.
