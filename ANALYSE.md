# HeroQuest sur téléphone et ordinateur

## Plateau continu et partie solo

**Un humain choisit un héros et affronte des adversaires gérés sur l’appareil.** Le plateau reste entier pendant la partie. Les 26 colonnes, 19 lignes et 22 salles reprennent la géométrie de l’image fournie. Les passages et le décor sont propres à cette démonstration. La caméra est indépendante du mouvement du personnage. Explorer le plan ne consomme rien et ne change pas le tour.

L’accueil propose les [quatre profils jouables](README.md#choisir-un-héros). Les exemples ci-dessous utilisent Lyra. Les parties de la première version conservent leurs PV et leur historique. En l’absence de héros enregistré, elles reprennent avec Lyra et le profil du Barbare.

Ouvrir [la maquette autonome](index.html) dans un navigateur. Les illustrations, la police et les interactions sont incluses. Un rechargement relance la démonstration.

| Action | Téléphone | Ordinateur |
|---|---|---|
| Explorer | Glisser dans n’importe quelle direction | Cliquer-glisser. Maj + molette défile horizontalement. |
| Agrandir ou réduire | Écarter ou rapprocher deux doigts | Tourner la molette au-dessus du plateau, sans touche supplémentaire. Le zoom suit le pointeur. |
| Ouvrir une porte | Toucher la porte | Cliquer sur la porte |
| Se repérer | Toucher la carte en haut à droite puis une zone | Cliquer sur la carte puis sur une zone. Un second clic sur la carte restitue la vue précédente. |
| Retrouver Lyra | Toucher le viseur | Cliquer sur le viseur |
| Se déplacer | Lancer les deux dés rouges puis toucher une case marquée | Lancer les deux dés rouges puis cliquer sur une case marquée |

Le premier zoom présente environ huit colonnes sur un téléphone de 390 pixels. À l’échelle du plateau entier, les cases seraient trop petites pour jouer avec précision. Dans cette vue, le carré jaune représente Lyra et les cercles rouges indiquent les ennemis. Une pression agrandit la zone choisie. Les commandes restent fixes sous la carte ou à droite selon la largeur de l’écran.

## Brouillard de guerre

La [salle de départ](apercus/mobile-salle.png) et ses portes sont visibles au début. La brume cache l’emplacement des autres salles, leur décor et les monstres. Le zoom, le déplacement de la caméra et la [vue d’ensemble](apercus/mobile-plateau.png) respectent les mêmes limites. Le nombre de salles explorées est visible dans Pause et dans le panneau latéral sur grand écran.

Une pression sur une porte accessible fait avancer Lyra jusqu’au seuil et ouvre la porte. Seul le trajet coûte des cases. L’ouverture conserve l’action et les pas restants. Une salle ouverte se découvre en entier. Dans un couloir, Lyra voit en ligne droite jusqu’aux murs. Chaque case traversée peut dévoiler un embranchement. Les passages ouverts et les zones découvertes restent visibles pendant la partie.

Les ennemis attendent d’être découverts avant de jouer. Un monstre caché n’apparaît ni dans les cibles, ni dans le journal, ni dans la liste des adversaires. Après sa découverte, son pion reste visible sur le plateau jusqu’à sa défaite. Un monstre actif emprunte les passages déjà révélés.

## Lancers de dés

Les [règles express de Ludovox](https://ludovox.fr/wp-content/uploads/ressources/heroquest.pdf) décrivent le tour et les conditions de réussite des dés. La démonstration complète les indications de la fiche avec la [composition des dés physiques](https://www.thedailydungeonmaster.com/2022/03/15/heroquest-product-unboxing) et un [tableau des caractéristiques des monstres](https://davesgeektools.com/hq/monster-chart/).

**Déplacement.** Choisir **Lancer les dés** ou **Bouger** pour obtenir la [somme de deux dés rouges](apercus/mobile-des.png). Chaque dé donne de 1 à 6. Lyra peut dépenser tout ou partie du total, sans relancer les dés pendant son tour. L’ouverture d’une porte adjacente est gratuite. Après avoir avancé puis attaqué, Lyra perd les pas inutilisés. Si elle attaque avant d’avancer, elle peut encore se déplacer.

**Combat.** Une seule attaque par tour, sur une case voisine en ligne droite, sans franchir un mur ou une porte fermée. Chaque dé blanc porte trois crânes, deux boucliers blancs et un noir. Chaque crâne à l’attaque compte pour une touche. Sans crâne, la résolution s’arrête. Sinon, le défenseur lance ses dés automatiquement. Chaque bouclier de sa couleur annule une touche. Les points de vie perdus correspondent aux touches restantes, dans la limite des points de vie disponibles.

| Personnage | Mouvement maximal | Dés d’attaque | Dés de défense | Bouclier efficace | PV au départ |
|---|---|---|---|---|---|
| Lyra · Barbare | 2 dés rouges | 3 | 2 | Blanc | 8 |
| Borin · Nain | 2 dés rouges | 2 | 2 | Blanc | 7 |
| Elio · Elfe | 2 dés rouges | 2 | 2 | Blanc | 6 |
| Mira · Enchanteur | 2 dés rouges | 1 | 2 | Blanc | 4 |
| Gobelin | 10 cases | 2 | 1 | Noir | 1 sur 1 |
| Squelette | 6 cases | 2 | 2 | Noir | 1 sur 1 |

Lyra est un personnage original. La valeur de trois dés pour son épée est un choix de la démonstration. La défense à deux dés suit la page 3 du PDF. Les monstres utilisent leur déplacement fixe pour s’approcher au contact, puis attaquent chacun leur tour. Le [résultat de la défense de Lyra](apercus/mobile-defense.png) indique les symboles obtenus et la variation des PV.

**Animation.** Le navigateur tire les faces localement avec `crypto.getRandomValues`. Les valeurs de 252 à 255 sont rejetées pour que chaque face corresponde au même nombre de valeurs possibles. Le jeu fixe le résultat avant de faire tourner les dés en 3D. **Voir le résultat** termine l’animation et conserve les mêmes faces. La préférence système de réduction des animations affiche directement le résultat.

Exécuter `node --test tests/dice.test.mjs` pour vérifier la répartition des faces, les sommes des deux dés et les règles de blocage. Les exemples illustrés montrent des jets de test reproductibles. Les jets en jeu sont aléatoires.

## Fouille et passages secrets

Ouvrir [Fouiller](apercus/mobile-fouille.png) pour choisir une recherche. Consulter les choix ou fermer le menu ne coûte rien. Une recherche validée consomme l’action du tour, même si elle ne donne rien. Le menu explique pourquoi une recherche est indisponible.

| Choix | Conditions | Résultat |
|---|---|---|
| Trésors | Dans une salle sans monstre, une fois par salle | Résoudre le piège du meuble, attribuer le trésor spécial ou piocher une carte. |
| Pièges | Aucun monstre en vue | Signaler les pièges du lieu par un avertissement jaune. Le piège reste armé. |
| Portes secrètes | Aucun monstre en vue | Révéler toutes les portes cachées du lieu. Elles portent une étoile et restent fermées jusqu’à leur ouverture. |

Le lieu est la salle entière ou, dans un couloir, les segments rectilignes visibles de Lyra. Le champ de vision suit une ligne entre les centres des cases. Les murs, portes fermées et décombres interrompent la vue. Une porte ouverte peut donc laisser voir un ennemi situé hors de la salle. Dans ce cas, seule la recherche de trésor reste possible. Ces distinctions suivent les [pages 2 et 3 de la fiche Ludovox](https://ludovox.fr/wp-content/uploads/ressources/heroquest.pdf#page=2).

**Essai rapide.** Dans la salle initiale, chercher les passages secrets, finir le tour puis chercher les pièges. Une [porte étoilée et deux avertissements](apercus/mobile-reperes.png) sont visibles. Lancer les dés, s’approcher d’un avertissement et le toucher pour voir les options. Les repères des pièges connus sont une aide de mémoire propre à l’interface. Les vraies cases de fosse et de décombres n’apparaissent qu’au déclenchement.

### Les 15 meubles

Les [15 pièces de la boîte](https://www.lad.education/pdf/regle-jeu/heroquest-regle-jeu-1990-games-workshop.pdf#page=3) correspondent à 11 types de meubles. La [fiche Ludovox, page 2](https://ludovox.fr/wp-content/uploads/ressources/heroquest.pdf#page=2) renvoie aux notes de quête pour les effets des pièges. Les emplacements, les illustrations, les récompenses et les effets suivants sont propres à la Crypte de cristal.

| Meuble | Fouille en quête libre | Piège en quête libre |
|---|---|---|
| Trône | Soulever le coussin pour piocher une carte | Aucun |
| 3 coffres | Passeur, guet et marées donnent respectivement 75, 50 et 100 pièces | Aiguille sur les deux derniers |
| 2 tables | Le banquet rend 2 PV ou donne une potion à pleine vie. Les cartes cachent 35 pièces | Vapeur au banquet |
| 2 bibliothèques | Les reliures du phare cachent 45 pièces et les registres des marées 30 | Fléchette au phare |
| Établi alchimique | Une potion | Vapeur |
| Table du sorcier | Récupérer le premier sort utilisé dont l’effet a pris fin ou recevoir 30 pièces à défaut | Rune |
| Sarcophage | Soulever la dalle pour trouver 65 pièces | Rune |
| Chevalet de torture | Desserrer le treuil pour trouver 25 pièces | Fléchette |
| Cheminée | Remuer les cendres pour trouver 40 pièces | Aucun |
| Râtelier d’armes | Une dague dans le sac sans changer l’arme équipée | Fléchette |
| Armoire | Une potion | Aiguille |

Une aiguille, une fléchette ou une vapeur coûte 1 PV et une rune 2 PV, sans défense. Le mécanisme se déclenche une seule fois. Les meubles bloquent le déplacement des figurines et la pose de renforts. Ils occupent une ou deux cases pour préserver les accès sur ce plateau et laissent les lignes de vue dégagées.

En campagne, chaque chapitre désigne ses propres pièges. Les trésors de scénario, objectifs et artefacts priment sur le tableau. Un meuble piégé sans trésor de scénario garde la cache du tableau. Ailleurs, le héros pioche une carte. Les deux commandes de fouille partagent la même sauvegarde par salle.
### Trésors et sac

Le [livret Hasbro, pages 14 à 19](https://www.hasbro.com/common/documents/60D52426B94D40B98A9E78EE4DD8BF94/98F182D542EF4C82A63E1A446009C31D.pdf#page=7) précise les points absents de la fiche express, dont la limite d’une recherche de trésor par héros et par salle, et la remise en jeu des cartes de danger. Le tirage choisit uniformément une carte parmi celles qui restent. L’or et les potions sont retirés de la pioche et rejoignent le [sac de Lyra](apercus/mobile-sac.png). Un monstre errant est placé à côté de Lyra, attaque immédiatement puis reste sur le plateau. Si toutes les cases adjacentes sont occupées, il apparaît sur la case libre la plus proche de la salle sans attaque immédiate.

Les valeurs suivantes sont des choix pour **la Crypte de cristal**. Le PDF ne fournit ni les cartes complètes ni les notes de cette quête originale.

- La [fiche Ludovox, page 2](https://ludovox.fr/wp-content/uploads/ressources/heroquest.pdf#page=2) précise les conditions de fouille et l’attaque du monstre errant. Le [livret Hasbro](https://www.hasbro.com/common/documents/60D52426B94D40B98A9E78EE4DD8BF94/98F182D542EF4C82A63E1A446009C31D.pdf#page=3) indique la taille du paquet. Les [24 cartes de la Crypte](README.md#les-24-cartes-trésor) ont des noms, des illustrations et des textes originaux.
- La pioche réunit huit richesses, six potions, six monstres errants et quatre pièges. Le hasard porte sur les cartes restantes, y compris les dangers remis en jeu. La galerie suit la numérotation des cartes sans révéler le prochain tirage.
- Le moteur applique le résultat et enregistre la carte et les éventuels dés de combat avant l’animation. Reprendre une partie en cours de pioche affiche le résultat enregistré. Pour une ancienne sauvegarde, la migration conserve le nombre de cartes restantes, l’inventaire et les récompenses déjà versées.
- Une fiole d’Eau de marée rend le résultat d’un dé rouge. Les potions de soin de quête ou de mobilier rendent jusqu’à 4 PV. Les deux permettent de se relever à 0 PV. Les bonus d’attaque et de défense s’épuisent au jet concerné. La seconde attaque de Double lame expire en fin de tour.
- Trois caches spéciales contiennent 50, 75 ou 100 pièces. Chacune peut être récupérée une fois. Le cristal est un objectif indépendant qui se débloque après la défaite des deux gardiens. Fouiller la salle centrale plus tôt ne bloque pas la fin de quête.
- La trousse à outils s’achète à l’armurerie. Les anciennes sauvegardes conservent leur trousse. La disposition des pièges et des portes secrètes est propre au scénario. Un coffre piégé contient une aiguille qui coûte 1 PV et met fin au tour. Son contenu reste disponible lors d’un tour ultérieur.

### Traverser une case piégée

Le déplacement se résout pas à pas. Le calcul du chemin ne tient pas compte des dangers cachés. Dès qu’ils sont connus, il évite de les traverser automatiquement. Les monstres ne déclenchent pas les pièges.

- **Sauter** depuis une case voisine exige deux pas disponibles et une case d’arrivée libre. Choisir la [direction d’arrivée](apercus/mobile-saut.png). Un crâne déclenche le piège, un bouclier permet de passer. Un saut réussi laisse le piège en place.
- **Désarmer** demande une trousse et une action. Pour un piège au sol, prévoir un pas depuis la case voisine. Pour un meuble, se placer contre un de ses côtés dans la salle et rester sur place. Un bouclier neutralise le piège. Un crâne le déclenche. Le Nain peut désamorcer sans trousse et échoue uniquement sur un bouclier noir, conformément à la [page 3 de la fiche Ludovox](https://ludovox.fr/wp-content/uploads/ressources/heroquest.pdf#page=3).
- **Oubliettes** — perte de 1 PV, arrêt du tour et réduction d’un dé en attaque et en défense jusqu’à la sortie. La fosse reste sur le plateau.
- **Éboulement** — lancer trois dés blancs sans défense. Perdre 1 PV par crâne, choisir la [case de repli](apercus/mobile-eboulement.png) puis terminer le tour. Les décombres bloquent le passage.
- **Lance** — lancer un dé blanc. Un crâne coûte 1 PV et met fin au tour. Un bouclier permet de continuer. La lance est ensuite inactive.
- **Meuble piégé** — une recherche de trésor imprudente déclenche son effet. Après détection, il faut le désamorcer avant de le fouiller lors d’un autre tour.

Exécuter `node --test tests/dice.test.mjs tests/exploration.test.mjs` pour contrôler les dés, les recherches, les récompenses, les pièges et les passages cachés.

## Essayer la maquette

1. Lancer les dés et ouvrir la porte nord. Vérifier la [découverte du couloir](apercus/mobile-decouverte.png). Utiliser les pas restants pour rejoindre le gobelin si possible.
2. [Attaquer](apercus/mobile-combat.png) le gobelin au contact. S’il survit, il pourra riposter à son tour. Ouvrir la porte du nord-ouest depuis le couloir et observer la [nouvelle salle](apercus/mobile-brouillard.png).
3. Vaincre le squelette puis revenir dans la salle centrale et fouiller pour récupérer le cristal. Rapporter le cristal à l’escalier doré sur la case de départ. L’arrivée valide immédiatement la quête si le héros y a déjà pris le cristal.

### Artefacts des Cloches d’ambre

Les [pages 1 et 2 de la fiche Ludovox](https://ludovox.fr/wp-content/uploads/ressources/heroquest.pdf) indiquent que les artefacts restent cachés et qu’un trésor spécial se découvre une seule fois. La fiche ne précise pas les pouvoirs. Les [14 artefacts](README.md#les-14-artefacts), leurs illustrations et les règles de recharge ont été créés pour cette campagne solo.

Douze découvertes accompagnent des trésors de mission obligatoires. Elles ne consomment aucune carte de la pioche ordinaire et les conditions de fouille restent applicables. Les deux missions qui ne demandent aucune fouille remettent leur artefact au retour. Aucune découverte ne dépend d’une salle facultative.

Dans les sauvegardes antérieures, les quêtes validées et les salles fouillées déterminent la collection. Les charges utilisées sont sauvegardées avant l’affichage du résultat. Un nouvel essai restitue la collection du départ. Le passage à la quête suivante conserve les découvertes et recharge les pouvoirs limités.
### Équipement entre les quêtes

La [fiche Ludovox, pages 2 et 3](https://ludovox.fr/wp-content/uploads/ressources/heroquest.pdf#page=2) associe l’attaque à l’arme, réserve les achats à l’intervalle entre deux quêtes et prévoit la récompense après le retour à l’escalier. Elle ne contient pas les prix. Le [catalogue](README.md#inventaire-et-armurerie) s’appuie sur les [tarifs du jeu de base](https://www.heroscribe.org/baloban/MainGame.htm), les [caractéristiques des cartes](https://www.scribd.com/document/631807916/Heroquest-Armoryv3) et les [précisions sur l’édition de 2021](https://forum.yeoldeinn.com/viewtopic.php?p=114019). Les illustrations des articles sont des pictogrammes SVG originaux intégrés au document.

En quête libre, la prime de 150 pièces, le changement gratuit de matériel et le maintien des plates après le jet de déplacement sont des choix de ce scénario solo. Vent vif double le nombre de dés de déplacement, y compris sous les plates. La hachette reste l’arme de départ de Borin. Le tir utilise la ligne de vue des sorts. À une case en diagonale, l’arbalète peut tirer si le passage est dégagé.

La campagne [Les Cloches d’ambre](README.md#les-cloches-dambre) comporte quatorze scénarios originaux. Les [règles express, pages 1 à 3](https://ludovox.fr/wp-content/uploads/ressources/heroquest.pdf) guident la révélation des salles, les fouilles, les combats, le retour à l’escalier et les achats entre les quêtes. Les drapeaux indiquent les lieux mentionnés dans le récit. Le héros doit ouvrir une porte ou pénétrer dans la salle pour en découvrir le contenu. La découverte d’une salle compte pour l’exploration même si le héros est encore dans le couloir.

Les primes, les emplacements et les adversaires sont propres à chaque chapitre. Une cible reste associée à sa figurine même si elle se déplace. Les renforts ne peuvent pas la remplacer. Pour une mission de recherche de passage, la découverte de la porte depuis l’un ou l’autre côté suffit. Après une défaite, le retour au début du chapitre est une adaptation solo. La sauvegarde de départ est indépendante de l’inventaire courant pour éviter de perdre une arme lancée ou de dupliquer le trésor d’une tentative abandonnée.

La sauvegarde enregistre la prime une seule fois, le stock, les objets équipés, la trousse et les achats. La transition vers la quête suivante conserve les possessions du héros et renouvelle les effets, les cartes, les PV et les rencontres. Une ancienne partie retrouve l’arme du héros si elle a survécu à Rouille.

### Adversaires autonomes

La [fiche Ludovox, page 3](https://ludovox.fr/wp-content/uploads/ressources/heroquest.pdf#page=3) définit les conditions de déplacement, de combat et de lancement. Pour compléter les données absentes de cette fiche, les valeurs du [bestiaire](README.md#bestiaire-et-magie-de-la-terreur) reprennent le [tableau des monstres de la boîte de base](https://davesgeektools.com/hq/monster-chart/). Les effets des sorts suivent les cartes américaines identifiées comme telles dans cette [comparaison des éditions](https://forum.yeoldeinn.com/viewtopic.php?f=165&sid=6f958a0b547637ee36ff5dc1af1f94f8&start=80&t=5627).

La quête attribue les sorts à des figurines précises. Les adversaires ordinaires, errants et invoqués ne reçoivent aucun sort. Le lanceur doit voir le héros et renonce à son attaque pour lancer une carte. Les sorts disponibles sont cachés jusqu’à leur emploi. Chaque carte lancée est retirée pour toute la quête, même en cas de résistance.

| Rencontre de cette quête | Sorts et décisions |
|---|---|
| Orque | Invocation d’orques à distance. Sur un dé rouge, 1 à 3 appelle quatre orques, 4 ou 5 en appelle cinq et 6 en appelle six. |
| Abomination | Rouille brise une épée ordinaire. Tempête fait perdre un tour. Boule de feu inflige deux dégâts avec deux dés de résistance. |
| Guerrier de la Terreur | Commandement, Peur puis Éclair si la cible est alignée et qu’aucun allié ne se trouve sur la trajectoire. |
| Gargouille | Évasion vers un refuge libre si la créature est blessée et peut s’éloigner. Tempête de feu en salle, sans exposer ses alliés. Nuage de la Terreur paralyse le héros dans la même salle ou le même couloir. |
| Momie | Sommeil et Invocation de morts-vivants. Sur un dé rouge, 1 ou 2 donne quatre squelettes, 3 ou 4 donne trois squelettes et deux zombies, 5 ou 6 donne deux zombies et deux momies. |

Ces choix de scénario et de priorité sont propres à la Crypte. Les renforts apparaissent au plus près du lanceur sur des cases libres déjà révélées et entrent dans l’ordre de jeu à la prochaine phase adverse. Les attaques de zone touchent aussi les monstres. L’éclair traverse les figurines et s’arrête aux murs et aux portes fermées.

Un seul 6 sur les dés d’esprit libère le héros. Le test a lieu dès le lancement et au début du tour suivant, sauf pour Peur qui se teste à partir du tour du héros. En solo, Commandement rapproche le héros de ses ennemis, sans attaque contre un allié. Le sommeil et la paralysie empêchent aussi de se défendre. Le jeu enregistre les effets, les cartes consommées, les jets en attente et les renforts.

Les adversaires découverts jouent successivement lorsque le joueur termine son tour. Le [résumé des actions](apercus/mobile-adversaires.png) indique les conséquences même si la caméra regarde ailleurs. Le journal reste accessible dans Pause. Sur [ordinateur](apercus/bureau-salle.png), le panneau latéral montre leur rôle et leur vie après leur apparition.

La démonstration choisit les trajets des monstres par le plus court chemin libre. Les torches et les cristaux de décor n’ont pas d’effet. La quête s’arrête au retour du cristal à l’escalier ou à la défaite du héros. La [version installable](README.md) conserve la partie sur l’appareil.

## Lisibilité sur téléphone

Les références Archero et Richesses guident le choix de grandes silhouettes aux contours sombres, de couleurs franches et d’icônes accompagnées d’un verbe. Les illustrations ont été créées pour cette proposition. La carte et le jeu utilisent la même grille, à des échelles différentes.

### Mesures au zoom initial

| Fenêtre | Case jouable en pixels CSS | Disposition |
|---|---|---|
| 320 × 568 | 44 × 44 | Consigne abrégée, actions sous le plateau |
| 390 × 844 | 47 × 47 | Portrait standard |
| 1 280 × 800 | 61 × 61 | Adversaires et actions à droite |

Le parcours a été exécuté dans Chrome sans réseau aux formats 320 × 568, 390 × 844 et 1 280 × 800. Il reste à tester sur de vrais appareils, notamment les encoches, les barres de navigation, la rotation et l’usage à une main. Pour évaluer la première prise en main, demander aux joueurs de retrouver leur personnage sur le plan, de choisir une case et d’expliquer les conditions de fouille. Relever les erreurs de cible et les hésitations.

## Des règles à l’interface

La [Règle Express de Ludovox](https://ludovox.fr/wp-content/uploads/ressources/heroquest.pdf) décrit la structure d’une partie en trois pages. Elle ne contient ni le livre complet des quêtes, ni toutes les cartes, ni toutes les caractéristiques nécessaires au moteur. Les décisions ci-dessous distinguent la lecture de cette fiche des adaptations proposées.

| Référence | Conséquence pour la version jouable |
|---|---|
| Page 1 · tour du héros | Suivre séparément le mouvement et l’action. Autoriser les deux ordres, sans redonner de points après l’action. Le mouvement peut s’arrêter avant le maximum. |
| Page 1 · déplacements | Calculer les chemins orthogonaux. Bloquer les cases occupées par un adversaire. Traiter les exceptions de terrain dans les règles. |
| Page 1 · exploration | Séparer le plan statique de la quête secrète. Ouvrir une porte accessible sans consommer l’action. Révéler les éléments visibles et recalculer la portée. |
| Page 2 · combat et sorts | Montrer cible, dés d’attaque et défense avant validation. Journaliser les résultats. Vérifier la visibilité et retirer les sorts dépensés. |
| Pages 2 et 3 · recherches | Déplier « Fouiller » en choix distincts pour trésors, pièges et passages secrets. Expliquer chaque interdiction en fonction de la pièce et du champ de vision. Prévoir le désamorçage séparément. |
| Page 3 · phase adverse | Activer les adversaires découverts encore en jeu. Proposer une réaction de survie admissible avant de retirer un personnage à zéro point de vie. |
| Page 3 · fin de quête | Distinguer la réalisation de l’objectif et l’extraction. Au retour, appliquer la récompense une seule fois. Prévoir la défaite de Lyra. |

Un point à clarifier avant de figer les règles est la défense des héros. La page 1 la lie à l’équipement et la page 3 décrit un jet de deux dés. Prévoir une valeur de base et des modificateurs configurables, puis vérifier leur priorité avec l’édition de référence. Les personnages, pouvoirs et valeurs de cette démonstration sont illustratifs.

## Magie élémentaire en solo

La [fiche Ludovox](https://ludovox.fr/wp-content/uploads/ressources/heroquest.pdf) précise les quatre groupes, la ligne de vue, la défausse et la possibilité de se soigner à 0 PV. Elle ne contient pas les douze cartes. Le [livret Hasbro](https://www.hasbro.com/common/instruct/HeroQuest-QuestbookfortheElf%2Cthemagicofthemirror.pdf#page=5) précise la répartition des groupes. Dans cette quête, un seul héros est présent. L’Elfe choisit un groupe et l’Enchanteur trois, sans réservation pour le personnage absent.

Les [parchemins de La Forteresse de Kellar](https://assets-us-01.kc-usercontent.com/500e0a65-283d-00ef-33b2-7f1f20488fe2/eb676ecd-bf46-41a9-9436-d6082eb0341c/HEROQUEST_KELLARS_KEEP.pdf#page=15) détaillent notamment les jets de résistance, le Génie, Tempête et les effets de combat. Les [sorts de déplacement](https://heroquestelf.neocities.org/Elemental) complètent ces références.

- Les deux sorts de feu directs infligent un ou deux dégâts. Chaque dé rouge à 5 ou 6 en annule un. Courage renforce la prochaine attaque de deux dés tant qu’au moins un ennemi reste en vue.
- Le Génie attaque à cinq dés ou ouvre une porte déjà repérée, y compris un passage secret découvert. La porte peut être éloignée. L’attaque, elle, exige une ligne de vue.
- Un gobelin endormi perd son déplacement, son attaque et sa défense. Il teste son réveil dès le lancer puis au début de son tour avec un dé rouge par point d’esprit. Un seul 6 suffit. Le squelette est immunisé.
- Peau de roc ajoute un dé de défense jusqu’au premier dégât. Les deux soins rendent jusqu’à quatre points sans dépasser le maximum du héros.
- Vent vif donne quatre dés au prochain jet de déplacement. Le voile et le passage à travers les murs durent un déplacement. Les cases bloquées restent interdites, les murs ne deviennent pas des portes et les autres figurines ne profitent pas du passage. Les cases inconnues sont explorées pas à pas.
- Le grimoire enregistre les groupes retenus, les sorts déjà lancés, les effets actifs et les cibles affectées. Une reprise conserve les jets en attente sans les rejouer.

## Architecture de la PWA

**Le moteur local en JavaScript** traite les actions dans la page du jeu. Le rendu combine HTML, CSS et SVG. La caméra transforme les coordonnées du plateau en positions à l’écran et inversement. La salle centrale couvre les colonnes 11 à 16 et les lignes 8 à 12 en comptant à partir de 1. La position d’un mur ou d’un piège vient des données de quête, sans dépendre des pixels de l’image.

**Une quête en données** contient le terrain, les passages, le mobilier, les apparitions, les déclencheurs, l’objectif et les récompenses. Conserver à part l’état révélé au joueur. Pour le solo, attribuer à chaque adversaire un comportement local, avec des règles de déplacement, de portée et de choix d’action reproductibles. Le journal explique la décision. Aucun service distant n’est nécessaire pendant une partie.

| Moment | Comportement attendu |
|---|---|
| Première visite connectée | Servir en HTTPS, déclarer le manifeste et les icônes. Le service worker met en cache la coque du jeu, la police, les dessins et les données de la quête. Afficher « Prêt hors ligne » après vérification de toutes les ressources. Voir [installation](https://developer.mozilla.org/fr/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable) et [cache des PWA](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Caching) sur MDN. |
| Chaque décision validée | L’état versionné tient dans quelques kilo-octets. Une écriture synchrone dans `localStorage` conserve le tour, les positions, les effets, les secrets, la pioche, les inventaires et les événements en attente avant leur animation. La clé inclut le chemin du projet. |
| Réouverture en mode avion | Le service worker sert le jeu depuis le cache. Le moteur valide la sauvegarde et restaure les choix obligatoires et les lancers en cours. Une copie précédente sert de secours. Si le stockage est bloqué, le jeu le signale et reste jouable. |
| Changement de version | Le nouveau service worker prépare un cache séparé. Il attend la réussite du téléchargement complet avant de prendre le relais et de retirer l’ancien cache de ce projet. La partie en cours reste ouverte. |
| Changement d’appareil | La sauvegarde reste locale. La suppression des données du site peut effacer la partie. Voir [quotas et éviction](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria). |

## Premier jalon recommandé

1. **Une quête complète** sur le plateau continu, avec au moins deux salles reliées par un couloir, une porte, un piège, une fouille, deux ennemis, un objectif et un retour à l’escalier. Vérifier les deux ordres d’action, les obstacles et le secret des cases non explorées.
2. **Une reprise fiable** sur Android, iPhone et ordinateur. Installer, couper le réseau, quitter juste après les dés, relancer et terminer la quête sans rejouer le jet. Répéter après une mise à jour interrompue.
3. **Une partie solo équilibrée** avec plusieurs profils d’adversaires locaux. Vérifier qu’aucun ennemi ne traverse un mur, que les tirs respectent la visibilité et que le journal permet de comprendre les décisions adverses même hors champ.

Avant une diffusion publique, inventorier séparément le nom, le plateau fourni et les contenus d’édition envisagés, et vérifier les autorisations correspondantes. Les [sources graphiques de la proposition](ILLUSTRATIONS.md) sont documentées à part.
