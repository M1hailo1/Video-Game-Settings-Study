## Ce que c'est

Ce réglage change la taille de tout ce que le jeu dessine par-dessus l'image : les menus, le texte, la carte, les icônes et la barre de santé. Dans les jeux, il s'appelle **Échelle de l'interface**, **Échelle du HUD** ou **Taille du texte**. Certains jeux ont un seul curseur pour tout, les meilleurs séparent le texte du reste de l'interface.

C'est l'une des options d'accessibilité les plus demandées. Elle aide les personnes qui voient mal, mais aussi tous ceux qui jouent sur une télé ou un petit écran.

## Comment ça marche

### Pourquoi le même texte est parfois trop petit

Les développeurs font un jeu assis près d'un grand moniteur. Quand la même image arrive sur une télé à l'autre bout de la pièce, le texte occupe la même part de l'écran, mais l'écran entier paraît plus petit depuis ta place.

Ce qui compte n'est donc pas le nombre de pixels d'une lettre, mais **la taille qu'elle a pour l'œil**. On la mesure comme un angle, en **minutes d'arc** (1/60 de degré). Une personne à la vue normale distingue tout juste une lettre de 5 minutes d'arc, et pour lire confortablement il en faut environ 20. Dans la démo, tu peux voir ce nombre pour le plus petit texte du jeu.

La taille, la distance et l'écran agissent ensemble :

- De deux fois plus loin, le texte paraît deux fois plus petit.
- Un écran deux fois plus grand le rend deux fois plus grand.
- C'est pourquoi à 100 % le texte convient sur un moniteur, mais est trop petit sur une télé à trois mètres et sur un téléphone.

### Comment l'interface grandit

Le jeu multiplie la taille de chaque élément par le même nombre, puis les replace. Les éléments sont **ancrés** aux bords : la carte reste dans son coin et grandit vers le milieu.

Les lettres ne sont pas étirées comme une image, car elles seraient floues. Le jeu les redessine dans la nouvelle taille, elles restent donc nettes.

### Ce que tu perds

Il n'y a pas plus de place sur l'écran. Une interface plus grande couvre davantage le jeu, et un menu contient moins d'objets, tu dois donc faire défiler plus. Les longs textes peuvent aussi dépasser de leurs cadres si les développeurs ne l'ont pas testé. C'est un problème courant dans les jeux traduits, car une phrase peut être bien plus longue dans une autre langue.

### Interface et résolution

Si un jeu dessine son interface avec un nombre fixe de pixels, elle fera sur un écran 4K la moitié de sa taille en 1080p. Les jeux récents l'adaptent tout seuls à la résolution, mais dans certains plus anciens ce curseur est la seule solution. Si tu baisses l'échelle de rendu, l'interface reste en général nette, car elle est dessinée séparément en pleine résolution.

## Coût en performances

Aucun que tu puisses remarquer. Les mêmes éléments sont dessinés, juste plus grands.

## Quand l'utiliser

- **Sur une télé**, commence à 150 % et augmente jusqu'à pouvoir tout lire bien installé dans ton fauteuil.
- **Sur une console portable ou un téléphone**, choisis aussi une plus grande taille, car l'écran est petit même s'il est proche.
- **Sur un moniteur**, 100 % suffisent en général. Si tu te surprends à te pencher vers l'écran, augmente.
- **Dans les jeux compétitifs**, beaucoup choisissent une interface plus petite pour voir plus de terrain, mais la carte et la santé doivent rester lisibles d'un coup d'œil.
- **Si le jeu n'a pas cette option**, une résolution plus basse agrandit parfois l'interface, mais rend aussi l'image floue.
