## Ce que c'est

Une caméra de cinéma ne prend pas un cliché instantané. Son obturateur reste ouvert un court moment, souvent la moitié de chaque image, et tout ce qui bouge pendant ce temps laisse une traînée. À 24 images par seconde, ce sont ces traînées qui rendent les films fluides : ton œil relie les images floues en un mouvement continu.

Un jeu dessine chaque image comme un instant parfait et figé. Sans aide, un objet rapide saute simplement d'une position nette à la suivante. Le **flou de mouvement** (motion blur) ramène exprès la traînée de la caméra : ce qui traverse vite l'écran est étiré le long du chemin parcouru depuis la dernière image.

Le réglage s'appelle en général **Flou de mouvement** ou **Flou cinétique**, avec Activé/Désactivé, quelques niveaux ou un curseur d'intensité. Certains jeux le séparent en **flou de mouvement de la caméra** (quand tu tournes la vue) et **flou de mouvement des objets** (sur les personnages, les voitures et les roues en mouvement).

## Comment ça marche

Les jeux modernes floutent chaque pixel exactement selon son mouvement, grâce à un **tampon de vitesse** (velocity buffer, aussi appelé **vecteurs de mouvement**) :

1. **Vitesse.** À côté de l'image normale, le jeu dessine la scène une seconde fois dans une autre texture. Au lieu de couleurs, chaque pixel y garde la distance qu'il a parcourue à l'écran depuis la dernière image. Pour la connaître, le jeu retient la position de la caméra et de chaque objet dans l'image précédente et les compare aux positions actuelles. La vue « Vecteurs de mouvement » de la démo montre cette texture : la couleur est la direction, la luminosité la vitesse.
2. **Tuiles.** L'écran est divisé en petites tuiles (32 × 32 pixels dans la démo), et le jeu cherche le mouvement le plus rapide de chacune. Chaque tuile regarde ensuite aussi ses voisines. Sans cette étape, une voiture en mouvement ne serait floue qu'à l'intérieur de son contour, car la route derrière elle ne bouge pas. Avec elle, les pixels de route près de la voiture savent que quelque chose de rapide passe et étalent la voiture sur eux.
3. **Flou.** Chaque pixel lit l'image plusieurs fois le long de ce mouvement (les **échantillons**) et fait la moyenne de ce qu'il trouve. Chaque lecture est pondérée selon la profondeur et la vitesse, pour qu'un fond immobile ne déborde pas sur un objet rapide devant lui.

L'**intensité** fonctionne comme l'obturateur d'une caméra : 100 % étale tout le chemin parcouru pendant l'image, 50 % seulement la moitié. Trop peu d'échantillons pour un long flou donnent des copies séparées de l'objet au lieu d'une traînée douce, c'est pourquoi les niveaux élevés augmentent en général les deux.

Comme le flou suit le mouvement _entre deux images_, il dépend des FPS. À 30 FPS, un objet avance deux fois plus par image qu'à 60, la traînée est donc deux fois plus longue. À 144 FPS, elle se voit à peine. Essaie l'option « 30 FPS » dans la démo.

Les jeux plus anciens n'avaient souvent que le **flou de caméra**, qui calcule le mouvement de chaque pixel seulement à partir de la profondeur et du mouvement de la caméra. C'est moins cher, mais les objets mobiles ne sont pas floutés (ou mal) quand la caméra les suit. C'est pourquoi les jeux de course ont été parmi les premiers à utiliser un flou par objet : la voiture reste nette, et ses roues et le monde autour deviennent flous.

## Coût en performances

Le flou de mouvement est un effet de **post-traitement** assez bon marché, mais pas gratuit. La scène doit aussi être dessinée dans le tampon de vitesse (dans beaucoup de moteurs, c'est fait de toute façon, car le **TAA** et les **upscalers** comme DLSS et FSR ont besoin des mêmes vecteurs). Viennent ensuite les petites passes des tuiles et le flou final, où chaque pixel lit l'image 2 fois le nombre d'échantillons. Dans la démo, Élevé (16 échantillons) fait environ 35 lectures de texture par pixel, et les textures en plus prennent quelques mégaoctets de mémoire vidéo.

Dans un jeu typique, le flou de mouvement coûte quelques pour cent des FPS. Les pixels qui ne bougent pas le sautent complètement, une image immobile ne coûte donc presque rien.

## Quand l'utiliser

- **Active-le à 30 FPS.** Sur les consoles et les PC lents, il rend un mouvement haché bien plus agréable à regarder. C'est pour cela qu'il existe.
- **Avec beaucoup de FPS, garde-le faible ou désactivé.** À partir de 120 FPS, le mouvement est déjà fluide, et le flou ne fait qu'enlever des détails.
- **Désactive-le dans les jeux compétitifs.** Quand tu te retournes vite, il cache exactement ce que tu cherches à voir.
- **Désactive-le s'il te donne la nausée.** Un fort flou de caméra est une cause fréquente de mal des transports dans les jeux. Si le jeu sépare la caméra et les objets, ne garder que celui des objets est un bon compromis.
- **Ne le désactive pas juste pour les FPS.** Le gain est petit. Désactive-le parce que son aspect ne te plaît pas, pas pour les performances.
