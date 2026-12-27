## Ce que c'est

Le **vignettage** (vignette) est une image qui s'assombrit vers les coins. Les vieilles photos l'ont parce que le bord de l'image reçoit moins de lumière que le centre : elle arrive de biais, et des parties de l'objectif lui barrent le chemin. Comme les franges colorées, c'est un défaut dont les bons objectifs modernes se débarrassent presque entièrement.

Il a survécu parce qu'il est utile. Ton œil va vers la partie la plus claire d'une image, des coins plus sombres poussent donc discrètement ton attention vers le milieu. Les photographes et les cinéastes l'ajoutent exprès, et les jeux le leur ont emprunté. C'est aussi un signal pratique : beaucoup de jeux assombrissent les bords quand tu t'accroupis dans l'ombre, ou les rougissent quand tu es presque mort.

Dans le menu, il s'appelle **Vignettage** ou **Vignette**, en général avec juste Activé et Désactivé, parfois avec un curseur. Dans certains jeux, il est caché dans le **Post-traitement** ou les **Effets d'objectif**, ou n'a pas de réglage du tout.

## Comment ça marche

C'est un effet de **post-traitement**, et sans doute le plus simple de toute cette liste :

1. Pour chaque pixel, le jeu calcule la distance au centre de l'écran, de façon qu'elle soit 0 au centre et 1 dans les coins.
2. Il transforme cette distance en degré d'assombrissement. Jusqu'à une certaine distance, il est nul, et de là il monte doucement jusqu'à la pleine **intensité** dans le coin.
3. Il multiplie la couleur du pixel par ce qu'il reste. À 75 % d'intensité, il ne reste qu'un quart de la lumière dans le coin.

Rien n'est flouté ni déplacé : chaque pixel reste à sa place et devient seulement plus sombre. C'est la différence avec l'aberration chromatique, qui grandit aussi vers les coins mais te coûte de la netteté.

Ce que tu peux changer dans la démo :

- **Bord.** Un vignettage doux commence près du centre et se remarque à peine, tu le sens seulement. Un dur commence près du bord et donne l'impression de regarder dans un tuyau ou des jumelles.
- **Forme.** L'ovale suit la forme de l'écran et assombrit les quatre côtés également. Le cercle est ce que donne un vrai objectif : sur un écran large, les côtés gauche et droit sont bien plus loin du centre que le haut et le bas, ils deviennent donc plus sombres. Sur un moniteur ultra-large, la différence est encore plus grande.
- **Couleur.** Le noir enlève de la lumière. Avec le rouge, les pixels ne vont pas vers le noir mais vers le rouge, et c'est l'avertissement bien connu d'une santé basse.

Les bonnes versions le font **avant le tone mapping**, sur les vraies quantités de lumière. Une lampe très vive près du bord reste alors lumineuse, comme dans une caméra. Si on le fait à la fin, sur les couleurs finies, la lampe devient une tache grise et terne.

## Coût en performances

Aucun que tu puisses mesurer. Ce sont quelques calculs par pixel, sans image en plus et sans lecture en plus. Les moteurs le font presque toujours dans la même passe que le tone mapping et la correction des couleurs.

Le prix est la **visibilité**. Les coins contiennent moins de lumière, et dans un jeu sombre, ce qui s'y trouve peut disparaître. Cela se voit bien dans la démo : l'affiche à gauche et le rideau fermé à droite sont bien plus difficiles à voir avec un fort vignettage. Les dégradés sombres peuvent aussi montrer des bandes (**banding**), car un écran n'a que peu de niveaux pour les couleurs très sombres.

## Quand l'utiliser

- **Dans les jeux lents, à histoire**, laisse-le activé s'il te plaît. Un vignettage discret donne de la profondeur à l'image, et tu cesseras vite de le remarquer.
- **Dans les jeux compétitifs**, désactive-le. Les ennemis viennent des côtés, et tu y veux le plus de lumière possible.
- **Si le jeu est trop sombre**, désactive le vignettage avant de monter la luminosité. Plus de luminosité rend toute l'image pâle, et le problème n'est peut-être que dans les coins.
- **Sur un moniteur ultra-large**, vérifie les côtés de l'écran. S'ils sont trop sombres, le jeu utilise un cercle qui ne convient pas à une image aussi large.
- **N'attends pas plus de FPS** en le désactivant.
- **Les bords rouges quand la santé est basse** sont souvent une chose à part que ce réglage ne désactive pas, car ils te disent quelque chose d'important.
