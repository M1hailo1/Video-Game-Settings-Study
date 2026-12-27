## Ce que c'est

Les ombres disent à tes yeux où sont les choses. Sans elles, un personnage semble flotter au-dessus du sol, et il est difficile de juger la distance d'une caisse ou d'un rebord. Elles donnent aussi l'ambiance d'une scène : un soleil bas du soir aux longues ombres n'a rien à voir avec midi.

La vraie lumière n'atteint tout simplement pas les endroits derrière un objet. Un jeu ne peut pas suivre chaque rayon de lumière en temps réel, il utilise donc une astuce pour trouver quels points le soleil peut « voir ». La **qualité des ombres** décide à quel point cette astuce est fine. Les réglages bas donnent des bords en blocs, crénelés, qui grouillent quand le soleil ou la caméra bouge. Les réglages élevés donnent des bords propres, nets ou doucement flous.

Le réglage s'appelle en général **Qualité des ombres** ou **Ombres**, avec des options de Faible à Ultra. Certains jeux le divisent en réglages séparés, comme **Résolution des ombres**, **Ombres douces** et **Distance des ombres**.

## Comment ça marche

Presque tous les jeux utilisent le **shadow mapping**, qui dessine la scène deux fois.

1. **Depuis la lumière.** Le jeu place une caméra là où est le soleil et dessine la scène de là. Il ne garde pas de couleurs, seulement la distance de la surface la plus proche dans chaque pixel. Cette image de distances est la **carte d'ombres** (shadow map), une texture de par exemple 2048×2048 pixels. Ses pixels s'appellent des **texels**, comme ceux de toute texture.
2. **Depuis ta caméra.** En dessinant l'image normale, le jeu calcule où chaque point de l'écran tomberait dans la carte d'ombres. Si elle contient à cet endroit une surface plus proche, quelque chose se trouve entre le point et le soleil, le point est donc à l'ombre.

La **taille de la carte** est le nombre le plus important. La carte d'ombres est étirée sur toute la zone qui a besoin d'ombres, chaque texel couvre donc un morceau de sol. Dans la démo, une carte de 512 sur une zone de 50 m donne des texels d'environ 10 cm, et une ombre ne peut pas avoir de détails plus petits. Les bords deviennent des escaliers, et les objets fins comme les lattes de la pergola se cassent ou disparaissent. Chaque palier (512, 1024, 2048, 4096) divise par deux la taille des texels, et les options montrent combien de centimètres couvre un texel.

La **distance des ombres** joue contre la taille de la carte. Le même nombre de texels sur une plus grande zone donne de plus gros texels et des ombres plus floues. Au-delà de cette distance, les objets n'ont plus d'ombre du tout, c'est pourquoi les ombres « surgissent » parfois quand tu t'en approches. Les jeux règlent cela avec des **cartes d'ombres en cascade** : plusieurs cartes, une nette pour la zone juste autour de la caméra et de plus grandes, plus grossières, au loin. Les niveaux bas utilisent en général moins de cascades et une distance plus courte.

Le **filtrage** décide de l'aspect du bord de l'ombre :

- **Dur** : une lecture par pixel, un point est donc soit en pleine lumière, soit en pleine ombre. On voit le bord carré de chaque texel.
- **PCF (percentage-closer filtering)** : plusieurs lectures autour du point, moyennées. Un point à moitié à l'ombre reçoit la moitié de la lumière, ce qui transforme les escaliers en un court dégradé.
- **Doux** : la même idée, avec des lectures étalées sur une plus grande zone. Le flou cache bien une basse résolution et ressemble plus à un vrai soleil, dont les ombres s'adoucissent en s'éloignant de l'objet. Certains jeux vont plus loin avec **PCSS** ou des **ombres à durcissement de contact**, nettes là où un objet touche le sol et douces plus loin, comme dans la réalité.

Les cartes d'ombres ont encore un défaut typique, l'**acné d'ombre** (shadow acne) : une surface se fait de l'ombre à elle-même avec un motif de bandes, car sa propre profondeur est un peu fausse dans la carte en basse résolution. Les jeux écartent un tout petit peu la comparaison de la surface (un _biais_) pour le cacher. Trop de biais détache les ombres des objets, qui semblent alors flotter (_peter-panning_).

## Coût en performances

Les ombres sont l'un des réglages les plus chers, pour deux raisons.

**Chaque lumière qui projette des ombres dessine la scène une fois de plus.** Le soleil avec 4 cascades veut dire 4 rendus de plus de toute la géométrie, à chaque image. Une lampe qui éclaire dans toutes les directions en demande 6 (un par face d'un cube). Cela coûte du temps à la carte graphique, mais aussi au processeur, car chaque objet doit être renvoyé à la carte. C'est pourquoi une distance d'ombres plus courte aide même quand le processeur limite, par exemple dans de grands mondes ouverts pleins d'objets.

**La carte d'ombres demande de la mémoire vidéo.** Dans la démo, chaque texel prend 4 octets :

| Niveau | Taille de la carte | Mémoire | Un texel à 25 m de distance | Filtrage |
| ------ | ------------------ | ------- | --------------------------- | -------- |
| Faible | 512×512            | 1 Mo    | 9,8 cm                      | dur      |
| Moyen  | 1024×1024          | 4 Mo    | 4,9 cm                      | PCF      |
| Élevé  | 2048×2048          | 16 Mo   | 2,4 cm                      | PCF      |
| Ultra  | 4096×4096          | 64 Mo   | 1,2 cm                      | doux     |

Chaque palier double la netteté mais coûte 4 fois plus de mémoire, et un jeu a une carte comme celle-ci pour chaque cascade et pour beaucoup de lumières. Le filtrage doux y ajoute plus de lectures par pixel. Les vrais jeux équilibrent ces nombres autrement, mais le schéma est le même : passer d'Ultra à Élevé rend souvent un nombre sensible de FPS, alors que la différence se voit à peine.

## Quand l'utiliser

- **Élevé est en général le bon équilibre.** Ultra ajoute surtout une netteté que tu ne vois qu'à l'arrêt, en la cherchant.
- **Baisse les ombres parmi les premiers** quand il te faut plus de FPS, avant la résolution ou la qualité des textures. Moyen reste beau dans la plupart des jeux, surtout avec un filtrage doux.
- **Baisse la distance des ombres** (si le jeu l'a) quand le processeur limite dans les jeux en monde ouvert.
- **Ne désactive pas les ombres** dans les jeux compétitifs juste pour les FPS. Une ombre au coin d'un mur peut trahir un ennemi avant que tu le voies. Certains jeux enlèvent en Faible les ombres de l'herbe et des petits objets, ce qui peut aider à repérer des joueurs couchés dans l'herbe : cela vaut donc la peine de tester les deux.
- **Doux ou net** est en partie une question de goût. Les ombres douces sont plus naturelles et cachent une basse résolution, les nettes montrent plus de détails.
