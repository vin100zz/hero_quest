# Crypte de cristal

[Jouer sur GitHub Pages](https://vin100zz.github.io/hero_quest/)

Un jeu d’exploration de donjon en solo, en français, sur ordinateur et téléphone. Guidez Lyra dans la crypte, affrontez ses gardiens et rapportez le cristal. Ce prototype est un projet non officiel inspiré du jeu de plateau HeroQuest.

![La crypte sur ordinateur](apercus/bureau-salle.png)

## Premier tour

1. Lancez les dés rouges pour connaître le nombre de cases disponibles.
2. Touchez une case marquée ou une porte pour avancer. Faites glisser la carte pour l’explorer. Utilisez la molette ou pincez l’écran pour zoomer.
3. Attaquez un adversaire adjacent ou choisissez **Fouiller** pour chercher des pièges, des trésors ou des portes secrètes. Vous pouvez aussi agir avant de vous déplacer.
4. Choisissez **Fin du tour** pour laisser jouer les monstres découverts.

## Installer et jouer hors ligne

Ouvrez [la Crypte de cristal](https://vin100zz.github.io/hero_quest/) avec une connexion Internet.

- **Ordinateur et Android** — Dans Chrome ou Edge, ouvrez **Pause → Installer le jeu**. Si le navigateur ne propose pas directement l’installation, suivez les indications affichées.
- **iPhone et iPad** — Dans Safari, ouvrez **Partager → Sur l’écran d’accueil**, activez **Ouvrir comme app web** si proposé, puis touchez **Ajouter**. Consultez le [guide Apple](https://support.apple.com/fr-fr/guide/iphone/iphea86e5236/ios).

Lancez le jeu depuis son icône une première fois avec Internet. Attendez la mention **Prêt hors ligne** dans **Pause** avant de passer en mode avion. Vous pouvez aussi jouer hors ligne depuis le navigateur qui a mis le jeu en cache.

## Reprendre une partie

Chaque action enregistre la partie sur cet appareil, y compris les résultats des dés avant leur animation. Rouvrez le jeu pour reprendre avec les mêmes points de vie, les mêmes cartes et les mêmes salles découvertes. **Pause** indique l’heure de sauvegarde. **Nouvelle partie** demande confirmation avant de remplacer la progression.

La sauvegarde dépend du profil du navigateur ou de l’application installée. Commencez la partie dans la version que vous comptez utiliser. Il n’y a pas de synchronisation entre appareils. La navigation privée ou l’effacement des données du site peuvent entraîner la perte de la partie.

## Développement

Sans compilation, servez la racine du dépôt sur `localhost` pour activer le service worker. Le fichier `index.html` reste jouable seul. Avec Node.js 20 ou plus récent, lancez les tests depuis la racine du dépôt.

```sh
node --test tests/dice.test.mjs tests/exploration.test.mjs tests/pwa.test.mjs
```

GitHub Pages publie directement la racine de la branche `main`. Lors de toute modification de `index.html`, du manifeste ou des icônes, incrémentez la version du cache dans `sw.js`. Les [règles et choix de conception](ANALYSE.md) et les [ressources graphiques](ILLUSTRATIONS.md) sont documentés dans le dépôt.
