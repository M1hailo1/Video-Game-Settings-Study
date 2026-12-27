## Ce que c'est

Presque chaque surface d'un jeu est une forme 3D plate avec une image enroulée dessus, une **texture**. Une texture est une grille de minuscules carrés colorés, tout comme un écran est une grille de pixels. Pour les distinguer, on appelle les carrés d'une texture des **texels**.

Les texels et les pixels de l'écran ne coïncident presque jamais. De près, un texel peut couvrir des dizaines de pixels. De loin, un pixel peut couvrir des centaines de texels. Le **filtrage des textures** décide quelle couleur reçoit un pixel dans les deux cas. Le plus difficile est une surface vue **de biais**, comme une route, un sol ou un mur qui s'éloigne de toi. La texture y est bien plus écrasée dans une direction que dans l'autre.

Un mauvais filtrage se voit à des textures en blocs de près, à un bruit qui scintille au loin, ou à une route qui devient une bouillie floue quelques mètres devant toi. Le réglage s'appelle en général **Filtrage des textures** ou **Filtrage anisotrope (AF)**, avec des options comme Bilinéaire, Trilinéaire, 2x, 4x, 8x et 16x.

## Comment ça marche

Le **filtrage par point** (nearest) est la méthode la plus simple : chaque pixel prend la couleur du seul texel le plus proche de son centre. De près, cela donne de gros blocs aux bords durs. Au loin, où un pixel couvre beaucoup de texels, il en choisit un presque au hasard. Quand tu bouges, un autre texel gagne à chaque image, les motifs fins scintillent et grouillent donc. C'est le crénelage des textures, le même problème que l'anticrénelage corrige sur les bords.

Les **mipmaps** résolvent le problème du lointain. Avant le début du jeu, chaque texture reçoit une chaîne de copies plus petites, chacune faisant la moitié de la largeur et de la hauteur de la précédente (1024, 512, 256 et ainsi de suite jusqu'à 1×1 texel). Chaque copie est une moyenne de la plus grande. Pour chaque pixel, la carte graphique choisit la copie dont les texels ont à peu près la taille du pixel, un seul échantillon contient donc déjà la moyenne de tout ce que le pixel couvre. Toute la chaîne ne coûte qu'un tiers de mémoire de plus que la texture seule.

Le **filtrage bilinéaire** mélange les 4 texels les plus proches du centre du pixel, selon leur distance, les textures vues de près paraissent donc lisses et non en blocs. Il ne lit pourtant que dans **une** mipmap à la fois. Là où la carte passe à la copie suivante, plus petite, on voit au sol une ligne où la texture devient soudain plus floue. Active « Mipmaps en couleur » dans la démo pour voir ces bandes.

Le **filtrage trilinéaire** fait un mélange bilinéaire dans les deux mipmaps les plus proches, puis mélange les deux résultats. Les lignes dures deviennent un fondu doux. Cela coûte 8 lectures de texels au lieu de 4, ce qui est presque gratuit sur les cartes modernes.

Les deux partagent une faiblesse. Une mipmap réduit la texture également dans les deux directions, mais une route vue de biais est écrasée surtout dans sa longueur. De loin, un pixel peut couvrir 1 texel en largeur et 16 texels le long de la route. Pour éviter le scintillement, la carte doit choisir la mipmap du côté **le plus long**, la texture est donc aussi floutée en largeur, là où ce n'était pas nécessaire. C'est pourquoi la route au loin devient une bouillie.

Le **filtrage anisotrope** (AF) corrige cela. « Anisotrope » veut dire « pas pareil dans toutes les directions ». Au lieu d'un seul échantillon flou, la carte en prend plusieurs plus nets, répartis dans la direction où la surface s'étire loin de toi. **2x, 4x, 8x et 16x** est le nombre maximal d'échantillons par pixel, autrement dit à quel point une surface peut être écrasée tout en restant nette. La carte ne prend que le nombre d'échantillons dont chaque pixel a besoin : un mur face à toi n'en reçoit qu'un, un morceau de route lointain les 16. Dans la vue en couleurs de la démo, l'AF garde bien plus longtemps le niveau de mipmap le plus net (rouge).

## Coût en performances

| Filtre      | Lectures de texels par pixel | Aspect                                                    |
| ----------- | ---------------------------- | --------------------------------------------------------- |
| Point       | 1                            | en blocs de près, bruit qui scintille au loin             |
| Bilinéaire  | 4                            | lisse, mais des bandes visibles aux changements de mipmap |
| Trilinéaire | 8                            | lisse, sans bandes, sol flou au loin                      |
| AF 2x-16x   | jusqu'à 8 × 16 = 128         | net même vu de biais                                      |

Ces nombres font peur, mais les unités de texture sont parmi les parties les plus rapides d'une carte graphique, et la plupart des pixels ont besoin de bien moins d'échantillons que le maximum. Sur n'importe quelle carte des dix dernières années ou plus, la différence entre trilinéaire et AF 16x est en général de 1 à 2 % des FPS, ou nulle. Regarde le temps par image dans la démo en changeant de filtre. Contrairement à la **qualité** des textures, le filtrage ne demande pas non plus de mémoire vidéo en plus.

La principale exception est le matériel intégré et les PC portables de jeu qui partagent une mémoire lente avec le processeur. L'AF peut y coûter quelques FPS. Même là, 4x donne l'essentiel du bénéfice.

## Quand l'utiliser

- **Mets-le sur 16x** et oublie-le. C'est la grande amélioration la moins chère dans presque tous les jeux, surtout les jeux de course, les mondes ouverts et tout ce qui a de longues routes, des sols ou du terrain.
- **Sur du matériel modeste ou portable**, prends **4x ou 8x** avant de baisser quoi que ce soit d'autre. Ne descends au trilinéaire que si chaque FPS compte vraiment.
- **N'utilise jamais le filtrage par point**, sauf si le jeu est en pixel art et veut paraître en blocs.
- **Si le réglage du jeu est mauvais** (certains sortent encore avec un AF faible), tu peux forcer le 16x dans le panneau de configuration NVIDIA, AMD ou Intel. Cela marche dans la plupart des jeux DirectX 11 et plus anciens, mais les jeux DirectX 12 et Vulkan l'ignorent souvent.
