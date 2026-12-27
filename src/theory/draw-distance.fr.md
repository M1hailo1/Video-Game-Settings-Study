## Ce que c'est

Un jeu ne peut pas dessiner tout son monde en pleine qualité à la fois. Il fait donc deux compromis :

- **Distance d'affichage** (draw distance) : jusqu'où les objets sont dessinés.
- **Niveau de détail** (level of detail, LOD) : jusqu'où les modèles les plus fins sont utilisés avant d'être remplacés par de plus simples.

Beaucoup de jeux cachent les deux derrière un seul réglage. Dans la démo, ils sont séparés, pour que tu voies ce que fait chacun.

## Comment ça marche

### Le même objet en plusieurs versions

Chaque modèle existe en quelques versions. La plus fine est le **LOD 0**, et chacune des suivantes a moins de triangles. Le chêne de la démo commence avec presque 1500 triangles et finit avec seulement deux.

La raison est simple : un arbre à un demi-kilomètre couvre quelques pixels. Personne n'y verrait mille triangles, mais la carte graphique devrait quand même les traiter.

Choisis la vue « Niveaux » et bouge le curseur de détail. Active ensuite « Maillage » et regarde la forêt au loin avec les jumelles.

### Un arbre qui n'est qu'une image

La version la plus simple d'un arbre est une image plate qui se tourne toujours vers toi (un **billboard** ou **impostor**). La démo la crée en photographiant de côté son propre modèle le plus fin. De loin, l'astuce se remarque à peine. D'en haut, elle se voit mieux, car l'image n'a été prise que de côté.

### Ce qui n'est pas dessiné du tout

Avant de dessiner, le jeu écarte tout ce qui ne peut pas être vu :

- **Hors de la vue :** ce qui est derrière toi ou sur les côtés (frustum culling). Sur la petite carte, seuls les points dans le secteur blanc sont colorés.
- **Trop loin :** ce qui dépasse la distance d'affichage. Les petites choses disparaissent plus tôt : dans la démo, les bottes de foin s'effacent à moins de la moitié de la distance des arbres.
- **Caché :** ce qui est derrière un bâtiment ou une colline (occlusion culling). La démo ne le fait pas, mais beaucoup de jeux oui.

Le château est toujours dessiné. Les jeux font souvent aussi une exception pour les **points de repère**, pour que le joueur sache où aller.

### Le pop-in et comment on le cache

Quand un objet franchit une limite, il apparaît ou change de forme brusquement. Cela s'appelle le **pop-in**. Deux astuces courantes l'adoucissent :

- **Le fondu :** les deux versions sont dessinées un instant et se partagent les pixels. De près, on voit un fin motif de points.
- **La brume :** la couleur du lointain cache la limite. C'est pour cela que les jeux plus anciens étaient souvent étrangement brumeux.

## Comment les jeux l'appellent

- **Distance d'affichage**, **Distance de vue** ou **Distance de rendu** : jusqu'où les choses sont dessinées.
- **Niveau de détail**, **Qualité des LOD**, **Détail des objets** ou **Détail du monde** : à quel point elles sont fines.
- **Distance de la végétation** et **Distance de l'herbe** : la même chose, mais pour les plantes et l'herbe.
- **Nanite**, dans l'Unreal Engine 5, divise les modèles en petits groupes de triangles et choisit lui-même le détail de chaque groupe. C'est pourquoi des modèles entiers n'y sont jamais remplacés d'un coup.

## Coût en performances

- **Processeur :** moyen à élevé. Chaque objet doit être vérifié et préparé pour le dessin. C'est pourquoi ce réglage charge souvent le processeur plus que la plupart des options graphiques.
- **Carte graphique :** moyen. Plus de triangles et plus d'objets, et surtout plus d'ombres.
- **Mémoire :** les modèles plus fins et leurs textures doivent être chargés plus tôt.

Le nombre de triangles dans les options montre ce qu'on économise. « Sans simplification » compte les mêmes objets comme s'ils étaient tous en LOD 0.

## Quand l'utiliser

- **Dans les jeux en monde ouvert**, la distance d'affichage change l'impression plus que beaucoup d'autres réglages. Monte-la autant que tu peux.
- **Si les FPS chutent quand tu regardes vers une ville** et que baisser la résolution ne change rien, le processeur est sans doute en cause. C'est alors ce réglage qu'il faut baisser.
- **Dans les jeux compétitifs**, vérifie ce qu'il change exactement. Les joueurs sont en général dessinés à la même distance pour tous, mais l'herbe et les petits objets peuvent disparaître, et les adversaires se voient alors mieux.
- **Sur un petit écran ou en basse résolution**, le niveau moyen suffit souvent, car les petits détails au loin ne se voient de toute façon pas.
