## Ce que c'est

Le **champ de vision** (field of view, FOV) est l'angle du monde du jeu qui tient sur ton écran. À 60°, tu vois une tranche étroite droit devant, comme à travers une fenêtre. À 110°, tu vois aussi beaucoup de ce qui est à côté de toi.

L'écran lui-même ne grandit pas, une vue plus large a donc un prix : tout doit rétrécir pour faire de la place. Une vue large montre plus de monde, mais chaque chose y est plus petite.

C'est surtout un réglage des jeux à la première personne, en général un curseur entre 60 et 120 degrés environ. Beaucoup de jeux ont un second curseur pour le **champ de vision de l'arme** (viewmodel FOV). Les jeux à la troisième personne proposent souvent à la place la **distance de la caméra**, qui montre aussi plus d'alentours, mais en reculant la caméra.

## Comment ça marche

À chaque image, le jeu projette le monde 3D sur un écran plat. Le champ de vision décide de la largeur de la pyramide d'espace qui y est comprimée. Tout ce qui est dedans est dessiné, tout ce qui est dehors est ignoré. La petite carte de la démo montre cette pyramide vue de dessus : les points pleins sont les cibles que tu vois, les vides sont proches mais hors de l'image.

Changer l'angle fait quatre choses à la fois :

- **Tu vois plus sur les côtés.** Dans un couloir, une cible déjà sortie de l'écran à 60° est encore visible à 110°.
- **Ce qui est devant devient plus petit.** Par rapport à 90°, une cible lointaine est environ 1,7 fois plus grande à 60° et fait un peu plus de la moitié de sa taille à 120°. C'est exactement ainsi que marche le zoom : une lunette de sniper n'est qu'un champ de vision très étroit.
- **La vitesse semble différente.** La vitesse de course de la démo ne change jamais, mais à grand angle les murs filent aux bords de l'écran et elle paraît bien plus élevée. Les jeux de course s'en servent exprès et élargissent un peu la vue quand tu accélères. Beaucoup de jeux de tir font pareil quand tu sprintes.
- **Les bords s'étirent.** Un écran plat ne peut pas montrer un grand angle sans déformation. Une boule au milieu paraît ronde, mais au bord elle devient un œuf : environ 1,15 fois plus large que haute à 60°, 1,4 fois à 90° et 2 fois à 120°. Reste sur place dans la démo et tourne jusqu'à ce qu'une lampe ronde soit au bord.

L'étirement n'est pas un bug. L'image paraîtrait juste si ton œil était si près du moniteur que l'écran remplisse le même angle que le champ de vision du jeu. Personne ne s'assoit aussi près, les bords semblent donc étirés.

**Horizontal ou vertical ?** Le même nombre peut vouloir dire des choses différentes. Certains jeux mesurent l'angle sur la largeur de l'écran, d'autres de haut en bas, et quelques anciens sur la largeur d'un vieil écran 4:3. Sur un écran 16:9 normal :

| Horizontal (16:9) | Vertical | Horizontal (4:3) |
| ----------------- | -------- | ---------------- |
| 60°               | 36°      | 47°              |
| 70°               | 43°      | 55°              |
| 90°               | 59°      | 74°              |
| 106°              | 74°      | 90°              |
| 120°              | 89°      | 105°             |

« 90 » dans un jeu peut donc ressembler à « 106 » dans un autre. Si tu veux la même vue partout, cherche d'abord quel angle le jeu mesure. Sur un moniteur **ultra-large**, la plupart des jeux gardent l'angle vertical et ajoutent de l'image sur les côtés.

**Champ de vision de l'arme.** Si l'arme est dessinée avec le même grand angle que le monde, elle devient petite et bizarrement étirée. C'est pourquoi beaucoup de jeux de tir la dessinent avec son propre champ, plus étroit. Seul l'aspect de l'arme change, pas l'endroit où vont les tirs.

**Mal des transports.** Une vue étroite sur un écran proche de ton visage est une cause fréquente de nausée dans les jeux à la première personne. Le jeu montre une petite tranche du monde, mais l'étire sur une grande partie de ta vision, chaque rotation semble donc exagérée. Élargir la vue aide souvent. Ce n'est pourtant pas pareil pour tous : chez certains, c'est justement le mouvement rapide aux bords d'une vue très large qui donne la nausée.

## Coût en performances

Faible à moyen, selon le jeu. Le nombre de pixels reste le même, mais une vue plus large contient plus d'objets, le processeur et la carte graphique ont donc plus à préparer et à dessiner. Dans un couloir fermé, tu le remarqueras à peine. Dans un monde ouvert ou une grande partie multijoueur, passer de 70° à 110° peut coûter une part sensible des FPS.

C'est aussi l'une des raisons pour lesquelles les jeux de console ont eu une vue étroite pendant des années : avec moins d'objets à l'écran, il était plus facile de garder des FPS stables. L'autre raison est la distance de la télé.

## Quand l'utiliser

- **Sur un moniteur de bureau :** commence vers 90 à 100° à l'horizontale. Tu es assis près et l'écran remplit une grande partie de ta vision, un angle plus large semble donc naturel.
- **Sur une télé à l'autre bout de la pièce :** 70 à 80° suffisent en général. Du canapé, l'écran paraît petit, et à grand angle les ennemis seraient minuscules.
- **Dans les jeux de tir multijoueurs rapides :** 100 à 110° t'aident à remarquer les ennemis sur les côtés. Au-delà, les ennemis lointains deviennent difficiles à voir et à toucher.
- **Si tu as la nausée**, élargis d'abord la vue, par pas de 5 à 10°. Désactiver le flou de mouvement et le tremblement de la caméra aide aussi.
- **Si tu veux un aspect de cinéma** dans un jeu lent à histoire, une vue plus étroite garde les personnages et les visages grands et sans déformation.
- **Donne-toi du temps.** Chaque changement semble étrange pendant la première demi-heure. Choisis une valeur et garde-la un moment, car ta visée s'y habitue aussi.
