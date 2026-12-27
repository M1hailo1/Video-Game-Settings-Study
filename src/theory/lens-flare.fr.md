## Ce que c'est

Pointe un appareil photo vers le soleil, et la photo montre des choses qui ne sont pas vraiment là : des rayons autour du soleil, un anneau pâle et une rangée de cercles colorés en travers de l'image. Ce sont des **reflets d'objectif** (lens flare). Un objectif est fait de plusieurs morceaux de verre, et un peu de lumière rebondit sur chaque surface. Dans les scènes ordinaires, tu ne le remarques pas, mais avec une lumière très vive, la partie renvoyée devient visible.

Tes yeux ne voient pas ces cercles quand tu regardes le soleil. Pourtant, nous les avons vus dans tant de films et de photos qu'ils nous disent « cette lumière est vraiment forte ». Les jeux les dessinent pour la même raison que le bloom : un écran ne peut pas t'aveugler, il imite donc ce que fait une caméra aveuglée.

Dans le menu, le réglage s'appelle **Lens flare**, **Reflets d'objectif** ou **Halos**, en général avec juste Activé et Désactivé. Il fait parfois partie des **Effets d'objectif** ou du **Post-traitement**.

## Comment ça marche

Les cercles, appelés **fantômes** (ghosts), sont toujours sur une ligne droite qui va de la lumière à l'autre côté en passant par le centre de l'écran. C'est pourquoi ils glissent dans la direction opposée quand tu tournes la caméra. Les jeux ont deux façons de les dessiner, et la démo a les deux.

### Sprites

C'est la méthode la plus ancienne et encore la plus courante :

1. Un artiste marque les lumières qui doivent avoir des reflets, comme le soleil ou les phares, et prépare de petites images : une lueur, des rayons, un anneau, des cercles.
2. À chaque image, le jeu calcule où est la lumière à l'écran et aligne les images sur la ligne qui passe par le centre.
3. Les images sont **ajoutées** à la scène, elles ne font donc que l'éclaircir et ne couvrent jamais rien.
4. Le jeu doit vérifier si la lumière est visible. La démo teste 24 points sur la surface de la lumière contre la **profondeur** de la scène. Si un arbre en couvre la moitié, les reflets sont deux fois plus faibles. Sans cette vérification, ils brilleraient à travers les murs, ce qui est vraiment arrivé dans certains vieux jeux.

L'artiste maîtrise entièrement l'aspect, mais une lumière que personne n'a marquée n'a pas de reflets.

### Depuis l'image

La méthode plus récente ne sait rien des lumières, elle ne connaît que l'image finie :

1. Elle ne garde que les pixels plus lumineux que le blanc (comme le bloom), dans une copie réduite de l'image.
2. Elle dessine cette copie plusieurs fois, retournée et mise à l'échelle autour du centre de l'écran, chaque fois dans une autre couleur. Chaque point lumineux tombe ainsi tout seul sur la bonne ligne.
3. Elle floute le résultat et l'ajoute à l'image.

Il n'y a rien à marquer, et ce qui est couvert ne fait pas de reflets, car ce n'est pas dans l'image. Mais toute chose lumineuse en reçoit, même quand tu ne le veux pas, et une lumière juste hors de l'écran n'en a aucun.

### Classique et cinéma

Le style **classique** copie un objectif photo ordinaire. **Cinéma** copie les objectifs **anamorphiques**, qui compriment une image large sur une pellicule plus étroite. Leur reflet est une longue traînée horizontale, en général bleue. Depuis l'image, on l'obtient en floutant les zones claires seulement vers la gauche et la droite, en plusieurs étapes qui vont toujours plus loin.

## Coût en performances

Très faible. La démo dessine au plus 33 petites images pour trois lumières, ou fait 5 à 6 passes de plus, dont quatre ou cinq au quart de la largeur et de la hauteur de l'écran. Sur une carte graphique normale, la différence est difficile à mesurer.

Elle ne peut devenir sensible que dans des scènes avec des dizaines de lumières marquées, quand beaucoup de grandes images transparentes se recouvrent, ou dans les rares jeux qui simulent le trajet de la lumière dans un vrai objectif.

## Quand l'utiliser

- **Dans les beaux jeux au rythme lent**, laisse-les activés si tu aimes l'aspect cinéma. Rouler vers un coucher de soleil paraît plus chaleureux et plus fort avec eux.
- **Dans les jeux compétitifs**, désactive-les. Ils cachent une partie de l'image exactement quand tu regardes vers la lumière, et c'est l'endroit préféré des ennemis pour attaquer.
- **Désactive-les si cela te gêne** de voir par les yeux d'un personnage et d'avoir quand même des effets de caméra. Beaucoup de joueurs trouvent cela étrange, car les yeux n'ont pas de tel objectif.
- **Ne les désactive pas pour les performances**, tu n'y gagneras pratiquement rien.
- **Si les lumières vives sont encore trop fortes** sans eux, regarde aussi le bloom, qui est souvent un réglage à part.
