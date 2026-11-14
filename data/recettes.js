// Tes recettes. Modèle d'une entrée :
// {
//   id: "carottes-vichy",            // identifiant unique, sans espace ni accent
//   titre: "Carottes Vichy",
//   legumes: ["carotte"],            // ids des légumes concernés (lien depuis leur page)
//   personnes: 4,
//   preparation: 10,                 // minutes
//   cuisson: 25,                     // minutes
//   ingredients: ["600 g de carottes", "30 g de beurre"],
//   etapes: ["Éplucher les carottes…", "…"],
//   notes: "Facultatif",
//   photo: "images/mon-plat.jpg",  // facultatif, photo dans le dossier images/
//   photos: [{ src: "images/etape.jpg", legende: "…" }]  // facultatif, photos en plus, en bas de la recette
// }
window.RECETTES = [
  {
    id: "houmous-maison",
    titre: "Houmous maison",
    legumes: [],
    personnes: 4,
    preparation: 10,
    ingredients: [
      "1 boîte de pois chiches (400 g, soit environ 250 g égouttés)",
      "3 à 4 c. à soupe d'aquafaba (le liquide de la boîte de pois chiches)",
      "1 gousse d'ail",
      "Le jus d'½ citron",
      "1 c. à café de cumin moulu",
      "Sel",
      "Pour finir : une pincée de cumin en grains et un filet d'huile d'olive",
    ],
    etapes: [
      "Égoutter les pois chiches au-dessus d'un bol pour garder l'aquafaba.",
      "Éplucher la gousse d'ail (la dégermer si besoin).",
      "Mixer les pois chiches avec l'ail, le jus de citron, le cumin moulu et une pincée de sel.",
      "Ajouter l'aquafaba cuillère par cuillère en mixant, jusqu'à obtenir une texture lisse et crémeuse.",
      "Goûter et rectifier en sel, citron ou cumin.",
      "Verser dans un bol, parsemer de cumin en grains et arroser d'un filet d'huile d'olive.",
    ],
    notes:
      "Le secret : le cumin moulu dans le houmous pour le goût, et un peu de cumin en grains sur le dessus avec l'huile d'olive pour que ce soit joli.",
  },
  {
    id: "rillettes-maquereau-tomate-basilic",
    titre: "Rillettes de maquereau, tomate et basilic",
    legumes: [],
    personnes: 4,
    preparation: 5,
    ingredients: [
      "2 boîtes de maquereau à la tomate et au basilic",
      "Facultatif : un peu de sauce sriracha ou d'une autre sauce pimentée",
      "Facultatif : quelques cornichons malossol ou à la paysanne",
      "Pour servir : du pain ou des gressins",
    ],
    etapes: [
      "Mixer le contenu des deux boîtes de maquereau, sauce comprise.",
      "Pour relever, ajouter un peu de sriracha ou d'une autre sauce pimentée et mélanger.",
      "Pour du croquant, couper les cornichons en petits morceaux et les incorporer à la cuillère.",
      "Servir sur du pain ou avec des gressins.",
    ],
    notes:
      "C'est déjà très bon nature ; la sauce pimentée et les cornichons sont des options pour varier.",
  },
  {
    id: "tarte-ricotta-courgette",
    titre: "Tarte salée ricotta courgette",
    photo: "images/tarte-aux-courgettes.jpg",
    legumes: ["courgette", "carotte"],
    personnes: 4,
    preparation: 20,
    cuisson: 45,
    ingredients: [
      "1 pâte feuilletée ou brisée, selon ce qu'on a",
      "250 g de ricotta",
      "2 courgettes",
      "Sel, poivre",
      "Version tomate : 1 à 2 c. à soupe de concentré de tomate",
      "Ou version carotte et champignons : 1 ou 2 carottes, quelques champignons et 1 gousse d'ail",
      "Facultatif, pour la décoration : quelques tomates séchées",
    ],
    etapes: [
      "Préchauffer le four à 180 °C. Étaler la pâte dans un moule à tarte.",
      "Préparer l'appareil en assaisonnant la ricotta, puis choisir une version :",
      "Version tomate : mélanger le concentré de tomate dans la ricotta.",
      "Version carotte et champignons : faire cuire les carottes (voir la page Carotte pour les temps) et les écraser ; couper les champignons en petits morceaux et les faire revenir à la poêle avec l'ail. Mélanger les carottes écrasées dans la ricotta, puis ajouter les champignons (en morceaux, pas écrasés).",
      "Étaler l'appareil sur la pâte.",
      "Trancher finement les courgettes et les disposer par-dessus.",
      "Facultatif : couper des tomates séchées en morceaux et les répartir sur le dessus pour décorer.",
      "Enfourner 45 minutes à 180 °C, puis il n'y a plus qu'à se régaler.",
    ],
    notes:
      "Deux versions au choix pour l'appareil : la version tomate (concentré de tomate dans la ricotta) ou la version carotte et champignons. On peut aussi la faire nature, avec juste la ricotta et les courgettes.",
  },
  {
    id: "chips-maison-friteuse",
    titre: "Chips maison à la friteuse",
    photo: "images/chips-maison.jpg",
    photos: [
      { src: "images/chips-maison-egouttage.jpg", legende: "Les tranches rincées, égouttées dans la passoire : c'est comme ça qu'elles ont donné les chips les plus croustillantes." },
      { src: "images/chips-maison-torchon.jpg", legende: "Le premier essai, tranches séchées au torchon : finalement moins croustillantes." },
    ],
    legumes: ["pomme-de-terre"],
    personnes: 4,
    preparation: 30,
    cuisson: 30,
    ingredients: [
      "4 à 5 pommes de terre de consommation (environ 800 g)",
      "Huile de friture",
      "Sel fin",
    ],
    etapes: [
      "Éplucher les pommes de terre (facultatif) et les couper en tranches très fines, environ 2 mm, à la mandoline ou au couteau.",
      "Faire tremper les tranches dans l'eau froide, puis rincer plusieurs fois jusqu'à ce que l'eau reste claire, pour retirer l'amidon.",
      "Égoutter les tranches dans une passoire et les laisser s'égoutter un moment. Pas besoin de les sécher au torchon : encore un peu humides, elles ont donné des chips plus croustillantes.",
      "Chauffer l'huile de la friteuse à 165–170 °C réels (réglage 180 °C sur ma friteuse, vérifié au thermomètre). Une seule cuisson suffit, pas de double cuisson comme pour les frites.",
      "Plonger les tranches par petites quantités, en une seule couche, et remuer pour qu'elles ne collent pas.",
      "Cuire 8 minutes, jusqu'à ce qu'elles soient dorées et que les bulles se calment presque.",
      "Égoutter sur du papier absorbant et saler aussitôt. Elles finissent de croustiller en refroidissant.",
    ],
    notes:
      "Si les premières restent molles une fois refroidies, laisser les suivantes une minute de plus. Plus l'huile est chaude, plus elles brunissent vite sans croustiller ; plus elle est froide, plus elles boivent l'huile. Des tranches plus fines (1 à 1,5 mm) cuisent plus vite et donnent des chips plus légères. Mes essais (tranches de 2 mm, friteuse) : réglage 170 °C pendant 6 minutes, chips un peu molles même refroidies. Le bon résultat : réglage 180 °C, 8 minutes, tranches simplement égouttées à la passoire, plus croustillantes que celles séchées au torchon. Ma friteuse chauffe moins que ce qu'elle affiche : réglée sur 180 °C, l'huile mesurée au thermomètre est à 165 °C (et à 140 °C pour un réglage à 170 °C). Vérifier la température réelle au thermomètre, avant de plonger les chips.",
  },
  {
    id: "jarret-demi-sel-chou-poireaux-cocotte",
    titre: "Jarret de porc demi-sel, chou et poireaux à la cocotte-minute",
    photo: "images/jarret-cocotte.jpg",
    photos: [
      { src: "images/jarret-legumes-prepares.jpg", legende: "Les légumes prêts : blancs et vert de poireaux émincés, carottes épluchées, chou en dessous." },
    ],
    legumes: ["carotte"],
    personnes: 3,
    preparation: 20,
    cuisson: 65,
    ingredients: [
      "1 jarret de porc demi-sel (environ 700 g)",
      "1 chou vert",
      "Des poireaux (le blanc et le vert)",
      "Quelques carottes",
      "1 c. à soupe d'huile",
      "1 cube de bouillon",
      "Facultatif : 1 oignon piqué d'un clou de girofle, thym, laurier, poivre en grains",
      "Pas de sel",
      "Pour servir : moutarde et cornichons",
    ],
    etapes: [
      "Dessaler : mettre le jarret dans la cocotte, couvrir d'eau froide, porter à ébullition et laisser bouillir une dizaine de minutes. Jeter l'eau (et la mousse grise qui s'est formée).",
      "Sécher le jarret avec du papier absorbant, puis le faire dorer dans l'huile bien chaude, quelques minutes sur chaque face.",
      "Déglacer avec un peu d'eau en grattant bien les sucs au fond de la cocotte.",
      "Couvrir le jarret d'eau (sans dépasser les 2/3 de la cocotte), ajouter le cube de bouillon et les aromates éventuels. Ne pas saler.",
      "Fermer la cocotte-minute et cuire 40 minutes à partir du sifflement.",
      "Pendant ce temps, préparer les légumes : couper le chou et retirer le trognon, laver soigneusement les poireaux, couper les blancs en tronçons et émincer finement le vert, éplucher les carottes.",
      "Décompresser, ouvrir, ajouter le chou, les poireaux (blancs et vert émincé) et les carottes.",
      "Refermer et cuire encore 8 à 10 minutes à partir du sifflement.",
      "Servir le jarret avec les légumes, de la moutarde et des cornichons.",
    ],
    notes:
      "Dessaler par une première ébullition évite que le chou et le bouillon soient trop salés ; goûter l'eau après ce premier bouillon pour juger. Le cube de bouillon apporte lui aussi du sel : goûter avant d'en ajouter un deuxième. Le vert des poireaux ne se jette pas : émincé finement, il cuit très bien sous pression et parfume le bouillon. Le chou cuit plus régulièrement en quartiers qu'en moitiés. Garder le bouillon : il fait une très bonne soupe le lendemain.",
  },
  {
    id: "filets-poulet-panes-friteuse",
    titre: "Filets de poulet panés croustillants à la friteuse",
    legumes: [],
    personnes: 4,
    preparation: 25,
    cuisson: 20,
    ingredients: [
      "700 à 800 g de filets de poulet",
      "Pour l'enrobage, la moitié d'un sachet de 500 g de mélange Taiky « Bột chiên gà giòn » (Crispy Coating Mix) : 100 g pour la pâte + 150 g en poudre sèche (le sachet entier, 200 g + 300 g, suffit pour environ 1,5 kg)",
      "150 ml d'eau froide (300 ml pour le sachet entier)",
      "Facultatif : poivre, paprika ou piment, à mélanger à la poudre sèche",
      "Huile de friture",
    ],
    etapes: [
      "Sortir le poulet du frigo 15 minutes avant. Couper les filets en lanières de même épaisseur, 1,5 à 2 cm (ouvrir les filets épais en deux dans l'épaisseur). Les sécher au papier absorbant.",
      "Faire la pâte : mélanger 100 g de poudre avec 150 ml d'eau froide jusqu'à une pâte lisse, sans grumeaux (proportions de la notice : 2 volumes de poudre pour 3 d'eau).",
      "Verser 150 g de poudre dans un saladier ou un plat creux, pour l'enrobage à sec. Ajouter le poivre ou les épices si on veut. Pas de sel : le mélange est déjà salé.",
      "Pour un enrobage bien hérissé : verser 2 c. à soupe de pâte dans la poudre sèche et frotter du bout des doigts pour former de petits grumeaux.",
      "Préchauffer l'huile de la friteuse : 170–175 °C demandés sur la notice, soit un réglage à 185–190 °C sur ma friteuse (elle affiche environ 15 °C de plus que la température réelle). Vérifier au thermomètre avant la première fournée.",
      "Tremper chaque lanière dans la pâte, laisser égoutter l'excédent, puis la rouler dans la poudre sèche en appuyant bien pour qu'elle accroche partout.",
      "Tapoter doucement chaque morceau pour retirer la poudre fine qui n'a pas accroché, et le poser sur une grille ou une assiette. Laisser reposer 5 à 10 minutes : l'enrobage adhère mieux et ne se détache pas à la cuisson.",
      "Frire par petites fournées, sans que les morceaux se touchent, 4 à 6 minutes pour des lanières de 1,5 à 2 cm, jusqu'à ce qu'ils soient bien dorés et remontent à la surface.",
      "Première fournée : piquer le thermomètre au cœur du morceau le plus épais. Sortir à 72 °C : il finit de monter à 74 °C en 2 minutes de repos. Noter le temps qu'il a fallu et l'appliquer aux fournées suivantes.",
      "Égoutter sur une grille plutôt que sur du papier absorbant (le dessous reste croustillant). Laisser l'huile revenir à température entre deux fournées.",
    ],
    notes:
      "Températures : la notice demande 170–175 °C d'huile. Ma friteuse chauffe moins qu'elle n'affiche (réglée sur 180 °C, l'huile mesurée est à 165 °C) : régler sur 185–190 °C pour avoir 170–175 °C réels. L'huile perd 15 à 20 °C quand on plonge le poulet froid, c'est normal ; si elle chute plus, faire des fournées plus petites. Cuisson : le poulet doit atteindre 74 °C à cœur. Sur des lanières, la chaleur résiduelle ne fait gagner que 2 ou 3 degrés au repos, d'où la sortie à 72 °C. Le plus simple : thermomètre sur la première fournée pour trouver le bon temps, puis cuisson au minuteur pour les suivantes, tant que les lanières ont la même épaisseur. Des filets entiers non ouverts (3 cm ou plus) dorent trop avant que le cœur soit cuit : mieux vaut toujours les couper. Hygiène : jeter la pâte et la poudre qui ont touché le poulet cru, d'où l'intérêt de n'utiliser que la moitié du sachet ; refermer le sachet entamé et le garder au sec. La poudre contient du gluten (farine de blé).",
  },
];
