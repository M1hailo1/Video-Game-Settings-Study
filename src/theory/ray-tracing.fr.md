## Ce que c'est

Dans le monde réel, la lumière quitte une lampe, rebondit dans la pièce et finit par atteindre ton œil. Le **ray tracing** (lancer de rayons) fait la même chose dans un jeu, mais à l'envers : il suit des rayons de la caméra vers la scène, vérifie ce qu'ils touchent et calcule combien de lumière y arrive.

Ne suivre que les rayons qui finissent dans ton œil épargne un travail énorme, car la plus grande partie de la lumière d'une pièce ne t'atteint jamais.

En général, les jeux ne tracent pas tout. Ils dessinent l'image de la façon classique et n'utilisent des rayons que là où elle a du mal :

- **Des ombres** nettes près d'un objet et plus douces au loin.
- **Des reflets** qui montrent les vrais alentours, y compris ce qui est hors de l'image.
- **La lumière renvoyée** (illumination globale), où un mur rouge teinte le sol à côté.

Quand les rayons font tout l'éclairage, cela s'appelle le **path tracing**.

## Comment ça marche

Sans ray tracing, les jeux utilisent la **rastérisation** : chaque objet est fait de triangles, et la carte graphique trouve vite quels pixels chaque triangle couvre. C'est extrêmement rapide, mais pendant qu'un triangle est dessiné, il ne sait rien du reste de la scène. Les ombres, les reflets et la lumière renvoyée dépendent tous du reste de la scène, il faut donc les simuler avec des astuces :

| Effet            | Astuce classique                                  | Ce qui la trahit                                    |
| ---------------- | ------------------------------------------------- | --------------------------------------------------- |
| Ombres           | Une carte d'ombres : la scène vue depuis la lampe | Les bords sont aussi nets partout                   |
| Reflets          | Une image de la pièce prise à l'avance            | Ce qui bouge manque et tout est décalé              |
| Lumière renvoyée | La même faible lumière ajoutée partout            | Les coins et le dessous des objets paraissent plats |

Désactive le ray tracing dans la démo et regarde le miroir au mur. Il montre un morceau de cette image prise à l'avance, pas ce qui est vraiment devant lui. La boule jaune n'y apparaît jamais.

Avec le ray tracing, chacun de ces effets a ses propres rayons :

- **Rayon d'ombre :** de la surface vers un point aléatoire de la lampe. Si quelque chose est sur le chemin, ce point ne donne pas de lumière. Une grande lampe peut être couverte en partie, et c'est de là que viennent les bords doux. Change la taille de la lampe dans la démo pour le voir.
- **Rayon de reflet :** rebondit sur une surface brillante et montre ce qu'il touche. Sur une surface rugueuse, les rayons se dispersent un peu, le reflet est donc flou. Compare la boule argentée et la boule dorée.
- **Rayon de rebond :** quitte une surface mate dans une direction aléatoire et récolte la lumière là où il arrive. Dans la démo, il rebondit jusqu'à trois fois.

**Le bruit.** Une vraie surface reçoit de la lumière d'innombrables directions, mais un jeu ne peut se permettre que quelques rayons par pixel. Chaque pixel reçoit une réponse aléatoire un peu différente, l'image est donc granuleuse. Doubler les rayons ne divise pas le grain par deux : pour moitié moins de bruit, il faut **quatre fois** plus de rayons.

**Le débruiteur** (denoiser) résout cela bien moins cher. Il mélange chaque image avec les précédentes, puis fait la moyenne des pixels voisins qui appartiennent à la même surface. Désactive-le dans la démo pour voir ce que les rayons donnent vraiment. Il a pourtant un prix : il lui faut un instant pour suivre. Les ombres des choses mobiles peuvent traîner derrière, et les détails fins des reflets s'adoucissent. DLSS Ray Reconstruction est un débruiteur de ce genre qui utilise un réseau de neurones.

**Du matériel dédié.** Une scène de jeu a des millions de triangles, et tester un rayon contre chacun prendrait une éternité. Les triangles sont donc rangés dans des boîtes, elles-mêmes dans de plus grandes boîtes (une **BVH**). Si un rayon manque la grande boîte, tout son contenu peut être sauté. Les cartes graphiques qui gèrent le ray tracing ont des unités spéciales exactement pour cela. La démo ne les utilise pas, car les navigateurs n'y donnent pas accès. Elle s'en sort parce que la pièce n'est faite que de 14 formes simples.

**La démo** a trois niveaux, et chacun s'ajoute au précédent :

| Niveau       | Utilise des rayons pour    | Rayons par pixel (moyenne) |
| ------------ | -------------------------- | -------------------------- |
| Faible       | Les ombres                 | Environ 1,4                |
| Élevé        | Les ombres et les reflets  | Environ 1,7                |
| Path tracing | Ombres, reflets et rebonds | Environ 5                  |

Avec 8 échantillons par pixel, le path tracing en demande plus de 30. Dans les jeux, les noms des niveaux n'ont pas toujours le même sens : « Élevé » dans l'un peut contenir quelque chose qu'un autre réserve à « Ultra ».

## Coût en performances

Très élevé. C'est en général l'option la plus chère du menu.

- **Reflets ou ombres seulement :** souvent 20 à 40 % de FPS en moins.
- **Plusieurs effets ensemble :** les FPS peuvent être divisés par deux.
- **Path tracing :** souvent un quart seulement des FPS de départ ou moins, on l'utilise donc pratiquement toujours avec l'upscaling et la génération d'images.

Ce sont des ordres de grandeur, car les différences entre jeux et cartes sont énormes. Le coût grandit avec le nombre de pixels, le ray tracing est donc bien plus facile en 1080p qu'en 4K. Il utilise aussi de la mémoire vidéo en plus pour les boîtes autour des triangles, souvent autour de 1 Go ou plus, et donne aussi plus de travail au processeur.

La démo est une petite pièce, une carte graphique puissante ne sentira donc même pas la différence entre les niveaux. Le compteur de rayons dans les options y est une meilleure mesure que les FPS.

## Quand l'utiliser

- **Les beaux jeux solo au rythme lent** y gagnent le plus : tu as le temps de regarder autour de toi, et les FPS ne sont pas décisifs.
- **Jeux compétitifs :** laisse-le désactivé. Plus de FPS et moins de latence aident plus que de meilleurs reflets.
- **Active d'abord l'upscaling** (DLSS, FSR ou XeSS). Avec moins de pixels à tracer, le ray tracing devient bien plus abordable.
- **Si tu ne peux pas tout t'offrir**, choisis selon la scène. Les reflets ressortent dans les villes mouillées et les intérieurs vitrés, la lumière renvoyée dans les pièces et les forêts. Les ombres en ray tracing sont en général les plus difficiles à remarquer.
- **Sans carte compatible**, ne force pas. Certains jeux font alors le même travail dans des shaders ordinaires, et c'est très lent.
- **Compare avant de décider.** Dans certains jeux, la différence est évidente ; dans d'autres, les astuces classiques sont si bonnes que tu perds la moitié des FPS pour une chose que tu ne remarqueras pas en jouant.
