## Ce que c'est

Les surfaces brillantes montrent le monde autour d'elles : les flaques, le verre, les sols polis, les voitures. Dans un jeu, cela n'arrive pas tout seul. La carte graphique dessine chaque objet séparément, et pendant qu'elle dessine une flaque, elle ne sait pas ce qu'il y a au-dessus. Chaque reflet que tu vois est un calcul à part, ou une astuce.

Le réglage **Reflets** (ou _Réflexions_) choisit quelle astuce est utilisée et combien de travail on y met.

## Comment ça marche

La lumière rebondit sur un miroir avec le même angle que celui de son arrivée. Le jeu sait où sont la caméra et la flaque, il trouve donc facilement de quelle direction vient le reflet. Le plus dur est la question suivante : **qu'y a-t-il dans cette direction ?** Les méthodes diffèrent par l'endroit où elles cherchent la réponse.

### Cubemap

Une **cubemap** est une image des alentours dans les six directions, prise en général pendant la création du jeu. La flaque lit simplement la couleur dans la bonne direction. Cela ne coûte presque rien.

Elle a deux défauts. Ce qui bouge n'est pas dans l'image, le héros manque donc dans la démo. Et l'image a été prise d'un seul endroit : de partout ailleurs, le reflet est un peu décalé. Regarde le feu de circulation dans la flaque, puis passe au ray tracing.

### SSR

**SSR** (screen space reflections) utilise l'image qui vient d'être dessinée. Depuis la flaque, elle avance le long du rayon réfléchi par petits **pas** et compare sa position à la profondeur de l'image. Quand le rayon se retrouve derrière quelque chose, il l'a probablement touché, et SSR y copie la couleur.

Tout ce qui bouge est inclus, et tout s'aligne parfaitement. Mais SSR ne connaît que ce qui est **à l'écran** :

- **Hors de l'image.** Regarde vers le bas dans la flaque et le héros sort par le haut de l'écran. Il est toujours suspendu là, mais SSR n'a plus d'où le copier.
- **Caché.** La caméra ne voit ni l'arrière du taxi ni ce qu'il y a derrière, SSR non plus donc.

Active « Montrer ce que SSR ne voit pas », et les parties manquantes se colorent. Les jeux les remplissent avec une cubemap et adoucissent la transition. C'est pourquoi, dans beaucoup de jeux, les reflets s'effacent près du bord de l'écran quand tu bouges la caméra.

### Ray tracing

Ici, le rayon ne traverse pas l'image, mais **la scène elle-même**. Le programme cherche le premier triangle qu'il touche, puis y calcule la lumière, ombre comprise. Que cet endroit soit à l'écran ou non ne change rien.

Pour ne pas devoir vérifier chaque triangle, la scène est rangée en boîtes dans des boîtes (une **BVH**). Si le rayon manque une grande boîte, il saute tout ce qu'elle contient. Les cartes RTX et les cartes RX à partir de la série 6000 ont du matériel dédié à cela. La démo fait le même travail dans un shader ordinaire, elle tourne donc aussi sur d'autres cartes.

### Reflets planaires

Les jeux plus anciens dessinaient souvent toute la scène une seconde fois, à l'envers sous le sol. Le résultat est parfait, mais cela ne marche que pour une seule surface plane et double presque le travail. On s'en sert encore pour les miroirs de salle de bains.

### Rugosité

L'eau calme est lisse, chaque rayon rebondit donc de la même façon et l'image est nette. Sur l'asphalte rugueux, les rayons se dispersent, et le reflet est flou. Plus un objet est loin de la surface, plus il devient flou. Monte la rugosité et compare la tête du héros avec le fil au-dessus de lui.

## Puddlegate

En 2018, juste avant la sortie de _Marvel's Spider-Man_, des joueurs ont remarqué qu'une scène avait des flaques plus petites que dans la bande-annonce de l'année précédente. Ils ont accusé le studio d'avoir dégradé les graphismes, et la dispute a été baptisée « puddlegate » (puddle : flaque). Insomniac a répondu que seule la taille des flaques avait changé, pas la qualité. Un mois après la sortie, le studio a ajouté des **autocollants** de flaques au mode photo, pour que chacun puisse en mettre autant qu'il voulait.

## Coût en performances

- **Cubemap :** presque gratuit.
- **SSR :** moyen. Il dépend de la résolution, du nombre de pas et de la part de l'écran qui brille. Beaucoup de jeux la calculent en demi-résolution.
- **Ray tracing :** élevé. Il utilise aussi plus de mémoire vidéo, car les boîtes doivent être stockées et mises à jour pour tout ce qui bouge.

Notre rue est petite, toutes les méthodes peuvent donc tourner vite. Dans un vrai jeu avec des millions de triangles, l'écart est bien plus grand.

## Quand l'utiliser

- **Pour la plupart des joueurs**, SSR en moyen ou élevé est le meilleur équilibre.
- **Dans les villes mouillées et les intérieurs vitrés**, les reflets se remarquent, le ray tracing y a donc du sens si tu as des FPS à revendre.
- **Dans les forêts et les déserts**, il n'y a presque rien de brillant. Baisse le réglage et tu verras à peine la différence.
- **Dans les jeux compétitifs**, mets-le au plus bas. Un reflet aide rarement, et il coûte des FPS.
- **Si les reflets scintillent ou disparaissent quand tu tournes la caméra**, c'est le défaut normal de SSR, pas une panne de ta carte.
