## Ce que c'est

Regarde une photo prise avec un objectif bon marché et zoome dans un coin. Un cadre de fenêtre blanc contre un mur sombre a un fin bord rouge d'un côté et un bleu de l'autre. C'est l'**aberration chromatique**, aussi appelée **franges colorées**. Pour les photographes, c'est un défaut, et ils paient cher des objectifs qui l'évitent.

Les jeux font l'inverse : une image calculée n'a pas d'objectif, donc pas de franges, et le jeu les ajoute exprès. L'idée est que nous avons vu tant de films et de photos que de petits défauts d'objectif donnent l'impression d'une image « filmée » plutôt que générée. Les jeux d'horreur et ceux à l'ambiance brute ou de science-fiction s'en servent le plus.

Dans le menu, le réglage s'appelle en général **Aberration chromatique**, avec juste Activé et Désactivé. Certains jeux ont un curseur d'intensité, et d'autres la cachent dans les **Effets d'objectif** ou le **Post-traitement**, avec des effets comme le vignettage et le grain de film.

## Comment ça marche

Le verre dévie la lumière, et la bleue un peu plus que la rouge. C'est aussi comme cela qu'un prisme fait un arc-en-ciel. Un objectif simple ne peut donc pas réunir toutes les couleurs au même endroit : l'image rouge finit un tout petit peu plus grande ou plus petite que la bleue. Au centre, elles se superposent encore. Plus on s'éloigne du centre, plus elles s'écartent, c'est pourquoi les franges grandissent vers les coins.

Le jeu ne copie que ce résultat. L'aberration chromatique est un effet de **post-traitement**, un seul shader appliqué à l'image finie :

1. Pour chaque pixel, il calcule la direction et la distance depuis le centre de l'écran.
2. Il lit la partie **rouge** de la couleur en un point un peu plus éloigné, la partie **verte** sur le pixel lui-même et la partie **bleue** en un point un peu plus proche du centre.
3. Il réunit les trois parties en une couleur. Là où les alentours sont d'une seule couleur, rien ne change. Sur un bord, le rouge et le bleu viennent de côtés différents, et une frange colorée apparaît.

Dans la démo, le décalage grandit avec le **carré** de la distance, la plus grande partie de l'écran reste donc propre : à mi-chemin du coin, il n'est que d'un quart du décalage complet. Les nombres sous les options le montrent pour les coins, le centre et l'endroit sous la loupe.

### Trois couleurs ou un arc-en-ciel

Avec une lecture par couleur, un effet fort se décompose en trois copies visibles de chaque bord. La vraie lumière n'est pas faite de trois couleurs, mais d'un spectre continu, les meilleures versions font donc plus de lectures le long de la même ligne (16 dans la démo) et donnent à chacune une couleur allant du rouge au bleu en passant par le vert. Le résultat est une traînée douce en arc-en-ciel. Avec un effet discret, on distingue à peine les deux.

### Tout l'écran à la fois

L'option « Tout l'écran » décale les couleurs partout de la même quantité. Aucun objectif normal ne fait cela, mais c'est une astuce courante pour des moments particuliers : quand tu prends un coup, quand tu es ivre ou empoisonné, ou devant un écran cassé ou un hologramme. Tout devient plus difficile à lire, y compris le milieu exact de l'écran, c'est pourquoi les jeux s'en servent un instant et pas en permanence.

## Coût en performances

Presque rien. L'effet est une seule passe sur l'écran avec 3 lectures par pixel, et même 16 sont un petit travail pour n'importe quelle carte graphique des dix dernières années. Il ne demande pas de mémoire vidéo digne d'être mentionnée, et beaucoup de moteurs le font dans la même passe que le vignettage, le grain de film et le tone mapping. Le désactiver ne te donnera pas de FPS que tu pourrais remarquer.

Le vrai prix est la **netteté**. Les couleurs d'un pixel viennent d'endroits différents, les détails fins près des bords de l'écran sont donc étalés, et le texte et les lignes fines en souffrent le plus. Tu peux le voir dans la loupe : sans l'effet, le bord est une marche nette ; avec lui, la marche s'étale sur plusieurs pixels. Cela va aussi contre des réglages que tu paies en performances, comme une haute résolution et un bon anticrénelage.

## Quand l'utiliser

- **Désactive-la** si tu veux l'image la plus nette. C'est l'un des premiers réglages que beaucoup de joueurs désactivent, et tu n'y perds que l'aspect cinéma.
- **Dans les jeux compétitifs**, laisse-la désactivée. Les ennemis apparaissent souvent d'abord près du bord de l'écran, exactement là où l'effet étale le plus.
- **Dans les jeux lents à forte ambiance**, donne-lui une chance. Discrète, elle ajoute à l'atmosphère, et les artistes ont conçu l'image avec elle.
- **Désactive-la si l'image paraît floue** et que tu ne sais pas pourquoi, ou si tu as mal à la tête ou les yeux fatigués. Avec le flou de mouvement, le grain de film et la profondeur de champ, elle fait partie des suspects habituels.
- **S'il y a un curseur**, une petite valeur suffit. Si tu remarques les franges en jouant, c'est trop fort.
