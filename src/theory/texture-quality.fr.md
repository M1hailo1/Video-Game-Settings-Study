## Ce que c'est

Une **texture** est une image enroulée autour d'un objet 3D : les veines d'une table, les briques d'un mur, l'étiquette d'une boîte. La **qualité des textures** décide de la taille de ces images. Les points dont elles sont faites s'appellent des **texels**, pour les distinguer des pixels de l'écran.

Dans beaucoup de jeux, chaque niveau en moins divise par deux la largeur et la hauteur, une texture a donc quatre fois moins de texels. C'est ainsi que marche la démo :

| Niveau | Plus grande texture | Nombre de texels | Taille compressée en mémoire |
| ------ | ------------------- | ---------------- | ---------------------------- |
| Faible | 256 × 256           | 65 mille         | 43 Ko                        |
| Moyen  | 512 × 512           | 262 mille        | 171 Ko                       |
| Élevé  | 1024 × 1024         | 1 million        | 683 Ko                       |
| Ultra  | 2048 × 2048         | 4,2 millions     | 2,7 Mo                       |

Les gros jeux vont souvent jusqu'à 4096 × 4096, et une surface a en général besoin de plusieurs textures : une pour la couleur, une pour les petits reliefs et une pour la brillance. Avec des milliers de surfaces, cela fait des gigaoctets.

## Comment ça marche

### Pourquoi elle change à peine les FPS

Chaque texture est gardée avec ses **mipmaps**, une chaîne de copies plus petites, chacune faisant la moitié de la précédente. Pour chaque pixel, la carte graphique choisit la copie dont les texels sont à peu près aussi grands que le pixel. Elle n'y lit que quelques texels, quelle que soit la taille de la texture entière.

C'est pourquoi baisser ce réglage est si simple : le jeu **ne charge pas les plus grandes copies**. La quantité de travail par pixel reste presque la même, seule la mémoire change.

### Quand la différence se voit

Plus de texels n'aident que si l'écran a assez de pixels pour les montrer. Si une caisse fait 300 pixels de large sur ton écran, une texture de 2048 texels de large ne peut pas être plus belle qu'une de 512. Quand tu t'en approches et qu'elle remplit l'écran, si.

Active la **Densité de texels** dans la démo :

- **Rouge :** trop peu de texels, l'un d'eux est étiré sur plusieurs pixels et la surface paraît floue.
- **Vert :** environ un texel par pixel ou un peu plus, la texture est donc aussi nette que possible.
- **Bleu :** la plus grande copie n'est pas utilisée du tout. Elle prend de la mémoire, mais tu ne la vois pas.

C'est aussi pourquoi de grandes textures ont plus de sens en 4K qu'en 1080p.

### Compression

Sans compression, chaque texel prend 4 octets. Les jeux utilisent des formats que la carte graphique lit directement, sans d'abord décompresser toute la texture. La démo utilise le **BC1** : chaque bloc de 4 × 4 texels ne garde que deux couleurs, et pour chaque texel un choix entre ces deux-là et deux paliers intermédiaires. Cela fait 8 octets au lieu de 64, soit **8 fois moins**.

Le prix est de petites erreurs de couleur, surtout visibles autour de lettres fines et colorées. Les jeux récents utilisent surtout le **BC7**, plus beau mais qui prend deux fois plus de mémoire que le BC1 (4 fois moins que sans compression).

### Quand la mémoire est pleine

La carte graphique a sa propre mémoire rapide (**VRAM**), et les textures la partagent avec tout le reste : les modèles 3D, les ombres et l'image elle-même. Quand elle est pleine, le reste va dans la mémoire ordinaire de l'ordinateur, que la carte atteint par une liaison bien plus lente. Les jeux s'en sortent de deux façons :

- **Saccades.** Le jeu attend que la texture dont il a besoin soit copiée, et l'image se fige un instant. S'il manque beaucoup trop de mémoire, les FPS restent bas tout le temps.
- **Streaming.** Le jeu montre aussitôt une petite copie et la remplace quand la plus grande arrive. L'image reste fluide, mais les murs et les panneaux sont flous une seconde ou deux. S'il y a vraiment trop peu de mémoire, certains ne deviennent jamais nets.

Essaie : choisis Ultra et une carte de 4 Go, mets la caméra sur Mobile, et passe de l'un à l'autre.

## Coût en performances

Tant que tout tient, le coût est **presque nul**, en général un pour cent ou deux. Dès que cela ne tient plus, c'est soudain l'un des réglages les plus chers du menu. Il n'y a presque rien entre les deux.

Les nombres de la barre sous la scène sont un exemple, pas les mesures d'un jeu précis. Dans cet exemple, les textures prennent deux fois plus de mémoire par niveau et non quatre fois plus, car les jeux ne gardent chargées que les textures proches et toutes n'ont pas de version plus grande. À titre indicatif, pour les gros jeux récents :

| Mémoire vidéo | Par où commencer                                                   |
| ------------- | ------------------------------------------------------------------ |
| 4 Go          | Faible, parfois Moyen                                              |
| 6 Go          | Moyen                                                              |
| 8 Go          | Élevé en 1080p, avec prudence en 1440p                             |
| 12 Go ou plus | Ultra dans la plupart des jeux, Élevé avec beaucoup de ray tracing |

Les grandes textures prennent aussi plus de place sur le disque et se chargent plus longtemps.

## Quand l'utiliser

- **Choisis le niveau le plus élevé qui tient dans ta mémoire.** C'est la meilleure amélioration que tu puisses avoir pour presque aucun FPS.
- **Regarde la barre de mémoire dans le menu du jeu**, s'il en a une, et laisse environ 1 Go libre pour Windows et les autres programmes.
- **Si le jeu saccade quand tu te retournes ou entres dans une nouvelle zone**, ou si les textures restent longtemps floues, descends d'un niveau. Dans beaucoup de jeux, le changement ne marche vraiment qu'après un redémarrage.
- **Si les FPS sont bas mais stables**, baisser les textures n'aidera sans doute pas. Essaie d'abord les ombres, le ray tracing ou l'échelle de rendu.
- **N'oublie pas les autres consommateurs de mémoire.** Le ray tracing, la génération d'images et une résolution plus élevée demandent aussi de la VRAM, les textures Ultra peuvent donc ne plus tenir quand tu les actives.
- **Combine-la avec le filtrage des textures 16x.** Sans lui, même les meilleures textures paraissent floues sur les sols et les routes.
