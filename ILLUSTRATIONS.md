# Illustrations de la Crypte de cristal

Les illustrations du jeu sont produites avec l’outil intégré ImageGen, puis regroupées en planches WebP. Les [consignes de génération](assets/peintures/PROMPTS.md) prennent le Diadème du large comme référence. Le plan fourni conserve sa géométrie, ses portes et ses couleurs. Les points des dés rouges sont disposés par le moteur selon le résultat du lancer.

| Fichier | Utilisation | Disposition |
|---|---|---|
| [Trésors](assets/peintures/tresors.webp) | Pioche et catalogue | 4 colonnes × 6 rangées, dans l’ordre des cartes |
| [Dos des cartes](assets/peintures/dos.webp) | Animation de retournement | Ancre sur cuir bleu |
| [Icônes](assets/peintures/icones.webp) | Commandes, équipement, artefacts, magie, dés de combat et décors | 8 × 10, selon la liste `shapes` |
| [Petits meubles](assets/peintures/petits-meubles.webp) et [grands meubles](assets/peintures/grands-meubles.webp) | Plateau et fiches | 3 × 1 et 3 × 3, selon la liste `props` |
| [Héros](assets/peintures/heros.webp) et [monstres](assets/peintures/monstres.webp) | Pions, sélection et combat | Deux planches de 3 × 2 |
| [Portraits](assets/peintures/portraits.webp) | Fiches du bestiaire et monstre errant de la quête | 4 × 2 |
| [Accueil](assets/peintures/accueil.webp) et [dalle](assets/peintures/dalle.webp) | Accueil et texture des salles | Images individuelles |
| [Icône](icons/512.png) | Installation de la PWA | Trois tailles et une variante à masque |

Après modification des planches, lancer `node scripts/illustrations.mjs`, puis changer la version du cache dans `sw.js`. Les images du jeu restent intégrées à `index.html`. Le service worker précache également les icônes d’installation. La commande `node --test tests/*.test.mjs` vérifie la correspondance avec les fichiers du projet.

### [Diadème du large](assets/diademe-du-large.png)

Illustration créée avec l’outil intégré ImageGen à partir de la capture fournie. La carte et la miniature utilisent la septième image de la planche Trésors.

Consigne finale

Repaint the reference crown as a lavish hand-painted fantasy treasure card illustration. Full bleed landscape 3:2. A single magnificent three-pointed gold diadem with a large faceted pink ruby in a diamond-shaped setting, delicate wave engravings and tiny turquoise inlays. Show real volume and rich luminous brushwork, polished golden edges, a glimpse of the inner curve, a magical glint on the gem. A soft pool of warm amber light falls from the upper left on the crown resting on deep midnight-blue velvet in a softly blurred coastal treasure vault. A few golden dust motes. Iconic silhouette, elegant and exquisitely crafted, instantly legible at phone size. Center the entire crown, occupying 58% of the width and at most 72% of height with breathing room on all sides. No text, borders, UI, flat vector shapes, heavy outlines, graphic rays or watermarks.

## Maquettes initiales

Les images de cette section documentent la première version graphique. Les planches ci-dessus sont celles de la version actuelle.

### [Bestiaire](assets/bestiaire.webp)

L’outil intégré imagegen a créé six pions originaux à partir de la [planche existante](assets/pions.webp) comme référence de style. Le fichier WebP transparent est intégré au jeu hors ligne.

Consigne finale

Create a NEW transparent mobile game character sprite sheet of exactly SIX distinct original fantasy enemies in a precise 3-column x 2-row grid, landscape 3:2. Reference image only for art style, scale and layout. Use six different original designs, do NOT recreate the characters pictured. Bold ink contours, bright jewel tones, polished 2D chibi fantasy cartoon, large expressive heads and little feet, crisp highlights and clean cel shading. All six face diagonally LEFT in a battle-ready pose. Precisely center each figure in its square grid cell, keep all parts inside that cell with clear 6% padding on ALL sides. Equal scale and size. Transparent background, NO shadows, text, frame, border, ground, tiles, or UI.
Top row, left to right: (1) burly green orc with two big white tusks, spiky black mohawk, leather shoulder pad and heavy cleaver. (2) turquoise aquatic amphibian brute with orange fish fins, webbed feet and a small bronze trident. (3) ominous knight wearing chunky dark indigo steel armor, a closed angular helm with glowing red eye slit, long red plume, red cape and mace.
Bottom row, left to right: (4) mischievous purple stone gargoyle with stubby horns, folded bat wings, yellow eyes and claws. (5) shambling pale mint green zombie with messy navy hair and tattered brown vest reaching forward, no gore. (6) mysterious mummy wrapped in ivory bandages with shining cyan eyes, gold circlet and an Egyptian turquoise collar. Complete full bodies, highly legible silhouettes.

### [Accueil](assets/accueil.webp)

Illustration créée avec l’outil intégré imagegen à partir de la planche [des pions](assets/pions.webp). Le titre et les boutons sont composés en HTML. La version WebP est intégrée dans la page pour le jeu hors ligne.

Consigne finale

Use case: illustration-story. A professional mobile fantasy dungeon game's splash illustration, square 1:1, no text or logo. Reference image: match the exact four friendly hero sprite designs from the sheet, ignore the two monsters. Paint a single dynamic full-bleed scene of these four brave adventurers running toward the viewer through an ancient vaulted purple stone crypt. Orange ponytail warrior with blue and gold armor and her sword charging front center, sturdy red-bearded horned dwarf holding his axe to the left, blond green-hooded pointy-eared elf archer on the right, and lilac-haired magician in purple witch hat with gold star casting magic behind them. Cute heroic chibi proportions, bold crisp dark outlines, brilliant cel shading, premium polished colorful 2D game key art with cyan rim light and golden sparks. Vast deep indigo vaulted arch in the upper center, luminous turquoise crystal clusters growing along the sides, warm wall torches and scattered coins on foreground flagstones. Important composition: keep the upper third clear dark indigo vault with faint blue haze and a few sparkles for my title overlay. All four faces well separated, across the mid to lower half from 42% to 73% height, no cropped faces. Lively, adventurous, cohesive. No words, UI, borders, extra characters or watermarks.

### [Salle](assets/salle.png) · [WebP](assets/salle.webp)

Consigne finale

Vertical 4:5 image. An original friendly mobile game cartoon dungeon environment background, full bleed. EXACTLY top-down straight-on overhead, NO perspective, strict XY composition. A single square chamber with a completely blank seamless flat smooth muted desaturated teal-blue stone floor occupying the entire middle 80% of width and 68% height, uniform blue with NO grid, no tiles on the floor, no decoration on the floor. All detail is on the outside 10% border. Large chunky stylized purple-blue stone brick castle walls, with emerald moss in corners, brilliant golden fire torch sconces on sides, tiny vines, small blue glowing crystals in corners, stairs at bottom center, a small closed arched wooden door with gold ring handle and warm glow in top center of the wall, tiny gold treasure chest tucked into upper right corner against wall. Highly polished, bright cartoon game art, hand painted 3D vector look with very bold dark purple outlines, crisp simple shapes and high contrast, thick bevels, lush highlights, readable at a glance. Visually delightful, lively and vibrant. NO characters, NO text, NO user interface, NO markers, NO grid lines, no watermark. The central 80% width and 68% height is empty seamless flat muted blue. Focus all detail at perimeter.

### [Personnages](assets/pions.png) · [WebP](assets/pions.webp)

Consigne finale

Create a sprite sheet for an ORIGINAL high-end casual mobile action RPG. Exactly 6 different hyper-readable cute chibi characters in a precise 3 columns by 2 rows layout. Landscape 3:2 sheet. Transparent background. All 6 are full-body small, chunky, stout, HUGE head tiny short body, feet visible, three-quarter views from slightly above. Each character entirely contained inside its own invisible square with a safe transparent margin on all sides. Uniform size. Thick very dark navy contours, clean smooth crisp cartoon shapes, shiny gradient cel shading, strong highlights, vibrant bright candy colors, friendly feisty expressions, big dark eyes, as readable as app icons even at 50 pixels. Cute stylized 3D vector cartoon look. NO tiny detail, no circles, no frames, no backdrops, no ground, no dividers, no text, no shadows. Different strongly colored silhouettes. All original fantasy designs.
Top left: a plucky little female knight with a huge vivid orange high ponytail and side bangs, gold and royal blue armor, holding a big silver sword. Facing slightly right.
Top middle: a cheerful little elf ranger with pointy ears and leaf green pointed hood, holding little wooden bow. Facing right.
Top right: a tiny dark skinned girl mage with purple pointed wizard hat and wand, lavender braids, smiling. Facing right.
Bottom left: tiny grumpy dwarf with huge ginger beard, cyan blue steel horned helmet, axe. Facing right.
Bottom middle: mean little bright lime-green goblin with oversized pointy ears, red bandana and wooden club. Facing slightly LEFT.
Bottom right: mischievous little skeleton monster, huge white skull, fierce black eye sockets with orange glowing eyes and tattered red scarf, holding short blade. Facing slightly LEFT.
Precisely align centers of each in invisible regular grid, avoid overlapping any character, avoid cropping, leave gaps between each.
