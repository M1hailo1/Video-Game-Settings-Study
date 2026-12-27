## Ce que c'est

Dans le monde réel, la lumière ne s'arrête pas quand elle touche un mur. Le mur en absorbe une partie, et le reste rebondit et éclaire le sol, le plafond et tout ce qui est proche. C'est pourquoi tu peux voir toute une pièce même quand le soleil n'en atteint qu'un coin.

La lumière renvoyée porte aussi la **couleur** de la surface d'où elle vient. Tiens une feuille blanche près d'un mur rouge, et elle devient rougeâtre. Dans la démo, le buste près du mur fait la même chose.

L'**illumination globale** (global illumination, GI) est le nom commun des techniques qui calculent cette lumière renvoyée.

## Comment ça marche

Un jeu peut facilement calculer la **lumière directe** : il vérifie si quelque chose se trouve entre un point et le soleil. La **lumière renvoyée** est bien plus difficile, car elle atteint chaque point de toutes les directions, et chaque surface d'où elle vient est elle-même éclairée par autre chose.

### Sans illumination globale

Les jeux plus anciens ajoutaient partout la même lumière grise aux ombres, la lumière **ambiante**. Sans elle, tout ce qui n'est pas au soleil serait complètement noir. L'image paraît alors plate : il fait aussi clair sous une table qu'au milieu de la pièce. Choisis « Désactivé » et ferme le trou dans le plafond. Le soleil a disparu, et pourtant les ombres sont aussi claires qu'avant.

### Lumière précalculée

Si les bâtiments et le soleil ne bougent pas, la lumière renvoyée peut être calculée une fois, pendant la création du jeu (on dit qu'elle est _baked_, « cuite »). Le résultat est gardé dans une **lightmap**, une image posée sur les surfaces comme une texture. Le calcul d'un grand niveau peut prendre des heures, mais ensuite le jeu ne fait que lire l'image finie.

Le défaut est évident : l'image ne change pas. Choisis « Précalculée », puis change la couleur du mur ou ferme le trou. La lumière qui avait rebondi reste dans la scène, alors que sa source a disparu.

### Sondes

Les **sondes de lumière** (light probes) sont des points répartis dans l'espace. Chacune retient combien de lumière lui arrive et de quel côté. Une surface entre elles prend la moyenne des plus proches.

Dans la démo, chaque sonde envoie 32 rayons par image et suit donc chaque changement. Les sondes sont à presque deux mètres les unes des autres et manquent les petites choses : l'ombre douce sous les pierres et les sacs de sable disparaît. Parfois, la lumière « fuit » aussi à travers un mur fin, car la sonde la plus proche est de l'autre côté.

Les jeux utilisent souvent des sondes pour éclairer les personnages même dans un niveau à lumière précalculée, car on ne peut pas calculer une lightmap à l'avance pour ce qui bouge.

### Ray tracing

Ici, la lumière est cherchée pour **chaque pixel**. Un rayon part du point que tu vois dans une direction aléatoire, et quand il touche quelque chose, il lit à quel point cet endroit est éclairé. Un seul rayon donne une image très granuleuse, le résultat est donc moyenné avec les images précédentes et les pixels voisins.

C'est pourquoi la lumière a besoin d'un instant pour se stabiliser quand tu changes quelque chose. Le même petit retard existe dans les vrais jeux.

### Nombre de rebonds

La lumière peut rebondir plus d'une fois. Le premier rebond change le plus l'image. Chacun des suivants apporte moins, car les surfaces absorbent à chaque fois une partie de la lumière. Passe de 1 à 4 et observe le plafond et les coins éloignés.

Comme beaucoup de jeux, la démo économise du travail en gardant la luminosité des surfaces d'une image à l'autre. Un rayon qui touche un mur lit la valeur enregistrée au lieu de continuer à rebondir.

## Comment les jeux l'appellent

- **Lumen** est le système de l'Unreal Engine 5. Il combine des rayons et la lumière enregistrée des surfaces, et peut aussi utiliser le matériel de ray tracing.
- **RTXGI** est le système de NVIDIA, dont la méthode d'origine est une grille de sondes mises à jour avec des rayons.
- **SSGI** n'utilise que ce qui est à l'écran. C'est rapide, mais la lumière disparaît quand sa source quitte l'image, un peu comme les reflets SSR.
- **Illumination globale en ray tracing** est le nom le plus courant dans les menus. _Metro Exodus_ l'avait déjà en 2019, et son _Enhanced Edition_ de 2021 ne tourne que sur des cartes qui gèrent le ray tracing. C'est pourquoi notre démo se passe dans un métro.

Beaucoup de jeux n'ont pas de réglage séparé. La GI fait alors partie de la qualité de l'éclairage, des ombres ou du ray tracing.

## Coût en performances

- **Lumière précalculée :** presque gratuite pour la carte graphique. Les lightmaps prennent de la mémoire et de la place sur le disque.
- **Sondes :** moyen. Il dépend du nombre de sondes et de rayons, pas de la résolution de l'écran.
- **Ray tracing :** élevé, et il grandit avec la résolution. C'est souvent l'un des réglages les plus chers d'un jeu.

Notre station est petite, tu ne remarqueras donc peut-être pas de différence de vitesse ici. Dans un jeu en monde ouvert, elle est grande.

## Quand l'utiliser

- **Dans les jeux solo**, la GI vaut plus que la plupart des autres réglages, car elle change toute l'image et pas seulement de petits détails.
- **S'il te manque des FPS**, baisse d'abord la GI d'un niveau. La différence entre le plus élevé et le moyen est souvent petite, et le gain est grand.
- **Avec le ray tracing**, active aussi l'upscaling, car une résolution plus basse veut dire aussi moins de rayons.
- **Dans les jeux compétitifs**, choisis le niveau le plus bas. Vérifie seulement s'il rend les ombres plus claires ou plus sombres, car cela peut changer ta façon de voir les adversaires.
- **Si la lumière traîne ou scintille** après un changement brusque, cela vient de la moyenne et ce n'est pas une panne. Un niveau plus élevé réduit en général le problème.
