## Ce que c'est

Ton écran est une grille de points minuscules appelés **pixels**. Un moniteur 1920×1080 (Full HD) en a environ 2 millions, et un 3840×2160 (4K) plus de 8 millions. À chaque image, le jeu doit trouver une couleur pour chacun d'eux.

La **résolution** est la taille de l'image que le jeu envoie. L'**échelle de rendu** (aussi appelée _échelle de résolution_ ou _résolution 3D_) permet au jeu de dessiner le monde 3D dans une autre taille, en général en pourcentage :

- **100 %** : le monde est dessiné dans la résolution propre (_native_) de ton écran. Un pixel dessiné pour chaque pixel de l'écran.
- **Sous 100 %** : le monde est dessiné plus petit, puis étiré pour remplir l'écran. À 50 % sur un écran 1080p, le jeu ne dessine que 960×540.
- **Au-dessus de 100 %** : le monde est dessiné plus grand que ton écran, puis réduit. Cela s'appelle le **supersampling**.

La plupart des jeux gardent les menus et le HUD en résolution native, le texte reste donc lisible même quand le monde 3D est flou.

## Comment ça marche

Dessiner une image comporte deux grandes parties : traiter la forme des objets (la géométrie) et colorer chaque pixel qu'ils couvrent (le shading). Le shading coûte en général le plus cher, car la lumière, les ombres et les textures sont calculées **par pixel**.

Quand l'échelle de rendu baisse, la carte graphique a moins de pixels à colorer. La petite image finie est ensuite **agrandie** à la taille de l'écran. Le plus simple est de mélanger les pixels voisins (_filtrage bilinéaire_, l'option « Lisse » de la démo), ce qui donne une image douce. L'autre option de base est de simplement grossir chaque pixel (« Net »), ce qui garde des bords durs mais fait apparaître des blocs. Les petits détails peuvent disparaître complètement : dans la démo, les dernières lignes du tableau d'optométrie et les fins câbles sous le plafond sont les premiers à partir.

Le supersampling fait l'inverse. La carte graphique dessine par exemple 4 pixels pour chaque pixel de l'écran et en fait la moyenne. Les bords et les lignes fines deviennent très lisses, ce qui en fait l'une des plus anciennes et des plus belles formes d'anticrénelage.

Les upscalers modernes comme **DLSS**, **FSR** et **XeSS** sont une version bien plus intelligente de l'agrandissement. Ils utilisent les informations des images précédentes (et parfois l'IA) pour reconstruire les détails, une échelle de 67 % peut donc sembler proche de la native. Ils ont leur propre page.

## Coût en performances

Le nombre de pixels grandit avec le **carré** de l'échelle, car la largeur et la hauteur changent toutes les deux :

| Échelle de rendu | Pixels à dessiner |
| ---------------- | ----------------- |
| 50 %             | 25 %              |
| 75 %             | environ 56 %      |
| 100 %            | 100 %             |
| 150 %            | 225 %             |
| 200 %            | 400 %             |

Une échelle de 50 % ne demande donc qu'un quart du travail, et 200 % quatre fois plus. En pratique, les FPS ne changent pas exactement d'autant, car une partie du travail (la géométrie, la logique du jeu, le processeur) ne dépend pas du nombre de pixels. L'échelle de rendu reste pourtant en général **le réglage qui agit le plus sur les FPS**.

Si baisser l'échelle de rendu change à peine tes FPS, ce n'est pas la carte graphique qui limite : c'est le processeur qui freine le jeu, et les autres réglages n'aideront pas beaucoup non plus.

## Quand l'utiliser

- **Baisse-la** quand un jeu est trop lent et que rien d'autre n'aide. Essaie d'abord 75 à 85 % : sur un écran haute résolution, le flou se remarque souvent à peine.
- **Préfère un upscaler** (DLSS / FSR / XeSS) à une simple échelle basse si le jeu en a un. Le gain est semblable, avec une bien meilleure image.
- **Monte-la au-dessus de 100 %** si ta carte graphique a de la réserve, par exemple dans des jeux anciens. Elle supprime les escaliers et le scintillement mieux que la plupart des modes d'anticrénelage.
- **Garde la résolution de sortie native.** Si tu règles le jeu lui-même sur une résolution plus basse que ton moniteur, c'est le moniteur qui étire l'image. C'est souvent moins beau qu'une échelle de rendu plus basse, car les menus et le texte deviennent flous aussi.
