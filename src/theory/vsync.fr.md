## Ce que c'est

Un moniteur ne change pas son image d'un seul coup. Il la dessine ligne par ligne, de haut en bas, un nombre fixe de fois par seconde : 60 fois sur un moniteur 60 Hz, 144 fois sur un 144 Hz. La carte graphique travaille à son propre rythme et finit les images quand elle peut.

Si une nouvelle image arrive alors que le moniteur est à mi-chemin, le haut de l'écran montre l'ancienne et le bas la nouvelle. Quand la caméra bouge vite, les deux moitiés ne s'alignent pas et l'image semble coupée. Cela s'appelle une **déchirure** (tearing).

La **V-Sync** (synchronisation verticale) fait attendre la carte graphique : une nouvelle image ne peut s'afficher que lorsque le moniteur recommence en haut. Les déchirures disparaissent, mais attendre coûte un peu de réactivité, et parfois beaucoup de FPS.

## Comment ça marche

La carte graphique garde au moins deux images en mémoire. Le moniteur lit le **front buffer**, pendant que l'image suivante est dessinée dans le **back buffer**. Quand elle est finie, les deux s'échangent. La V-Sync décide quand cet échange peut avoir lieu.

- **Désactivé.** L'échange a lieu dès que l'image est finie, où que soit le moniteur. Chaque image est montrée le plus tôt possible, mais presque chaque échange laisse une déchirure.
- **Activé.** L'échange attend la courte pause entre deux rafraîchissements (le **vertical blank**). Chaque rafraîchissement montre une image entière.
- **Adaptative.** Elle se comporte comme Activé tant que le jeu suit le moniteur. Quand une image est en retard, elle est montrée tout de suite, avec une déchirure, au lieu d'attendre le prochain rafraîchissement.

**Pourquoi les FPS peuvent chuter de moitié.** Avec deux tampons, la carte graphique n'a nulle part où dessiner pendant qu'une image finie attend. Disons que le moniteur se rafraîchit toutes les 16,7 ms et qu'une image prend 18 ms. Elle rate son rafraîchissement d'un cheveu, attend le suivant et s'affiche après 33,3 ms. Un jeu qui pourrait tourner à 55 FPS tourne maintenant à 30. Règle la démo sur 60 Hz et 55 FPS, puis passe d'Activé à Adaptative pour le voir.

Le **triple buffering** ajoute une troisième image, la carte peut donc commencer la suivante pendant que la précédente attend. Les FPS ne tombent plus directement à la moitié, mais certaines images restent plus longtemps que d'autres à l'écran, et le mouvement peut sembler irrégulier. Il demande aussi un peu plus de mémoire. La démo utilise deux tampons.

La **fréquence de rafraîchissement variable** (G-Sync, FreeSync, VRR) renverse l'idée : c'est le moniteur qui attend la carte graphique. Il commence un nouveau rafraîchissement quand une image est prête, il n'y a donc pas de déchirures et presque pas d'attente. Elle ne marche que dans la plage du moniteur, par exemple de 48 à 144 Hz.

**La démo** dessine elle-même les déchirures, sur un moniteur simulé. Ton vrai navigateur est toujours synchronisé avec ton vrai moniteur, une page web ne peut donc pas montrer de vraies déchirures. Au ralenti, la ligne blanche est l'endroit que le moniteur dessine en ce moment, la bande de gauche montre de quelle image vient chaque partie, et les flèches rouges à droite marquent les déchirures.

## Coût en performances

La V-Sync ne demande presque aucun travail, mais elle change le nombre d'images que tu vois :

| Le jeu pourrait tourner à | V-Sync désactivée | V-Sync activée, 60 Hz | Adaptative, 60 Hz |
| ------------------------- | ----------------- | --------------------- | ----------------- |
| 120 FPS                   | 120               | 60                    | 60                |
| 60 FPS                    | 60                | 60                    | 60                |
| 55 FPS                    | 55                | 30                    | 55                |
| 35 FPS                    | 35                | 30                    | 35                |

Elle ajoute aussi de la **latence** : le jeu lit ta souris au début d'une image, et l'image finie attend ensuite d'être montrée. À 60 Hz, c'est en général jusqu'à un rafraîchissement (16,7 ms), et plus dans les jeux qui préparent plusieurs images à l'avance. Plus le moniteur est rapide, plus l'attente est courte. En revanche, la carte se repose pendant qu'elle attend : elle consomme moins, chauffe moins et fait moins de bruit.

## Quand l'utiliser

- **Moniteur avec G-Sync, FreeSync ou VRR :** active d'abord cela. Beaucoup de joueurs laissent alors la V-Sync activée dans le pilote et limitent les FPS un peu sous la fréquence du moniteur, pour que le jeu ne quitte jamais sa plage.
- **Jeux lents, à histoire :** active-la si tes FPS restent au-dessus de la fréquence du moniteur. L'image est calme et la latence se remarque à peine.
- **Jeux de tir compétitifs :** désactive-la. Une petite déchirure gêne moins qu'une réaction tardive.
- **FPS qui tournent autour de la fréquence du moniteur :** prends Adaptative, ou baisse les graphismes jusqu'à ce que les FPS restent au-dessus.
- **FPS bien en dessous :** désactive-la, ou limite le jeu à un nombre qui divise la fréquence, comme 30 FPS à 60 Hz.
- **144 Hz et plus :** les déchirures sont toujours là, mais chacune dure moins longtemps, et beaucoup de joueurs ne les remarquent plus.
