## Ce que c'est

La difficulté décide à quel point le jeu pardonne tes erreurs. Derrière un seul mot comme _Normal_ ou _Difficile_, il y a en général des dizaines de nombres et de règles qui changent ensemble, et les jeux te disent rarement lesquels.

La démo est un combat au couteau dans le désert, un contre quatre, avec cinq de ces règles mises au jour.

## Comment ça marche

### Les nombres

La façon la plus simple de rendre un jeu plus difficile est de donner plus de **santé** aux ennemis et de faire que leurs coups infligent plus de **dégâts**. C'est bon marché à faire : les mêmes ennemis, juste avec d'autres nombres.

C'est aussi celle dont les joueurs se plaignent le plus. Quand un ennemi a seulement plus de santé, tu fais la même chose plus longtemps. Les joueurs appellent ces ennemis des **sacs à PV** (bullet sponges).

### Le comportement

L'autre façon est de changer ce que font les ennemis :

- **Combien attaquent à la fois.** Dans beaucoup de jeux d'action, les ennemis ne se jettent pas tous sur toi, ils attendent leur tour. Le jeu distribue un nombre limité de permissions d'attaquer, souvent appelées **jetons** (tokens). Dans la démo, un ennemi au cercle rouge en a un, et un ennemi au cercle jaune l'attend.
- **Combien de temps dure l'avertissement.** Avant un coup, l'ennemi lève le couteau. Cela s'appelle le **telegraphing**, et cela te donne le temps de réagir. Une personne a besoin d'environ un quart de seconde rien que pour réagir à ce qu'elle voit, puis elle doit encore décider quoi faire.
- **Combien de temps ils se reposent.** La pause entre les attaques est ton occasion de frapper.

Cache les règles dans la démo, et tu verras le combat comme un jeu le montre d'habitude.

### Ce qui compte le plus

Cela dépend de qui joue. Voici la part de combats gagnés dans notre simulation, avec 1000 combats pour chaque nombre (la démo en joue 200, ses chiffres diffèrent donc un peu) :

| Joueur   | Facile | Normal | Difficile |
| -------- | ------ | ------ | --------- |
| Débutant | 100 %  | 26 %   | 0 %       |
| Moyen    | 100 %  | 92 %   | 7 %       |
| Expert   | 100 %  | 100 %  | 54 %      |

Le même _Normal_ est presque une victoire assurée pour l'un et le plus souvent une défaite pour l'autre. C'est pourquoi aucun niveau ne peut convenir à tous.

Nous avons aussi changé une règle à la fois, de sa valeur en Normal à celle en Difficile. Pour le joueur moyen, les plus grandes différences sont venues de l'**avertissement plus court** et de la **santé plus élevée** : il est passé d'environ 95 % de combats gagnés à environ 70 %. Laisser un troisième ennemi attaquer n'a presque rien changé à lui seul, car chaque couteau paré ouvre aussi un ennemi.

Ces joueurs sont simulés et simplifiés, les chiffres ne valent donc que pour cette démo. Les vrais studios font quelque chose de semblable, mais ils testent aussi avec de vraies personnes.

### Difficulté adaptative

Certains jeux changent la difficulté pendant que tu joues. _Resident Evil 4_ affaiblit discrètement les ennemis quand tu peines et les renforce quand tu t'en sors bien. _Left 4 Dead_ a un « Director » qui décide quand envoyer plus de zombies et quand te laisser souffler.

Dans la démo, chaque coup reçu baisse le niveau et chaque ennemi battu l'augmente. Le débutant gagne alors environ 90 % des combats, et l'expert, qui ne perd jamais en Normal, perd parfois.

Cela a aussi un inconvénient. Une fois que les joueurs le remarquent, ils peuvent mal jouer exprès pour rendre le jeu plus facile, ou sentir qu'une victoire n'était pas vraiment la leur. C'est pourquoi certains jeux permettent de la désactiver, et d'autres n'en parlent jamais.

## Coût en performances

Pratiquement aucun. Les règles ne sont que quelques nombres. Dans certains jeux, un niveau plus élevé amène aussi plus d'ennemis, et le processeur et la carte graphique ont alors un peu plus de travail.

## Quand l'utiliser

- **Commence en Normal** si tu hésites. C'est en général le niveau autour duquel le jeu a été conçu.
- **Choisis Facile ou Histoire** si c'est surtout l'histoire qui t'intéresse, si tu découvres ce genre de jeu ou si tu as peu de temps.
- **Choisis Difficile** si tu connais déjà le genre et veux être obligé d'utiliser tout ce que le jeu offre.
- **Change-la en cours de partie** si c'est possible. Si tu perds dix fois le même combat et que ce n'est plus amusant, baisse-la.
- **Vérifie ce qu'elle influence.** Certains jeux réservent des succès ou des fins à un niveau, ou ne te laissent plus le remonter ensuite.
- **Cherche des options séparées.** De plus en plus de jeux te laissent changer un par un les dégâts, le délai de parade ou la santé des ennemis. Cela aide le plus les joueurs en situation de handicap, car ils peuvent faciliter seulement la partie qui les bloque.
