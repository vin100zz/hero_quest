# Crypte de cristal

[Jouer sur GitHub Pages](https://vin100zz.github.io/hero_quest/)

Un jeu d’exploration de donjon en solo, en français, sur ordinateur et téléphone. Guidez Lyra dans la crypte, affrontez ses gardiens et rapportez le cristal. Ce prototype est un projet non officiel inspiré du jeu de plateau HeroQuest.

![La crypte sur ordinateur](apercus/bureau-salle.png)

## Premier tour

1. Lancez les dés rouges pour connaître le nombre de cases disponibles.
2. Touchez une case marquée ou une porte pour avancer. Faites glisser la carte pour l’explorer. Utilisez la molette ou pincez l’écran pour zoomer.
3. Attaquez un adversaire adjacent ou choisissez **Fouiller** pour chercher des pièges, des trésors ou des portes secrètes. Vous pouvez aussi agir avant de vous déplacer.
4. Choisissez **Fin du tour** pour laisser jouer les monstres découverts.

## Jouer hors ligne

Téléchargez [index.html](https://raw.githubusercontent.com/vin100zz/hero_quest/main/index.html) et ouvrez le fichier dans un navigateur moderne. Les images, la police et le code sont intégrés. Aucun serveur ni outil de compilation n’est nécessaire. Recharger la page relance la partie. Cette version ne propose pas encore d’installation PWA ni de sauvegarde persistante.

## Développement

Avec Node.js, lancez les tests depuis la racine du dépôt.

```sh
node --test tests/dice.test.mjs tests/exploration.test.mjs
```

GitHub Pages publie directement la racine de la branche `main`. Les [règles et choix de conception](ANALYSE.md) et les [ressources graphiques](ILLUSTRATIONS.md) sont documentés dans le dépôt.
