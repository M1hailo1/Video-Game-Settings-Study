## Ce que c'est

L'objectif d'un appareil photo, comme le cristallin de ton œil, ne peut faire la mise au point qu'à une seule distance à la fois. Ce qui est à cette distance est net, et plus une chose est devant ou derrière, plus elle devient floue. La zone qui paraît encore nette s'appelle la **profondeur de champ**. Un portrait au fond flou et crémeux a une faible profondeur de champ ; un paysage net des fleurs à tes pieds jusqu'aux montagnes en a une grande.

La caméra d'un jeu n'a pas d'objectif, tout y est donc parfaitement net au départ. Le réglage **Profondeur de champ** rajoute le flou de l'objectif. Les jeux s'en servent pour guider ton regard dans les cinématiques, pour flouter le monde quand tu vises ou lis une carte, et pour que de petites scènes ressemblent à une photo. C'est aussi lui qui transforme les lumières vives de l'arrière-plan en ces formes rondes et douces appelées **bokeh** (du mot japonais pour « flou »).

Le réglage s'appelle en général **Profondeur de champ** ou **DOF** (depth of field), avec Activé/Désactivé ou Faible/Élevé. Certains jeux ne l'utilisent que dans les cinématiques et ont une option séparée pour le jeu lui-même.

## Comment ça marche

La profondeur de champ est un effet de **post-traitement**. Elle s'applique à l'image finie et utilise le **tampon de profondeur**, que le jeu a déjà, pour savoir à quelle distance est chaque pixel.

1. **Cercle de confusion.** Pour chaque pixel, le jeu calcule à quel point il doit être flou. Un point hors de la mise au point n'apparaît pas comme un point sur le capteur d'un vrai appareil, mais comme un petit disque, le **cercle de confusion**. Sa taille découle de l'objectif : elle grandit avec la différence entre 1/distance et 1/distance de mise au point, et avec la taille de l'ouverture, le **diaphragme**. L'ouverture est donnée par un **nombre f** : f/1.4 est une grande ouverture avec un flou fort et une zone nette mince, f/16 une minuscule qui garde presque tout net. La vue « Carte de netteté » de la démo montre cette taille : orange devant la mise au point, bleu derrière.
2. **Flou.** Chaque pixel est ensuite flouté selon sa propre valeur. Il y a deux façons courantes :
   - **Gaussien** (bon marché, souvent « Faible ») : toute l'image est floutée une fois, en général en demi-résolution, et mélangée à chaque pixel selon son cercle de confusion. Les lumières vives deviennent des taches douces, et un objet flou devant un objet net garde un bord dur, car le flou n'est mélangé que là où se trouve l'objet lui-même.
   - **Bokeh** (cher, souvent « Élevé ») : chaque pixel récolte de nombreux échantillons dans un disque autour de lui et garde ceux dont le propre flou est assez grand pour l'atteindre. Une minuscule lumière vive s'étend alors en un disque plein de la taille de son flou, comme sur une photo, et les objets flous du premier plan peuvent déborder sur les nets derrière eux. Répartir les échantillons en hexagone ou en octogone plutôt qu'en disque reproduit la forme des lamelles d'un vrai objectif.
3. **Mise au point.** Les jeux choisissent la distance de plusieurs façons : fixe pour les cinématiques, sur ce qui est au milieu de l'écran, ou sur la cible que tu vises, en général avec une courte transition comme l'autofocus d'un appareil. Dans la démo, tu peux cliquer sur n'importe quoi pour faire la mise au point dessus.

## Coût en performances

La version gaussienne est bon marché : quelques petites passes en demi-résolution, environ 13 lectures de texture par pixel dans la démo. Le bokeh est bien plus cher, car chaque pixel lit des dizaines ou des centaines d'échantillons. C'est pourquoi les jeux (et la démo) le calculent en général en demi-résolution, ce qui divise le coût par quatre, et beaucoup sautent les pixels déjà nets. Dans la démo, le bokeh coûte quand même environ quatre fois plus que le flou gaussien.

Le coût grandit aussi avec la taille du flou : une grande ouverture donne de plus grands disques, qui demandent plus d'échantillons pour paraître lisses. Dans un jeu typique, la profondeur de champ coûte quelques pour cent des FPS, et plus dans les cinématiques au bokeh prononcé.

## Quand l'utiliser

- **Garde-la activée pour les cinématiques et les modes photo.** C'est là qu'elle apporte le plus et ne coûte rien d'important.
- **Désactive-la dans les jeux compétitifs** si elle floute l'arrière-plan pendant le jeu : un ennemi flou au loin est plus difficile à repérer.
- **Désactive-la si l'image te semble trop douce**, ou si le jeu floute des choses que tu veux voir. Beaucoup de joueurs le font.
- **Pour quelques FPS de plus**, Faible est un bon compromis : le flou est plus doux, mais bien moins cher qu'en Élevé.
